import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';
import { clearAuth, saveAuth } from '../lib/auth.js';

export default function Profile({ auth, onAuthChange }) {
    const [profile, setProfile] = useState(auth.user);
    const [editForm, setEditForm] = useState({ name: auth.user.name, email: auth.user.email, password: '' });
    const [payAmount, setPayAmount] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const loadProfile = async () => {
        try {
            const data = await apiRequest(`/api/users/${auth.user._id}`);
            setProfile(data);
            setEditForm({ name: data.name, email: data.email, password: '' });
            const updatedAuth = { ...auth, user: data };
            saveAuth(updatedAuth);
            onAuthChange(updatedAuth);
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        loadProfile();
    }, []);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            const payload = { name: editForm.name, email: editForm.email };
            if (editForm.password) payload.password = editForm.password;
            const updated = await apiRequest(`/api/users/${auth.user._id}`, 'PUT', payload);
            setProfile(updated);
            const newAuth = { ...auth, user: updated };
            saveAuth(newAuth);
            onAuthChange(newAuth);
            setEditForm({ ...editForm, password: '' });
            setMessage('Profile updated!');
        } catch (err) {
            setError(err.message);
        }
    };

    const handlePayFees = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            const data = await apiRequest('/api/users/pay-fees', 'POST', { amount: Number(payAmount) });
            setMessage(data.message);
            setPayAmount('');
            loadProfile();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDeleteAccount = async () => {
        if (!window.confirm('Are you sure you want to delete your account?')) return;
        try {
            await apiRequest(`/api/users/${auth.user._id}`, 'DELETE');
            clearAuth();
            onAuthChange(null);
            navigate('/');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="page profile-grid">
            <div className="card">
                <h2>My Profile</h2>
                {message && <div className="alert success">{message}</div>}
                {error && <div className="alert error">{error}</div>}

                <p><strong>Name:</strong> {profile.name}</p>
                <p><strong>Email:</strong> {profile.email}</p>
                <p><strong>Role:</strong> {profile.role}</p>
                <p><strong>Library Access:</strong> {profile.isActive ? 'Active' : 'Disabled'}</p>
                <p><strong>Late Fees Owed:</strong> ${Number(profile.lateFees || 0).toFixed(2)}</p>

                <hr />
                <h3>Pay Late Fees</h3>
                <form className="inline-form" onSubmit={handlePayFees}>
                    <input
                        type="number"
                        min="1"
                        step="0.01"
                        placeholder="Amount ($)"
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        required
                    />
                    <button type="submit" className="btn btn-primary" disabled={!profile.lateFees}>
                        Pay Late Fees
                    </button>
                </form>

                <hr />
                <button type="button" className="btn btn-danger" onClick={handleDeleteAccount}>
                    Delete My Account
                </button>
            </div>

            <form className="card" onSubmit={handleUpdateProfile}>
                <h2>Edit Profile</h2>
                <label>Name</label>
                <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    required
                />

                <label>Email</label>
                <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    required
                />

                <label>New Password (leave blank to keep current)</label>
                <input
                    type="password"
                    value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                />

                <button type="submit" className="btn btn-primary full-width">Save Changes</button>
            </form>
        </div>
    );
}
