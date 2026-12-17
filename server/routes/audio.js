const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Audio = require('../models/Audio');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const elevenlabs = require('../services/elevenlabs');

const router = express.Router();

const AUDIO_DIR = path.join(__dirname, '..', '..', 'storage', 'audio');

async function ensureAudioDir() {
    await fs.mkdir(AUDIO_DIR, { recursive: true });
}

function serializeAudio(doc) {
    return {
        id: String(doc._id),
        title: doc.title,
        text: doc.text,
        language: doc.language,
        gender: doc.gender,
        style: doc.style,
        voiceId: doc.voiceId,
        voiceName: doc.voiceName,
        speed: doc.speed,
        fileSize: doc.fileSize,
        charCount: doc.charCount,
        creditsUsed: doc.creditsUsed,
        favorite: doc.favorite,
        createdAt: doc.createdAt
    };
}

// POST /api/audio/generate
router.post('/generate', requireAuth, async (req, res, next) => {
    try {
        const text = String(req.body.text || '').trim();
        const language = String(req.body.language || 'pt-PT').trim();
        const gender = ['all', 'female', 'male'].includes(req.body.gender) ? req.body.gender : 'all';
        const style = ['natural', 'professional', 'friendly', 'narrative'].includes(req.body.style)
            ? req.body.style
            : 'natural';
        const speed = Math.min(1.2, Math.max(0.7, Number(req.body.speed) || 1.0));
        const voiceId = String(req.body.voiceId || elevenlabs.DEFAULT_VOICES[0].voice_id).trim();
        const voiceName = String(req.body.voiceName || 'Sarah').trim();

        if (!text) {
            return res.status(400).json({ error: 'Introduza um texto antes de gerar o áudio.' });
        }
        if (text.length > 5000) {
            return res.status(400).json({ error: 'O texto excede o limite máximo de 5.000 caracteres.' });
        }

        const creditsCost = Math.max(1, Math.ceil(text.length / 100));
        if (req.user.credits < creditsCost) {
            return res.status(402).json({
                error: `Créditos insuficientes. Este texto requer ${creditsCost} crédito(s) e tem ${req.user.credits} disponível(eis).`
            });
        }

        // Gerar áudio MP3 real via ElevenLabs
        const mp3Buffer = await elevenlabs.generateSpeech({
            text,
            voiceId,
            style,
            speed
        });

        await ensureAudioDir();
        const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.mp3`;
        const fullPath = path.join(AUDIO_DIR, filename);
        await fs.writeFile(fullPath, mp3Buffer);

        // Descontar créditos do utilizador no MongoDB
        const updatedUser = await User.findOneAndUpdate(
            { _id: req.user._id, credits: { $gte: creditsCost } },
            { $inc: { credits: -creditsCost } },
            { new: true }
        );

        if (!updatedUser) {
            await fs.unlink(fullPath).catch(() => {});
            return res.status(402).json({ error: 'Créditos insuficientes para concluir a geração.' });
        }

        const title = text.length > 42 ? `${text.substring(0, 42)}...` : text;

        const audioDoc = await Audio.create({
            userId: req.user._id,
            title,
            text,
            language,
            gender,
            style,
            voiceId,
            voiceName,
            speed,
            filename,
            fileSize: mp3Buffer.length,
            charCount: text.length,
            creditsUsed: creditsCost,
            favorite: false
        });

        return res.status(201).json({
            audio: serializeAudio(audioDoc),
            creditsRemaining: updatedUser.credits
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/audio
router.get('/', requireAuth, async (req, res, next) => {
    try {
        const filter = { userId: req.user._id };

        if (req.query.favorite === 'true') {
            filter.favorite = true;
        }

        if (req.query.search && typeof req.query.search === 'string') {
            const safeSearch = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            if (safeSearch) {
                filter.$or = [
                    { title: { $regex: safeSearch, $options: 'i' } },
                    { text: { $regex: safeSearch, $options: 'i' } },
                    { voiceName: { $regex: safeSearch, $options: 'i' } }
                ];
            }
        }

        const items = await Audio.find(filter).sort({ createdAt: -1 }).limit(100);
        return res.json({ audios: items.map(serializeAudio) });
    } catch (error) {
        next(error);
    }
});

// GET /api/audio/:id/file
router.get('/:id/file', requireAuth, async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'ID de áudio inválido.' });
        }

        const audioDoc = await Audio.findOne({ _id: req.params.id, userId: req.user._id });
        if (!audioDoc) {
            return res.status(404).json({ error: 'Áudio não encontrado.' });
        }

        const fullPath = path.join(AUDIO_DIR, path.basename(audioDoc.filename));
        try {
            await fs.access(fullPath);
        } catch {
            return res.status(404).json({ error: 'Ficheiro MP3 não encontrado no servidor.' });
        }

        if (req.query.download === '1') {
            const safeName = audioDoc.title
                .replace(/[^a-zA-Z0-9À-ÿ _-]/g, '')
                .trim()
                .replace(/\s+/g, '_')
                .slice(0, 40) || 'voxai-audio';
            res.setHeader('Content-Disposition', `attachment; filename="${safeName}.mp3"`);
        }

        res.setHeader('Content-Type', 'audio/mpeg');
        return res.sendFile(fullPath);
    } catch (error) {
        next(error);
    }
});

// PATCH /api/audio/:id/favorite
router.patch('/:id/favorite', requireAuth, async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'ID de áudio inválido.' });
        }

        const audioDoc = await Audio.findOne({ _id: req.params.id, userId: req.user._id });
        if (!audioDoc) {
            return res.status(404).json({ error: 'Áudio não encontrado.' });
        }

        audioDoc.favorite = !audioDoc.favorite;
        await audioDoc.save();

        return res.json({ audio: serializeAudio(audioDoc) });
    } catch (error) {
        next(error);
    }
});

// DELETE /api/audio/:id
router.delete('/:id', requireAuth, async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'ID de áudio inválido.' });
        }

        const audioDoc = await Audio.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!audioDoc) {
            return res.status(404).json({ error: 'Áudio não encontrado.' });
        }

        const fullPath = path.join(AUDIO_DIR, path.basename(audioDoc.filename));
        await fs.unlink(fullPath).catch(() => {});

        return res.json({ deleted: true, id: String(audioDoc._id) });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
