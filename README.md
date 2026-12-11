
# ArticleHub – Blog Management Application

ArticleHub is a full-stack blog management application that allows users to create, view, edit, search and delete articles through a simple editorial-style interface.

## Features

- Create new blog articles.
- View all published articles.
- View individual article details.
- Edit existing articles.
- Delete articles.
- Upload article cover images.
- Search articles by title and description.
- Validate image type and file size.
- Store blog information in MySQL.

## Technologies Used

### Frontend
- React.js
- Vite
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js
- REST API
- Multer for image uploads

### Database
- MySQL

## Project Structure

```text
RXSquare-Blog-Management/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── uploads/
│   ├── server.js
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── index.html
│   └── package.json
│
├── database/
│   └── database.sql
│
├── .gitignore
└── README.md
```

## Database Setup

1. Open MySQL Workbench.
2. Open the `database/database.sql` file.
3. Execute the SQL script.
4. The `blog_management` database and `blogs` table will be created if they do not already exist.

## Backend Setup

Open a terminal inside the backend folder:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure your local MySQL connection:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=blog_management
```

Replace the password placeholder with your own local MySQL password.

Start the backend:

```bash
npm start
```

The backend runs at:

http://localhost:5000

## Frontend Setup

Open another terminal inside the frontend folder:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed in your terminal, usually:

http://localhost:5173

## REST API Endpoints

Base URL: `http://localhost:5000/api/blogs`

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/blogs | Get all articles |
| GET | /api/blogs/:id | Get an individual article |
| POST | /api/blogs | Create an article |
| PUT | /api/blogs/:id | Update an article |
| DELETE | /api/blogs/:id | Delete an article |

## Image Upload

- Supported formats: JPG, JPEG, PNG and WEBP.
- Maximum image size: 5 MB.
- Uploaded images are stored in the backend uploads folder.

## Author

Developed as a full-stack Blog Management Application project.
