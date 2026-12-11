import { useEffect, useState, type FormEvent } from "react";
import { createBook, fetchBooks, updateBook, type Book } from "../store/booksSlice";
import { useAppDispatch, useAppSelector } from "../store/store";

export default function BooksPage() {
    const dispatch = useAppDispatch();
    const { items, status, error } = useAppSelector((state) => state.books);

    const [editingBookId, setEditingBookId] = useState<number | null>(null);
    const [title, setTitle] = useState("");
    const [author, setAuthor] = useState("");
    const [isbn, setIsbn] = useState("");
    const [category, setCategory] = useState("");
    const [totalCopies, setTotalCopies] = useState(3);

    useEffect(() => {
        dispatch(fetchBooks());
    }, [dispatch]);

    const resetForm = () => {
        setEditingBookId(null);
        setTitle("");
        setAuthor("");
        setIsbn("");
        setCategory("");
        setTotalCopies(3);
    };

    const handleEdit = (book: Book) => {
        setEditingBookId(book.id);
        setTitle(book.title);
        setAuthor(book.author);
        setIsbn(book.isbn);
        setCategory(book.category);
        setTotalCopies(book.totalCopies);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const normalizedIsbn = isbn.trim();
        if (!title.trim() || !author.trim() || !category.trim() || !normalizedIsbn || normalizedIsbn.length > 20) return;

        const payload = {
            title: title.trim(),
            author: author.trim(),
            isbn: normalizedIsbn,
            category: category.trim(),
            totalCopies: Number(totalCopies) || 1,
        };

        const result = editingBookId === null
            ? await dispatch(createBook(payload))
            : await dispatch(updateBook({ id: editingBookId, data: payload }));

        if (createBook.fulfilled.match(result) || updateBook.fulfilled.match(result)) {
            resetForm();
        }
    };

    return (
        <section style={{ marginTop: "1.5rem" }}>
        <h2>Books Catalog</h2>

        <form
        onSubmit={handleSubmit}
        style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.5rem",
            marginBottom: "1.5rem",
        }}
        >
        <input
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        />
        <input
        placeholder="Author"
        value={author}
        onChange={(e) => setAuthor(e.target.value)}
        required
        />
        <input
        placeholder="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        required
        />
        <input
        placeholder="ISBN"
        value={isbn}
        onChange={(e) => setIsbn(e.target.value)}
        maxLength={20}
        required
        />
        <input
        type="number"
        min={1}
        style={{ width: 80 }}
        value={totalCopies}
        onChange={(e) => setTotalCopies(Number(e.target.value))}
        required
        />
        <button type="submit">{editingBookId === null ? "Add Book" : "Update Book"}</button>
        {editingBookId !== null && (
            <button type="button" onClick={resetForm}>Cancel</button>
        )}
        </form>

        {status === "loading" && <p>Loading books...</p>}
        {error && <p style={{ color: "crimson" }}>{error}</p>}

        <table
        border={1}
        cellPadding={8}
        style={{ borderCollapse: "collapse", width: "100%", textAlign: "left" }}
        >
        <thead>
        <tr>
        <th>ID</th>
        <th>Title</th>
        <th>Author</th>
        <th>ISBN</th>
        <th>Category</th>
        <th>Available / Total</th>
        <th>Actions</th>
        </tr>
        </thead>
        <tbody>
        {items.map((book) => (
            <tr key={book.id}>
            <td>{book.id}</td>
            <td>{book.title}</td>
            <td>{book.author}</td>
            <td>{book.isbn}</td>
            <td>{book.category}</td>
            <td>
            {book.availableCopies} / {book.totalCopies}
            </td>
            <td>
            <button type="button" onClick={() => handleEdit(book)}>Edit</button>
            </td>
            </tr>
        ))}
        {status === "succeeded" && items.length === 0 && (
            <tr>
            <td colSpan={7}>No books found yet. Add one above.</td>
            </tr>
        )}
        </tbody>
        </table>
        </section>
    );
}
