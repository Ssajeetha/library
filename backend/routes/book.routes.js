import express from 'express';
import {
    getBooks, createBook, updateBook, deleteBook,
    getMyLoans, checkoutBook, returnBook
} from '../controllers/book.controller.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getBooks);
router.get('/my-loans', protect, getMyLoans);
router.post('/', protect, allowRoles('admin'), createBook);
router.post('/:id/checkout', protect, checkoutBook);
router.post('/return/:loanId', protect, returnBook);
router.put('/:id', protect, allowRoles('admin'), updateBook);
router.delete('/:id', protect, allowRoles('admin'), deleteBook);

export default router;