
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/blogs";
const IMAGE_URL = "http://localhost:5000/uploads";

const emptyForm = {
  title: "",
  description: "",
  publish_date: "",
  image: null,
};

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function App() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState(emptyForm);
  const [preview, setPreview] = useState("");

  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Individual article view
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [articleLoading, setArticleLoading] = useState(false);

  // Fetch all articles
  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to load articles.");
      }

      const data = await response.json();
      setBlogs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong while loading articles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  // Automatically clear alerts
  useEffect(() => {
    if (!message && !error) return;

    const timer = setTimeout(() => {
      setMessage("");
      setError("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [message, error]);

  // Search articles
  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) =>
      `${blog.title} ${blog.description}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [blogs, search]);

  const featuredBlog = filteredBlogs[0];
  const remainingBlogs = filteredBlogs.slice(1);

  // Image URL
  const getImage = (image) => {
    return image ? `${IMAGE_URL}/${image}` : "";
  };

  // Open create form
  const openCreateForm = () => {
    setSelectedBlog(null);
    setEditingId(null);
    setFormData(emptyForm);
    setPreview("");
    setShowForm(true);
    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Close form
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
    setPreview("");
  };

  // Open individual article
  const openArticle = async (id) => {
    try {
      setSelectedBlog({ id });
      setArticleLoading(true);
      setError("");
      setMessage("");
      setShowForm(false);

      window.scrollTo({ top: 0, behavior: "smooth" });

      const response = await fetch(`${API_URL}/${id}`);

      if (!response.ok) {
        throw new Error("Unable to load this article.");
      }

      const data = await response.json();
      setSelectedBlog(data);
    } catch (err) {
      setSelectedBlog(null);
      setError(err.message || "Unable to open article.");
    } finally {
      setArticleLoading(false);
    }
  };

  // Return to homepage
  const closeArticle = () => {
    setSelectedBlog(null);
    setArticleLoading(false);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Handle form inputs
  const handleChange = (event) => {
    const { name, value, files } = event.target;

    if (name === "image") {
      const file = files?.[0];

      if (!file) return;

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      if (!allowedTypes.includes(file.type)) {
        setError("Please select a JPG, PNG, or WEBP image.");
        event.target.value = "";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError("Image size must be less than 5 MB.");
        event.target.value = "";
        return;
      }

      setError("");
      setFormData((previous) => ({
        ...previous,
        image: file,
      }));

      setPreview(URL.createObjectURL(file));
      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update article
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.title.trim() || !formData.description.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (!formData.publish_date) {
      setError("Please select a publish date.");
      return;
    }

    if (!editingId && !formData.image) {
      setError("Please upload an article cover image.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const data = new FormData();

      data.append("title", formData.title.trim());
      data.append("description", formData.description.trim());
      data.append("publish_date", formData.publish_date);

      if (formData.image) {
        data.append("image", formData.image);
      }

      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          body: data,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save article.");
      }

      setMessage(
        editingId
          ? "Your article has been updated successfully."
          : "Your article has been published successfully."
      );

      closeForm();
      await fetchBlogs();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // Edit article
  const handleEdit = async (blog) => {
    try {
      setError("");
      setMessage("");
      setSelectedBlog(null);

      const response = await fetch(`${API_URL}/${blog.id}`);

      if (!response.ok) {
        throw new Error("Unable to load this article.");
      }

      const data = await response.json();

      setEditingId(data.id);

      setFormData({
        title: data.title || "",
        description: data.description || "",
        publish_date: data.publish_date
          ? String(data.publish_date).slice(0, 10)
          : "",
        image: null,
      });

      setPreview(data.image ? getImage(data.image) : "");
      setShowForm(true);

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message || "Unable to edit article.");
    }
  };

  // Delete article
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this article? This action cannot be undone."
    );

    if (!confirmed) return false;

    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete article.");
      }

      setMessage("Article deleted successfully.");

      if (selectedBlog?.id === id) {
        setSelectedBlog(null);
      }

      await fetchBlogs();
      return true;
    } catch (err) {
      setError(err.message || "Unable to delete article.");
      return false;
    }
  };

  // Article card
  const renderBlogCard = (blog) => (
    <article
      className="blog-card clickable-card"
      key={blog.id}
      onClick={() => openArticle(blog.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          openArticle(blog.id);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Read ${blog.title}`}
    >
      <div className="blog-card-image">
        <img
          src={getImage(blog.image)}
          alt={blog.title}
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />

        <span className="image-label">ARTICLE</span>
      </div>

      <div className="blog-card-content">
        <span className="blog-date">
          {formatDate(blog.publish_date)}
        </span>

        <h3>{blog.title}</h3>

        <p className="blog-description">
          {blog.description}
        </p>

        <span className="read-more">
          Read full article ↗
        </span>

        <div
          className="card-actions"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            className="edit-button"
            onClick={() => handleEdit(blog)}
          >
            Edit article
          </button>

          <button
            className="delete-button"
            onClick={() => handleDelete(blog.id)}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );

  // Individual article detail page
  const renderArticleDetail = () => (
    <section className="article-detail-section">
      <button
        className="back-button"
        onClick={closeArticle}
      >
        ← Back to Articles
      </button>

      {articleLoading ? (
        <div className="empty-state">
          <div className="loader"></div>
          <p>Loading article...</p>
        </div>
      ) : selectedBlog ? (
        <article className="article-detail">
          <span className="eyebrow">
            ARTICLEHUB JOURNAL
          </span>

          <span className="detail-date">
            {formatDate(selectedBlog.publish_date)}
          </span>

          <h1>{selectedBlog.title}</h1>

          <div className="detail-image">
            <img
              src={getImage(selectedBlog.image)}
              alt={selectedBlog.title}
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          </div>

          <div className="detail-description">
            {selectedBlog.description}
          </div>

          <div className="detail-actions">
            <button
              className="edit-button"
              onClick={() => handleEdit(selectedBlog)}
            >
              Edit article
            </button>

            <button
              className="delete-button"
              onClick={() => handleDelete(selectedBlog.id)}
            >
              Delete article
            </button>
          </div>
        </article>
      ) : null}
    </section>
  );

  return (
    <div className="app">
      {/* Header */}
      <header className="site-header">
        <div className="header-inner">
          <a
            className="brand"
            href="#home"
            onClick={closeArticle}
          >
            <span className="brand-icon">A</span>

            <span className="brand-name">
              ArticleHub
              <small>STORIES THAT MATTER</small>
            </span>
          </a>

          <nav className="desktop-nav">
            <a
              href="#home"
              onClick={closeArticle}
            >
              Home
            </a>

            <a
              href="#articles"
              onClick={closeArticle}
            >
              Articles
            </a>

            <a
              href="#about"
              onClick={closeArticle}
            >
              About
            </a>
          </nav>

          <button
            className="header-button"
            onClick={openCreateForm}
          >
            + Write an article
          </button>
        </div>
      </header>

      <main>
        {message && (
          <div className="alert success-alert">
            {message}
          </div>
        )}

        {error && (
          <div className="alert error-alert">
            {error}
          </div>
        )}

        {/* Show individual article or homepage */}
        {selectedBlog ? (
          renderArticleDetail()
        ) : (
          <>
            {/* Hero Section */}
            <section className="hero-section" id="home">
              <div className="hero-inner">
                <div className="hero-copy">
                  <span className="eyebrow">
                    THE ART OF GOOD STORYTELLING
                  </span>

                  <h1>
                    Ideas worth
                    <br />
                    <em>sharing.</em>
                  </h1>

                  <p>
                    A space for thoughtful stories, fresh perspectives,
                    and ideas that inspire. Discover something new
                    with every article.
                  </p>

                  <a className="hero-link" href="#articles">
                    Explore stories <span>↗</span>
                  </a>
                </div>

                <div className="hero-art">
                  <div className="hero-image-frame">
                    <img
                      src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=85"
                      alt="Notebook and writing desk"
                    />
                  </div>

                  <div className="hero-note">
                    <span>READ. THINK. CREATE.</span>
                    <strong>
                      Every story begins somewhere.
                    </strong>
                  </div>

                  <span className="hero-decoration">✳</span>
                </div>
              </div>

              <div className="hero-bottom">
                <span>AN OPEN SPACE FOR IDEAS</span>
                <span>EST. 2026</span>
              </div>
            </section>

            {/* Articles Section */}
            <section className="content-section" id="articles">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">THE JOURNAL</span>
                  <h2>
                    Latest stories<span>.</span>
                  </h2>
                  <p>
                    Words, ideas and perspectives from our community.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={openCreateForm}
                >
                  + Create new article
                </button>
              </div>

              {/* Create and Edit Form */}
              {showForm && (
                <section className="editor-panel">
                  <div className="editor-heading">
                    <div>
                      <span className="eyebrow">
                        YOUR CREATIVE SPACE
                      </span>

                      <h2>
                        {editingId
                          ? "Edit your story"
                          : "Create a new story"}
                      </h2>

                      <p>
                        Give your ideas a place to be seen.
                      </p>
                    </div>

                    <button
                      className="close-button"
                      type="button"
                      onClick={closeForm}
                      aria-label="Close editor"
                    >
                      ×
                    </button>
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    className="blog-form"
                  >
                    <div className="form-group">
                      <label htmlFor="title">
                        Article title *
                      </label>

                      <input
                        id="title"
                        type="text"
                        name="title"
                        placeholder="Give your story a meaningful title"
                        value={formData.title}
                        onChange={handleChange}
                        maxLength={255}
                        required
                      />

                      <span className="field-hint">
                        {formData.title.length}/255 characters
                      </span>
                    </div>

                    <div className="form-group">
                      <label htmlFor="description">
                        Your story *
                      </label>

                      <textarea
                        id="description"
                        name="description"
                        placeholder="Start writing your thoughts here..."
                        value={formData.description}
                        onChange={handleChange}
                        rows="7"
                        required
                      />

                      <span className="field-hint">
                        {formData.description.length} characters
                      </span>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="publish_date">
                          Publish date *
                        </label>

                        <input
                          id="publish_date"
                          type="date"
                          name="publish_date"
                          value={formData.publish_date}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="image">
                          Cover image {!editingId && "*"}
                        </label>

                        <input
                          id="image"
                          type="file"
                          name="image"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleChange}
                          required={!editingId}
                        />

                        <span className="field-hint">
                          JPG, PNG or WEBP · Maximum 5 MB
                        </span>
                      </div>
                    </div>

                    {preview && (
                      <div className="preview-container">
                        <span className="preview-label">
                          IMAGE PREVIEW
                        </span>

                        <img
                          src={preview}
                          alt="Selected cover preview"
                        />
                      </div>
                    )}

                    <div className="form-actions">
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={closeForm}
                        disabled={saving}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="primary-button"
                        disabled={saving}
                      >
                        {saving
                          ? "Saving..."
                          : editingId
                          ? "Save changes"
                          : "Publish article"}
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {/* Search */}
              <div className="search-row">
                <div>
                  <span className="eyebrow">
                    FIND YOUR NEXT READ
                  </span>

                  <h3>Explore the collection</h3>
                </div>

                <div className="search-box">
                  <span>⌕</span>

                  <input
                    type="search"
                    placeholder="Search articles..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>
              </div>

              {/* Article List */}
              {loading ? (
                <div className="empty-state">
                  <div className="loader"></div>
                  <p>Gathering stories...</p>
                </div>
              ) : filteredBlogs.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">✳</span>

                  <h3>
                    {search
                      ? "No matching stories"
                      : "Your journal starts here"}
                  </h3>

                  <p>
                    {search
                      ? "Try searching with a different title or keyword."
                      : "Publish your first article and let your ideas come to life."}
                  </p>

                  {!search && (
                    <button
                      className="primary-button"
                      onClick={openCreateForm}
                    >
                      Write your first article
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Featured Article */}
                  {featuredBlog && (
                    <div className="featured-article">
                      <div
                        className="featured-image clickable-card"
                        onClick={() => openArticle(featuredBlog.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            openArticle(featuredBlog.id);
                          }
                        }}
                      >
                        <img
                          src={getImage(featuredBlog.image)}
                          alt={featuredBlog.title}
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />

                        <span className="featured-tag">
                          FEATURED STORY
                        </span>
                      </div>

                      <div className="featured-content">
                        <span className="blog-date">
                          {formatDate(featuredBlog.publish_date)}
                        </span>

                        <h3>{featuredBlog.title}</h3>

                        <p>{featuredBlog.description}</p>

                        <button
                          className="read-more-button"
                          onClick={() => openArticle(featuredBlog.id)}
                        >
                          Read full story ↗
                        </button>

                        <div className="featured-actions">
                          <button
                            className="edit-button"
                            onClick={() => handleEdit(featuredBlog)}
                          >
                            Edit article
                          </button>

                          <button
                            className="delete-button"
                            onClick={() => handleDelete(featuredBlog.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Remaining Articles */}
                  {remainingBlogs.length > 0 && (
                    <>
                      <div className="collection-heading">
                        <h3>More to discover</h3>

                        <span>
                          {filteredBlogs.length} STORIES
                        </span>
                      </div>

                      <div className="blog-grid">
                        {remainingBlogs.map(renderBlogCard)}
                      </div>
                    </>
                  )}
                </>
              )}
            </section>

            {/* About Section */}
            <section className="about-section" id="about">
              <span className="eyebrow">
                A NOTE FROM ARTICLEHUB
              </span>

              <h2>
                Good stories bring
                <br />
                <em>ideas to life.</em>
              </h2>

              <p>
                ArticleHub is a little corner of the internet dedicated
                to creativity, curiosity and the power of words.
              </p>
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <a
          className="footer-brand"
          href="#home"
          onClick={closeArticle}
        >
          ArticleHub.
        </a>

        <span>Made for stories worth sharing.</span>

        <span>© 2026 ArticleHub</span>
      </footer>
    </div>
  );
}

export default App;
