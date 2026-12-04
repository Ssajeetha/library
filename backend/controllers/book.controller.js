
import Book from '../models/Book.js';
import Loan from '../models/Loan.js';
import User from '../models/User.js';

// GET /api/books - Anyone can read all books
export const getBooks = async (req, res) => {
    try {
        const books = await Book.find().sort({ createdAt: -1 });
        return res.json(books);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// POST /api/books - Admin creates a new book
export const createBook = async (req, res) => {
    try {
        const { title, author, isbn, category, totalCopies } = req.body;

        if (!title || !author || !isbn || totalCopies === undefined) {
            return res.status(400).json({ error: 'Title, author, ISBN, and totalCopies are required.' });
        }

        const book = await Book.create({
            title,
            author,
            isbn,
            category: category || 'General',
            totalCopies,
            availableStock: totalCopies // Brand new book: all copies are on the shelf!
        });

        return res.status(201).json(book);
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
};

// PUT /api/books/:id - Admin updates a book
export const updateBook = async (req, res) => {
    try {
        const updatedBook = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            { returnDocument: 'after', runValidators: true } // Return the updated book & check Schema rules
        );
        if (!updatedBook) {
            return res.status(404).json({ error: 'Book not found.' });
        }
        return res.json(updatedBook);
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
};

// DELETE /api/books/:id - Admin deletes a book
export const deleteBook = async (req, res) => {
    try {
        const deleted = await Book.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'Book not found.' });
        }
        return res.json({ message: 'Book deleted successfully!' });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
// GET /api/books/my-loans - Signed-in user sees their borrowed books
export const getMyLoans = async (req, res) => {
    try {
        const loans = await Loan.find({ user: req.user._id })
            .populate('book', 'title author isbn')
            .sort({ createdAt: -1 });
        return res.json(loans);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// POST /api/books/:id/checkout - Active user checks out a book
export const checkoutBook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ error: 'Book not found.' });
        }

        if (book.availableStock <= 0) {
            return res.status(400).json({ error: 'Out of stock! No copies available.' });
        }

        const alreadyBorrowed = await Loan.findOne({
            user: req.user._id,
            book: book._id,
            status: 'borrowed'
        });
        if (alreadyBorrowed) {
            return res.status(400).json({ error: 'You already have this book checked out.' });
        }

        book.availableStock = book.availableStock - 1;
        await book.save();

        const sevenDays = 7 * 24 * 60 * 60 * 1000;
        const loan = await Loan.create({
            user: req.user._id,
            book: book._id,
            dueDate: new Date(Date.now() + sevenDays)
        });

        return res.status(201).json({ message: 'Book checked out!', loan, availableStock: book.availableStock });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// POST /api/books/return/:loanId - User returns a borrowed book
export const returnBook = async (req, res) => {
    try {
        const loan = await Loan.findById(req.params.loanId);
        if (!loan) {
            return res.status(404).json({ error: 'Loan record not found.' });
        }
        if (loan.status === 'returned') {
            return res.status(400).json({ error: 'This book was already returned.' });
        }

        // Only the borrower (or an admin/librarian) can return it
        const isOwner = loan.user.toString() === req.user._id.toString();
        const isStaff = req.user.role === 'admin' || req.user.role === 'librarian';
        if (!isOwner && !isStaff) {
            return res.status(403).json({ error: 'Not allowed to return this loan.' });
        }

        loan.status = 'returned';
        loan.returnedAt = new Date();
        await loan.save();

        // Add 1 back to stock (without going above totalCopies)
        const book = await Book.findById(loan.book);
        if (book && book.availableStock < book.totalCopies) {
            book.availableStock = book.availableStock + 1;
            await book.save();
        }

        // Add $5 late fee if returned after dueDate
        let lateFeeAdded = 0;
        if (loan.returnedAt > loan.dueDate) {
            const borrower = await User.findById(loan.user);
            if (borrower) {
                borrower.lateFees += 5;
                await borrower.save();
                lateFeeAdded = 5;
            }
        }

        return res.json({ message: 'Book returned!', lateFeeAdded, loan });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};