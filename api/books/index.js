import { getDb } from "../../lib/mongodb.js";

// Handles:
//   GET  /api/books   -> list all books
//   POST /api/books   -> create a new book

export default async function handler(req, res) {
  const db = await getDb();
  const books = db.collection("books");

  if (req.method === "GET") {
    const all = await books.find({}).sort({ _id: -1 }).toArray();
    return res.status(200).json(all);
  }

  if (req.method === "POST") {
    const { title, author, genre } = req.body || {};

    if (!title || !author) {
      return res.status(400).json({ error: "Title and author are required" });
    }

    const newBook = {
      title: String(title).trim(),
      author: String(author).trim(),
      genre: genre ? String(genre).trim() : "Uncategorized",
      status: "available",
      createdAt: new Date(),
    };

    const result = await books.insertOne(newBook);
    return res.status(201).json({ ...newBook, _id: result.insertedId });
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ error: `Method ${req.method} not allowed` });
}
