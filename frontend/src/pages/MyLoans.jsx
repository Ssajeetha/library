import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api.js';

export default function MyLoans() {
    const [loans, setLoans] = useState([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const loadLoans = async () => {
        try {
            const data = await apiRequest('/api/books/my-loans');
            setLoans(data);
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        loadLoans();
    }, []);

    const handleReturn = async (loanId) => {
        setMessage('');
        setError('');
        try {
            const data = await apiRequest(`/api/books/return/${loanId}`, 'POST');
            const feeNote = data.lateFeeAdded > 0 ? ` (Late fee added: $${data.lateFeeAdded})` : '';
            setMessage(data.message + feeNote);
            loadLoans();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="page">
            <h2>My Borrowed Books</h2>
            {message && <div className="alert success">{message}</div>}
            {error && <div className="alert error">{error}</div>}

            {loans.length === 0 ? (
                <p className="muted">You have not borrowed any books yet.</p>
            ) : (
                <div className="table-wrap card">
                    <table>
                        <thead>
                            <tr>
                                <th>Book Title</th>
                                <th>Author</th>
                                <th>Borrowed</th>
                                <th>Due Date</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loans.map((loan) => (
                                <tr key={loan._id}>
                                    <td>{loan.book?.title || 'Deleted Book'}</td>
                                    <td>{loan.book?.author || '-'}</td>
                                    <td>{new Date(loan.borrowedAt).toLocaleDateString()}</td>
                                    <td>{new Date(loan.dueDate).toLocaleDateString()}</td>
                                    <td>
                                        <span className={loan.status === 'borrowed' ? 'stock-badge empty' : 'stock-badge available'}>
                                            {loan.status}
                                        </span>
                                    </td>
                                    <td>
                                        {loan.status === 'borrowed' ? (
                                            <button
                                                type="button"
                                                className="btn btn-primary"
                                                onClick={() => handleReturn(loan._id)}
                                            >
                                                Return Book
                                            </button>
                                        ) : (
                                            <span className="muted">
                                                Returned {new Date(loan.returnedAt).toLocaleDateString()}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
