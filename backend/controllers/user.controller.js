import bcrypt from 'bcryptjs';
import User from '../models/User.js';

// GET /api/users - Admin sees all; Librarian sees regular 'user' accounts
export const listUsers = async (req, res) => {
    try {
        const filter = req.user.role === 'admin' ? {} : { role: 'user' };
        const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
        return res.json(users);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// POST /api/users - Admin creates a new User, Librarian, or Admin
export const createUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email, and password are required.' });
        }

        const exists = await User.findOne({ email });
        if (exists) {
            return res.status(400).json({ error: 'Email already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: role || 'user'
        });

        const result = newUser.toObject();
        delete result.password;
        return res.status(201).json(result);
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
};

// GET /api/users/:id - Read one profile (owner, librarian for users, or admin)
export const getUserById = async (req, res) => {
    try {
        const target = await User.findById(req.params.id).select('-password');
        if (!target) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const isOwner = req.user._id.toString() === target._id.toString();
        const isAdmin = req.user.role === 'admin';
        const isLibrarianViewingUser = req.user.role === 'librarian' && target.role === 'user';

        if (!isOwner && !isAdmin && !isLibrarianViewingUser) {
            return res.status(403).json({ error: 'Access denied.' });
        }
        return res.json(target);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// PUT /api/users/:id - Update profile or disable/enable user
export const updateUser = async (req, res) => {
    try {
        const target = await User.findById(req.params.id);
        if (!target) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const isOwner = req.user._id.toString() === target._id.toString();
        const isAdmin = req.user.role === 'admin';
        const isLibrarianEditingUser = req.user.role === 'librarian' && target.role === 'user';

        if (!isOwner && !isAdmin && !isLibrarianEditingUser) {
            return res.status(403).json({ error: 'You do not have permission to edit this user.' });
        }

        // Anyone allowed above can update basic profile info
        if (req.body.name) target.name = req.body.name;
        if (req.body.email) target.email = req.body.email;
        if (req.body.password) {
            target.password = await bcrypt.hash(req.body.password, 10);
        }

        // Librarian or Admin can disable/enable library access & adjust lateFees
        if (isAdmin || isLibrarianEditingUser) {
            if (req.body.isActive !== undefined) target.isActive = req.body.isActive;
            if (req.body.lateFees !== undefined) target.lateFees = req.body.lateFees;
        }

        // ONLY Admin can change someone's role
        if (isAdmin && req.body.role) {
            target.role = req.body.role;
        }

        await target.save();
        const updated = target.toObject();
        delete updated.password;
        return res.json(updated);
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
};

// DELETE /api/users/:id - Admin (or owner deleting own account); NOT Librarian
export const deleteUser = async (req, res) => {
    try {
        const isOwner = req.user._id.toString() === req.params.id;
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ error: 'Only Admin or the account owner can delete.' });
        }

        const deleted = await User.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'User not found.' });
        }
        return res.json({ message: 'User deleted successfully!' });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// POST /api/users/pay-fees - Signed-in user pays their late fees
export const payLateFees = async (req, res) => {
    try {
        const amount = Number(req.body.amount);
        if (!amount || amount <= 0) {
            return res.status(400).json({ error: 'Payment amount must be greater than $0.' });
        }

        const user = await User.findById(req.user._id);
        if (user.lateFees <= 0) {
            return res.status(400).json({ error: 'You have no late fees to pay!' });
        }

        user.lateFees = Math.max(0, user.lateFees - amount);
        await user.save();

        return res.json({ message: 'Payment successful!', lateFees: user.lateFees });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};