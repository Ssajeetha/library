export default function BookCard({ book, user, onBorrow, onEdit, onDelete }) {
    const outOfStock = book.availableStock <= 0;
    const isAdmin = user?.role === 'admin';

    return (
        <div className="card book-card">
            <div className="book-header">
                <span className="category-tag">{book.category || 'General'}</span>
                <span className={outOfStock ? 'stock-badge empty' : 'stock-badge available'}>
                    {outOfStock ? 'Out of Stock' : `${book.availableStock} / ${book.totalCopies} Available`}
                </span>
            </div>

            <h3>{book.title}</h3>
            <p className="muted">By {book.author}</p>
            <p className="isbn">ISBN: {book.isbn}</p>

            <div className="card-actions">
                {user && (
                    <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => onBorrow(book._id)}
                        className={outOfStock ? 'btn btn-disabled' : 'btn btn-primary'}
                    >
                        {outOfStock ? 'Out of Stock' : 'Borrow Book'}
                    </button>
                )}

                {isAdmin && (
                    <div className="admin-actions">
                        <button type="button" onClick={() => onEdit(book)} className="btn btn-secondary">
                            Edit
                        </button>
                        <button type="button" onClick={() => onDelete(book._id)} className="btn btn-danger">
                            Delete
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
