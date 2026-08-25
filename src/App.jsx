import { useEffect, useState } from "react";
import { Search, Plus, Trash2, BookOpen, Stamp } from "lucide-react";

const palette = {
  paper: "#F2E9D8",
  paperDark: "#E8DCC4",
  ink: "#1F2A24",
  forest: "#2C4A3E",
  forestDeep: "#1D332A",
  brass: "#B08D57",
  rust: "#A63D2F",
};

export default function App() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({ title: "", author: "", genre: "" });

  useEffect(() => {
    loadBooks();
  }, []);

  async function loadBooks() {
    try {
      setLoading(true);
      const res = await fetch("/api/books");
      if (!res.ok) throw new Error("Failed to load books");
      const data = await res.json();
      setBooks(data);
      setError("");
    } catch (err) {
      setError("Couldn't reach the library database. Is MONGODB_URI set?");
    } finally {
      setLoading(false);
    }
  }

  const filtered = books.filter((b) =>
    `${b.title} ${b.author} ${b.genre}`.toLowerCase().includes(query.toLowerCase())
  );

  async function addBook(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.author.trim()) return;

    const res = await fetch("/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      const newBook = await res.json();
      setBooks((prev) => [newBook, ...prev]);
      setForm({ title: "", author: "", genre: "" });
    }
  }

  async function deleteBook(id) {
    const res = await fetch(`/api/books/${id}`, { method: "DELETE" });
    if (res.ok) {
      setBooks((prev) => prev.filter((b) => b._id !== id));
    }
  }

  async function toggleStatus(book) {
    const nextStatus = book.status === "available" ? "checked-out" : "available";
    const res = await fetch(`/api/books/${book._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const updated = await res.json();
      setBooks((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
    }
  }

  return (
    <div style={{ background: palette.paper, minHeight: "100vh", color: palette.ink }} className="p-6 md:p-10">
      <style>{`
        .lib-serif { font-family: Georgia, 'Iowan Old Style', 'Palatino Linotype', serif; }
      `}</style>

      <div className="max-w-3xl mx-auto mb-8">
        <p className="lib-serif text-xs tracking-widest uppercase mb-1" style={{ color: palette.brass }}>
          Collection Record
        </p>
        <h1 className="lib-serif text-4xl md:text-5xl font-bold" style={{ color: palette.forestDeep }}>
          The Stackroom
        </h1>
        <p className="mt-1 text-sm opacity-70">
          {loading
            ? "Loading the shelves..."
            : `${books.length} ${books.length === 1 ? "title" : "titles"} on the shelf · ${
                books.filter((b) => b.status === "checked-out").length
              } checked out`}
        </p>
        {error && <p className="mt-2 text-sm" style={{ color: palette.rust }}>{error}</p>}
      </div>

      <form
        onSubmit={addBook}
        className="max-w-3xl mx-auto mb-6 p-4 rounded-md border flex flex-col md:flex-row gap-3"
        style={{ background: palette.paperDark, borderColor: palette.brass }}
      >
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Title"
          className="flex-1 px-3 py-2 rounded border bg-white text-sm outline-none"
          style={{ borderColor: palette.brass }}
        />
        <input
          value={form.author}
          onChange={(e) => setForm({ ...form, author: e.target.value })}
          placeholder="Author"
          className="flex-1 px-3 py-2 rounded border bg-white text-sm outline-none"
          style={{ borderColor: palette.brass }}
        />
        <input
          value={form.genre}
          onChange={(e) => setForm({ ...form, genre: e.target.value })}
          placeholder="Genre (optional)"
          className="flex-1 px-3 py-2 rounded border bg-white text-sm outline-none"
          style={{ borderColor: palette.brass }}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded text-white text-sm font-medium flex items-center justify-center gap-2"
          style={{ background: palette.forest }}
        >
          <Plus size={16} /> Add
        </button>
      </form>

      <div className="max-w-3xl mx-auto mb-6 relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, author, or genre..."
          className="w-full pl-9 pr-3 py-2 rounded border bg-white text-sm outline-none"
          style={{ borderColor: palette.brass }}
        />
      </div>

      <div className="max-w-3xl mx-auto flex flex-col gap-3">
        {!loading && filtered.length === 0 && (
          <p className="text-sm opacity-60 text-center py-10">No books match that search.</p>
        )}

        {filtered.map((book) => (
          <div
            key={book._id}
            className="flex items-center justify-between gap-4 p-4 rounded-md border bg-white shadow-sm"
            style={{ borderColor: palette.paperDark }}
          >
            <div className="flex items-start gap-3 min-w-0">
              <BookOpen size={18} style={{ color: palette.forest, marginTop: 3, flexShrink: 0 }} />
              <div className="min-w-0">
                <p className="lib-serif font-semibold truncate" style={{ color: palette.forestDeep }}>
                  {book.title}
                </p>
                <p className="text-sm opacity-70 truncate">
                  {book.author} · {book.genre}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              <button
                onClick={() => toggleStatus(book)}
                className="flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold uppercase tracking-wide"
                style={{
                  background: book.status === "available" ? "#E4EEE8" : "#F5E1DC",
                  color: book.status === "available" ? palette.forest : palette.rust,
                  border: `1px solid ${book.status === "available" ? palette.forest : palette.rust}`,
                }}
              >
                <Stamp size={12} />
                {book.status === "available" ? "Available" : "Checked Out"}
              </button>
              <button
                onClick={() => deleteBook(book._id)}
                aria-label={`Delete ${book.title}`}
                className="p-1.5 rounded hover:opacity-70"
                style={{ color: palette.rust }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
