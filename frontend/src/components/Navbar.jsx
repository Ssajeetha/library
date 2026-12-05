import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearAuth } from '../lib/auth.js';

export default function Navbar({ auth, onAuthChange }) {
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

    const handleSignout = () => {
        clearAuth();
        onAuthChange(null);
        navigate('/');
    };

    const user = auth?.user;
    const isStaff = user && (user.role === 'admin' || user.role === 'librarian');

    return (
        <header className="navbar">
            <div className="nav-brand">
                <Link to="/" className="brand-link">
                    <img src="/logo.png" alt="GhostRider Logo" className="brand-logo" />
                    <span>GhostRider Library</span>
                </Link>
            </div>

            <nav className="nav-links">
                <Link to="/" className={isActive('/')}>Books</Link>

                {!user && (
                    <>
                        <Link to="/signup" className={isActive('/signup')}>Sign Up</Link>
                        <Link to="/signin" className={isActive('/signin')}>Sign In</Link>
                    </>
                )}

                {user && (
                    <>
                        <Link to="/my-loans" className={isActive('/my-loans')}>My Loans</Link>
                        {isStaff && (
                            <Link to="/users" className={isActive('/users')}>Users</Link>
                        )}
                        <Link to="/profile" className={isActive('/profile')}>My Profile</Link>
                        <span className="role-pill">{user.role.toUpperCase()}</span>
                        <button type="button" onClick={handleSignout} className="btn-signout">
                            Sign Out
                        </button>
                    </>
                )}
            </nav>
        </header>
    );
}
