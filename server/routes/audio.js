const express = require('express');
const mongoose = require('mongoose');
const Audio = require('../models/Audio');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const elevenlabs = require('../services/elevenlabs');

const router = express.Router();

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

// POST /api/audio/transcribe
router.post('/transcribe', requireAuth, async (req, res, next) => {
    try {
        const audioBase64 = String(req.body.audioBase64 || '').trim();
        const mimeType = String(req.body.mimeType || 'audio/webm').trim();
        const language = String(req.body.language || 'pt-PT').trim();

        if (!audioBase64) {
            return res.status(400).json({ error: 'Nenhum áudio gravado foi enviado.' });
        }

        const audioBuffer = Buffer.from(audioBase64, 'base64');
        if (!audioBuffer.length) {
            return res.status(400).json({ error: 'O ficheiro de áudio gravado está vazio.' });
        }
        if (audioBuffer.length > 4.5 * 1024 * 1024) {
            return res.status(413).json({ error: 'A gravação excede o tamanho máximo permitido (4.5 MB).' });
        }

        const result = await elevenlabs.transcribeSpeech({
            audioBuffer,
            mimeType,
            language
        });

        if (!result.text) {
            return res.status(422).json({ error: 'Não foi possível detetar fala na gravação. Tente falar mais perto do microfone.' });
        }

        return res.json({
            text: result.text,
            language: result.language,
            source: 'elevenlabs'
        });
    } catch (error) {
        next(error);
    }
});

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

        // Descontar créditos atomicamente no MongoDB
        const updatedUser = await User.findOneAndUpdate(
            { _id: req.user._id, credits: { $gte: creditsCost } },
            { $inc: { credits: -creditsCost } },
            { new: true }
        );

        if (!updatedUser) {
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
            mimeType: 'audio/mpeg',
            audioData: mp3Buffer,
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

        const audioDoc = await Audio.findOne({ _id: req.params.id, userId: req.user._id }).select('+audioData');
        if (!audioDoc || !audioDoc.audioData) {
            return res.status(404).json({ error: 'Áudio não encontrado.' });
        }

        const buffer = audioDoc.audioData;
        const totalSize = buffer.length;
        const mimeType = audioDoc.mimeType || 'audio/mpeg';

        if (req.query.download === '1') {
            const safeName = audioDoc.title
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-zA-Z0-9 _-]/g, '')
                .trim()
                .replace(/\s+/g, '_')
                .slice(0, 40) || 'voxai-audio';
            res.setHeader('Content-Disposition', `attachment; filename="${safeName}.mp3"`);
        }

        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Content-Type', mimeType);

        // Suporte a HTTP Range para seek no player HTML5
        const range = req.headers.range;
        if (range) {
            const parts = range.replace(/bytes=/, '').split('-');
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;

            if (Number.isNaN(start) || start >= totalSize || end >= totalSize || start > end) {
                res.status(416).setHeader('Content-Range', `bytes */${totalSize}`);
                return res.end();
            }

            const chunk = buffer.subarray(start, end + 1);
            res.status(206);
            res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
            res.setHeader('Content-Length', chunk.length);
            return res.end(chunk);
        }

        res.setHeader('Content-Length', totalSize);
        return res.end(buffer);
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

        return res.json({ deleted: true, id: String(audioDoc._id) });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
