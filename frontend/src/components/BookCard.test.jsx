import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import BookCard from './BookCard.jsx';

describe('BookCard Component', () => {
    const inStockBook = {
        _id: '1',
        title: 'Dune',
        author: 'Frank Herbert',
        isbn: '9780132350884',
        category: 'Sci-Fi',
        totalCopies: 3,
        availableStock: 2
    };

    const outOfStockBook = {
        _id: '2',
        title: 'Deception Point',
        author: 'Dan Brown',
        isbn: '1111111111111',
        category: 'Thriller',
        totalCopies: 1,
        availableStock: 0
    };

    it('renders book details and enables Borrow button when in stock', () => {
        const onBorrow = vi.fn();
        render(<BookCard book={inStockBook} user={{ role: 'user' }} onBorrow={onBorrow} />);

        expect(screen.getByText('Dune')).toBeInTheDocument();
        expect(screen.getByText('By Frank Herbert')).toBeInTheDocument();
        expect(screen.getByText('2 / 3 Available')).toBeInTheDocument();

        const borrowBtn = screen.getByRole('button', { name: 'Borrow Book' });
        expect(borrowBtn).not.toBeDisabled();
        fireEvent.click(borrowBtn);
        expect(onBorrow).toHaveBeenCalledWith('1');
    });

    it('disables checkout button when availableStock is 0', () => {
        render(<BookCard book={outOfStockBook} user={{ role: 'user' }} onBorrow={vi.fn()} />);

        const btn = screen.getByRole('button', { name: 'Out of Stock' });
        expect(btn).toBeDisabled();
    });

    it('shows Admin Edit and Delete buttons only for admin role', () => {
        const { rerender } = render(
            <BookCard book={inStockBook} user={{ role: 'user' }} onBorrow={vi.fn()} />
        );
        expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
        expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();

        rerender(
            <BookCard
                book={inStockBook}
                user={{ role: 'admin' }}
                onBorrow={vi.fn()}
                onEdit={vi.fn()}
                onDelete={vi.fn()}
            />
        );
        expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    });
});
