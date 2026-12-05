import { Navigate, useLocation } from 'react-router-dom';
import { getAuth } from '../lib/auth.js';

export default function PrivateRoute({ children, roles }) {
    const auth = getAuth();
    const location = useLocation();

    if (!auth) {
        return <Navigate to="/signin" state={{ from: location }} replace />;
    }

    if (roles && !roles.includes(auth.user.role)) {
        return <Navigate to="/" replace />;
    }

    return children;
}
