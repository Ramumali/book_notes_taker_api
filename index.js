import express from "express";
import path from "path";
import axios from "axios";
import expressLayouts from "express-ejs-layouts";
import db from "./db/pool.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts);
app.set("layout", "layout");

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

// Redirect root to /books
app.get("/", (req, res) => {
  res.redirect("/books");
});

// GET all books with sorting
app.get("/books", async (req, res) => {
  const sort = req.query.sort || "recency";
  let orderBy = "date_read DESC NULLS LAST, created_at DESC";

  if (sort === "rating") {
    orderBy = "rating DESC NULLS LAST, date_read DESC NULLS LAST";
  } else if (sort === "title") {
    orderBy = "LOWER(title) ASC";
  }

  try {
    const result = await db.query(`SELECT * FROM books ORDER BY ${orderBy}`);
    res.render("books", { books: result.rows, sort });
  } catch (err) {
    console.error("Error fetching books:", err);
    res.status(500).render("error", { message: "Error fetching books." });
  }
});

// Show form to add a new book
app.get("/books/new", (req, res) => {
  res.render("new-book");
});

// Create new book (POST)
app.post("/books", async (req, res) => {
  const { title, author, rating, date_read, notes, isbn } = req.body;

  try {
    await db.query(
      "INSERT INTO books (title, author, rating, date_read, notes, isbn) VALUES ($1, $2, $3, $4, $5, $6)",
      [
        title,
        author || null,
        rating ? Number(rating) : null,
        date_read || null,
        notes || null,
        isbn || null
      ]
    );
    res.redirect("/books");
  } catch (err) {
    console.error("Error creating book:", err);
    res.status(500).render("error", { message: "Error creating book." });
  }
});

// Show edit form for a book
app.get("/books/:id/edit", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query("SELECT * FROM books WHERE id = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).render("error", { message: "Book not found." });
    }
    res.render("edit-book", { book: result.rows[0] });
  } catch (err) {
    console.error("Error loading book:", err);
    res.status(500).render("error", { message: "Error loading book." });
  }
});

// Update book (POST)
app.post("/books/:id", async (req, res) => {
  const { id } = req.params;
  const { title, author, rating, date_read, notes, isbn } = req.body;

  try {
    await db.query(
      "UPDATE books SET title = $1, author = $2, rating = $3, date_read = $4, notes = $5, isbn = $6 WHERE id = $7",
      [
        title,
        author || null,
        rating ? Number(rating) : null,
        date_read || null,
        notes || null,
        isbn || null,
        id
      ]
    );
    res.redirect("/books");
  } catch (err) {
    console.error("Error updating book:", err);
    res.status(500).render("error", { message: "Error updating book." });
  }
});

// Delete book
app.post("/books/:id/delete", async (req, res) => {
  const { id } = req.params;

  try {
    await db.query("DELETE FROM books WHERE id = $1", [id]);
    res.redirect("/books");
  } catch (err) {
    console.error("Error deleting book:", err);
    res.status(500).render("error", { message: "Error deleting book." });
  }
});

// API route: search Open Library by title (for ISBN suggestions)
app.get("/api/search", async (req, res) => {
  const q = req.query.q;
  if (!q) {
    return res.status(400).json({ error: "Missing query parameter q" });
  }

  try {
    const response = await axios.get("https://openlibrary.org/search.json", {
      params: {
        title: q,
        limit: 5
      }
    });

    const docs = response.data.docs || [];
    const results = docs
      .filter(d => d.isbn && d.isbn.length > 0)
      .slice(0, 5)
      .map(d => ({
        title: d.title,
        author: (d.author_name && d.author_name[0]) || "",
        isbn: d.isbn[0]
      }));

    res.json({ results });
  } catch (err) {
    console.error("Error calling Open Library API:", err);
    res.status(500).json({ error: "Failed to fetch data from Open Library." });
  }
});

// 404 handler (simple)
app.use((req, res) => {
  res.status(404).render("error", { message: "Page not found." });
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
