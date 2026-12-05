import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api.js';

export default function Users({ auth }) {
    const [users, setUsers] = useState([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'user' });
    const [editing, setEditing] = useState(null);

    const isAdmin = auth.user.role === 'admin';

    const loadUsers = async () => {
        try {
            const data = await apiRequest('/api/users');
            setUsers(data);
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            await apiRequest('/api/users', 'POST', newUser);
            setMessage('User created!');
            setNewUser({ name: '', email: '', password: '', role: 'user' });
            loadUsers();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleToggleActive = async (target) => {
        setMessage('');
        setError('');
        try {
            await apiRequest(`/api/users/${target._id}`, 'PUT', { isActive: !target.isActive });
            setMessage(`${target.name} is now ${!target.isActive ? 'Active' : 'Disabled'}.`);
            loadUsers();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleSaveEdit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            const payload = {
                name: editing.name,
                email: editing.email,
                lateFees: Number(editing.lateFees)
            };
            if (isAdmin) payload.role = editing.role;

            await apiRequest(`/api/users/${editing._id}`, 'PUT', payload);
            setMessage('User updated!');
            setEditing(null);
            loadUsers();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('Delete this user account?')) return;
        setMessage('');
        setError('');
        try {
            await apiRequest(`/api/users/${id}`, 'DELETE');
            setMessage('User deleted!');
            loadUsers();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="page">
            <h2>{isAdmin ? 'Manage Users & Librarians (Admin)' : 'Manage Library Users (Librarian)'}</h2>
            {message && <div className="alert success">{message}</div>}
            {error && <div className="alert error">{error}</div>}

            {isAdmin && (
                <form className="card form-card" onSubmit={handleCreateUser}>
                    <h3>Create User or Librarian (Admin Only)</h3>
                    <div className="form-grid">
                        <input
                            type="text"
                            placeholder="Name"
                            value={newUser.name}
                            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                            required
                        />
                        <input
                            type="email"
                            placeholder="Email"
                            value={newUser.email}
                            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={newUser.password}
                            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                            required
                        />
                        <select
                            value={newUser.role}
                            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                        >
                            <option value="user">User</option>
                            <option value="librarian">Librarian</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <button type="submit" className="btn btn-primary">Create Account</button>
                </form>
            )}

            {editing && (
                <form className="card form-card" onSubmit={handleSaveEdit}>
                    <h3>Edit User: {editing.name}</h3>
                    <div className="form-grid">
                        <input
                            type="text"
                            value={editing.name}
                            onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                            required
                        />
                        <input
                            type="email"
                            value={editing.email}
                            onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                            required
                        />
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={editing.lateFees}
                            onChange={(e) => setEditing({ ...editing, lateFees: e.target.value })}
                        />
                        {isAdmin && (
                            <select
                                value={editing.role}
                                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                            >
                                <option value="user">User</option>
                                <option value="librarian">Librarian</option>
                                <option value="admin">Admin</option>
                            </select>
                        )}
                    </div>
                    <div className="card-actions">
                        <button type="submit" className="btn btn-primary">Save</button>
                        <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="card table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Late Fees</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u._id}>
                                <td>{u.name}</td>
                                <td>{u.email}</td>
                                <td>{u.role}</td>
                                <td>
                                    <span className={u.isActive ? 'stock-badge available' : 'stock-badge empty'}>
                                        {u.isActive ? 'Active' : 'Disabled'}
                                    </span>
                                </td>
                                <td>${Number(u.lateFees || 0).toFixed(2)}</td>
                                <td className="action-cell">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setEditing({ ...u })}
                                    >
                                        Edit
                                    </button>
                                    {u._id !== auth.user._id && (
                                        <button
                                            type="button"
                                            className={u.isActive ? 'btn btn-danger' : 'btn btn-primary'}
                                            onClick={() => handleToggleActive(u)}
                                        >
                                            {u.isActive ? 'Disable' : 'Enable'}
                                        </button>
                                    )}
                                    {isAdmin && u._id !== auth.user._id && (
                                        <button
                                            type="button"
                                            className="btn btn-danger"
                                            onClick={() => handleDeleteUser(u._id)}
                                        >
                                            Delete
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
