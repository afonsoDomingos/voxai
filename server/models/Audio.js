const mongoose = require('mongoose');

const audioSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120
        },
        text: {
            type: String,
            required: true,
            maxlength: 5000
        },
        language: {
            type: String,
            required: true,
            default: 'pt-PT'
        },
        gender: {
            type: String,
            enum: ['all', 'female', 'male'],
            default: 'all'
        },
        style: {
            type: String,
            enum: ['natural', 'professional', 'friendly', 'narrative'],
            default: 'natural'
        },
        voiceId: {
            type: String,
            required: true
        },
        voiceName: {
            type: String,
            required: true
        },
        speed: {
            type: Number,
            default: 1.0,
            min: 0.7,
            max: 1.2
        },
        mimeType: {
            type: String,
            default: 'audio/mpeg'
        },
        audioData: {
            type: Buffer,
            required: true,
            select: false
        },
        fileSize: {
            type: Number,
            default: 0
        },
        charCount: {
            type: Number,
            required: true
        },
        creditsUsed: {
            type: Number,
            default: 1
        },
        favorite: {
            type: Boolean,
            default: false,
            index: true
        }
    },
    { timestamps: true }
);

audioSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Audio', audioSchema);
