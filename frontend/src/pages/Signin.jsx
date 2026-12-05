import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';
import { saveAuth } from '../lib/auth.js';

export default function Signin({ onAuthChange }) {
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const data = await apiRequest('/api/auth/signin', 'POST', form);
            saveAuth(data);
            onAuthChange(data);
            navigate('/');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="page auth-page">
            <form className="card auth-card" onSubmit={handleSubmit}>
                <h2>Sign In</h2>
                {error && <div className="alert error">{error}</div>}

                <label>Email</label>
                <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                />

                <button type="submit" className="btn btn-primary full-width">Sign In</button>
                <p className="muted center">
                    New to GhostRider Library? <Link to="/signup">Create an account</Link>
                </p>
            </form>
        </div>
    );
}
