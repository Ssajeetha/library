import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        author: {
            type: String,
            required: true,
            trim: true
        },
        isbn: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        category: {
            type: String,
            default: 'General'
        },
        totalCopies: {
            type: Number,
            required: true,
            min: 0
        },
        availableStock: {
            type: Number,
            required: true,
            min: 0
        }
    },
    { timestamps: true }
);

export default mongoose.model('Book', bookSchema);