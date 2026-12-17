const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'O nome é obrigatório'],
            trim: true,
            minlength: 2,
            maxlength: 80
        },
        email: {
            type: String,
            required: [true, 'O email é obrigatório'],
            unique: true,
            lowercase: true,
            trim: true
        },
        passwordHash: {
            type: String,
            required: true,
            select: false
        },
        plan: {
            type: String,
            enum: ['free', 'pro', 'enterprise'],
            default: 'free'
        },
        credits: {
            type: Number,
            default: 120,
            min: 0
        },
        preferences: {
            theme: {
                type: String,
                enum: ['light', 'dark'],
                default: 'light'
            },
            uiLanguage: {
                type: String,
                enum: ['pt', 'en'],
                default: 'pt'
            }
        }
    },
    { timestamps: true }
);

userSchema.methods.comparePassword = function comparePassword(plainPassword) {
    return bcrypt.compare(plainPassword, this.passwordHash);
};

userSchema.statics.hashPassword = async function hashPassword(plainPassword) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(plainPassword, salt);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
    return {
        id: this._id,
        name: this.name,
        email: this.email,
        plan: this.plan,
        credits: this.credits,
        preferences: this.preferences,
        createdAt: this.createdAt
    };
};

module.exports = mongoose.model('User', userSchema);
