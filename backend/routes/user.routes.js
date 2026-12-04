import express from 'express';
import {
    listUsers, createUser, getUserById,
    updateUser, deleteUser, payLateFees
} from '../controllers/user.controller.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, allowRoles('admin', 'librarian'), listUsers);
router.post('/', protect, allowRoles('admin'), createUser);
router.post('/pay-fees', protect, payLateFees);
router.get('/:id', protect, getUserById);
router.put('/:id', protect, updateUser);
router.delete('/:id', protect, deleteUser);

export default router;