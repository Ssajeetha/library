import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';

export default function Signup() {
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            const data = await apiRequest('/api/auth/signup', 'POST', form);
            setSuccess(data.message);
            setForm({ name: '', email: '', password: '' });
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="page auth-page">
            <form className="card auth-card" onSubmit={handleSubmit}>
                <h2>Create Account (Sign Up)</h2>
                {error && <div className="alert error">{error}</div>}
                {success && (
                    <div className="alert success">
                        {success} <Link to="/signin">Sign In now</Link>
                    </div>
                )}

                <label>Name</label>
                <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                />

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

                <button type="submit" className="btn btn-primary full-width">Sign Up</button>
                <p className="muted center">
                    Already have an account? <Link to="/signin">Sign In</Link>
                </p>
            </form>
        </div>
    );
}
