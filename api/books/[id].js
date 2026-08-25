import { ObjectId } from "mongodb";
import { getDb } from "../../lib/mongodb.js";

// Handles:
//   PATCH  /api/books/:id  -> toggle or update status
//   DELETE /api/books/:id  -> remove a book

export default async function handler(req, res) {
  const { id } = req.query;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid book id" });
  }

  const db = await getDb();
  const books = db.collection("books");
  const _id = new ObjectId(id);

  if (req.method === "PATCH") {
    const { status } = req.body || {};
    if (!["available", "checked-out"].includes(status)) {
      return res.status(400).json({ error: "Status must be 'available' or 'checked-out'" });
    }

    await books.updateOne({ _id }, { $set: { status } });
    const updated = await books.findOne({ _id });
    return res.status(200).json(updated);
  }

  if (req.method === "DELETE") {
    await books.deleteOne({ _id });
    return res.status(204).end();
  }

  res.setHeader("Allow", ["PATCH", "DELETE"]);
  return res.status(405).json({ error: `Method ${req.method} not allowed` });
}
