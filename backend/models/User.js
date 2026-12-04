import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true
        },
        role: {
            type: String,
            enum: ['user', 'librarian', 'admin'],
            default: 'user'
        },
        isActive: {
            type: Boolean,
            default: true
        },
        lateFees: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    { timestamps: true }
);

export default mongoose.model('User', userSchema);