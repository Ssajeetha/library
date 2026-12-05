import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api.js';
import BookCard from '../components/BookCard.jsx';

export default function Home({ auth }) {
    const [books, setBooks] = useState([]);
    const [search, setSearch] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({
        title: '',
        author: '',
        isbn: '',
        category: 'General',
        totalCopies: 1
    });

    const user = auth?.user;
    const isAdmin = user?.role === 'admin';

    const loadBooks = async () => {
        try {
            const data = await apiRequest('/api/books');
            setBooks(data);
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        loadBooks();
    }, []);

    const handleBorrow = async (bookId) => {
        setMessage('');
        setError('');
        try {
            const data = await apiRequest(`/api/books/${bookId}/checkout`, 'POST');
            setMessage(data.message);
            loadBooks();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleSaveBook = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            const payload = { ...form, totalCopies: Number(form.totalCopies) };
            if (editingId) {
                await apiRequest(`/api/books/${editingId}`, 'PUT', payload);
                setMessage('Book updated!');
            } else {
                await apiRequest('/api/books', 'POST', payload);
                setMessage('Book added!');
            }
            setEditingId(null);
            setForm({ title: '', author: '', isbn: '', category: 'General', totalCopies: 1 });
            loadBooks();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleEditClick = (book) => {
        setEditingId(book._id);
        setForm({
            title: book.title,
            author: book.author,
            isbn: book.isbn,
            category: book.category || 'General',
            totalCopies: book.totalCopies
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDeleteBook = async (bookId) => {
        if (!window.confirm('Delete this book from the library?')) return;
        setMessage('');
        setError('');
        try {
            await apiRequest(`/api/books/${bookId}`, 'DELETE');
            setMessage('Book deleted!');
            loadBooks();
        } catch (err) {
            setError(err.message);
        }
    };

    const filteredBooks = books.filter((b) =>
        b.title.toLowerCase().includes(search.toLowerCase()) ||
        b.author.toLowerCase().includes(search.toLowerCase()) ||
        (b.category || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="page">
            <section className="hero">
                <p>Live Cloud Release — Powered by MongoDB Atlas &amp; Vercel CI/CD.</p>
                <img src="/logo.png" alt="GhostRider Logo" className="hero-logo" />
                <div>
                    <h1>Welcome to GhostRider Library</h1>
                    <p>Browse our live book collection, track available stock, and borrow or return books seamlessly.</p>
                </div>
            </section>

            {message && <div className="alert success">{message}</div>}
            {error && <div className="alert error">{error}</div>}

            {isAdmin && (
                <form className="card form-card" onSubmit={handleSaveBook}>
                    <h2>{editingId ? 'Edit Book (Admin)' : 'Add New Book (Admin)'}</h2>
                    <div className="form-grid">
                        <input
                            type="text"
                            placeholder="Title"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            required
                        />
                        <input
                            type="text"
                            placeholder="Author"
                            value={form.author}
                            onChange={(e) => setForm({ ...form, author: e.target.value })}
                            required
                        />
                        <input
                            type="text"
                            placeholder="ISBN"
                            value={form.isbn}
                            onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                            required
                        />
                        <input
                            type="text"
                            placeholder="Category"
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                        />
                        <input
                            type="number"
                            min="0"
                            placeholder="Total Copies"
                            value={form.totalCopies}
                            onChange={(e) => setForm({ ...form, totalCopies: e.target.value })}
                            required
                        />
                    </div>
                    <div className="card-actions">
                        <button type="submit" className="btn btn-primary">
                            {editingId ? 'Update Book' : 'Add Book'}
                        </button>
                        {editingId && (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => {
                                    setEditingId(null);
                                    setForm({ title: '', author: '', isbn: '', category: 'General', totalCopies: 1 });
                                }}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            )}

            <div className="toolbar">
                <h2>Library Catalog ({filteredBooks.length})</h2>
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search by title, author, or category..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {filteredBooks.length === 0 ? (
                <p className="muted">No books found.</p>
            ) : (
                <div className="book-grid">
                    {filteredBooks.map((book) => (
                        <BookCard
                            key={book._id}
                            book={book}
                            user={user}
                            onBorrow={handleBorrow}
                            onEdit={handleEditClick}
                            onDelete={handleDeleteBook}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
