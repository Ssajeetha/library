import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Guard 1: Make sure user is logged in and account is active
export const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Not signed in. Please sign in first.' });
        }

        const token = authHeader.split(' ')[1]; // Grabs the token after "Bearer "
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            return res.status(401).json({ error: 'User not found.' });
        }
        if (!user.isActive) {
            return res.status(403).json({ error: 'Library access is disabled. Contact a librarian.' });
        }

        req.user = user;
        next(); // Let the request continue!
    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token.' });
    }
};

// Guard 2: Make sure user has one of the allowed roles
export const allowRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Access denied for your role.' });
        }
        next();
    };
};