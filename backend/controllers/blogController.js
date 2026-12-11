const db = require("../config/db");

// 1. Get all blogs
exports.getAllBlogs = async (req, res) => {
    try {
        const [blogs] = await db.query(
            "SELECT * FROM blogs ORDER BY created_at DESC"
        );

        res.status(200).json(blogs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Get a single blog
exports.getBlogById = async (req, res) => {
    try {
        const { id } = req.params;

        const [blog] = await db.query(
            "SELECT * FROM blogs WHERE id = ?",
            [id]
        );

        if (blog.length === 0) {
            return res.status(404).json({ message: "Blog not found" });
        }

        res.status(200).json(blog[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Create a blog
exports.createBlog = async (req, res) => {
    try {
        const { title, description, publish_date } = req.body;

        if (!title || !description || !publish_date) {
            return res.status(400).json({
                message: "Title, description and publish date are required"
            });
        }

        const image = req.file ? req.file.filename : null;

        if (!image) {
            return res.status(400).json({
                message: "Blog image is required"
            });
        }

        const [result] = await db.query(
            "INSERT INTO blogs (title, description, image, publish_date) VALUES (?, ?, ?, ?)",
            [title, description, image, publish_date]
        );

        res.status(201).json({
            message: "Blog created successfully",
            blogId: result.insertId
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 4. Update a blog
exports.updateBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, publish_date } = req.body;

        const [existingBlogs] = await db.query(
            "SELECT * FROM blogs WHERE id = ?",
            [id]
        );

        if (existingBlogs.length === 0) {
            return res.status(404).json({ message: "Blog not found" });
        }

        const existingBlog = existingBlogs[0];
        const image = req.file ? req.file.filename : existingBlog.image;

        await db.query(
            "UPDATE blogs SET title = ?, description = ?, image = ?, publish_date = ? WHERE id = ?",
            [
                title || existingBlog.title,
                description || existingBlog.description,
                image,
                publish_date || existingBlog.publish_date,
                id
            ]
        );

        res.status(200).json({ message: "Blog updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 5. Delete a blog
exports.deleteBlog = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM blogs WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Blog not found" });
        }

        res.status(200).json({ message: "Blog deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};