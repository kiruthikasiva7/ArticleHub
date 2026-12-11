const express = require("express");
const cors = require("cors");
const path = require("path");

require("dotenv").config();
require("./config/db");

const blogRoutes = require("./routes/blogRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Make uploaded images accessible
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Blog API routes
app.use("/api/blogs", blogRoutes);

app.get("/", (req, res) => {
    res.send("RX Square Blog Management API is running!");
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});