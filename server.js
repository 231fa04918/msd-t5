const express = require("express");
const bodyParser = require("body-parser");
const books = require("./data/books");
const users = require("./data/users");
const app = express();
const PORT = 3000;
app.use(bodyParser.json());
app.get("/books", (req, res) => {
  res.json(books);
});
app.get("/users", (req, res) => {
  res.json(users);
});
app.patch("/users/:id/subscription", (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ error: "User not found" });
  const { subscription } = req.body;
  if (subscription) user.subscription = subscription;
  res.json(user);
});
app.post("/users/:userId/borrow/:bookId", (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.userId));
  const book = books.find(b => b.id === parseInt(req.params.bookId));
  if (!user || !book) return res.status(404).json({ error: "User or book not found" });
  if (!book.available) return res.status(400).json({ error: "Book is not available" });
  book.available = false;
  user.borrowedBooks.push(book.id);
  res.json({ user, book });
});
app.post("/users/:userId/return/:bookId", (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.userId));
  const book = books.find(b => b.id === parseInt(req.params.bookId));
  if (!user || !book) return res.status(404).json({ error: "User or book not found" });
  if (!user.borrowedBooks.includes(book.id)) return res.status(400).json({ error: "Book not borrowed by user" });

  book.available = true;
  user.borrowedBooks = user.borrowedBooks.filter(id => id !== book.id);

  res.json({ user, book });
});
app.get("/books/:id", (req, res) => {
  const book = books.find(b => b.id === parseInt(req.params.id));
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});
app.get("/users/:id/borrowed", (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ error: "User not found" });

  const borrowedBooks = books.filter(b => user.borrowedBooks.includes(b.id));
  res.json({ userId: user.id, borrowedBooks });
});
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
app.get("/", (req, res) => {
  res.send("Welcome to the Library API! Try /books or /users");
});

