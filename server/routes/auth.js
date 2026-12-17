const express = require('express');
const User = require('../models/User');
const { signToken, requireAuth } = require('../middleware/auth');
const elevenlabs = require('../services/elevenlabs');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', async (req, res, next) => {
    try {
        const name = String(req.body.name || '').trim();
        const email = String(req.body.email || '').trim().toLowerCase();
        const password = String(req.body.password || '');

        if (name.length < 2) {
            return res.status(400).json({ error: 'O nome deve ter pelo menos 2 caracteres.' });
        }
        if (!EMAIL_REGEX.test(email)) {
            return res.status(400).json({ error: 'Introduza um endereço de email válido.' });
        }
        if (password.length < 6) {
            return res.status(400).json({ error: 'A palavra-passe deve ter pelo menos 6 caracteres.' });
        }

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(409).json({ error: 'Já existe uma conta registada com este email.' });
        }

        const passwordHash = await User.hashPassword(password);
        const user = await User.create({
            name,
            email,
            passwordHash
        });

        const token = signToken(user._id);
        return res.status(201).json({
            token,
            user: user.toSafeJSON(),
            elevenlabsConfigured: elevenlabs.isConfigured()
        });
    } catch (error) {
        next(error);
    }
});

router.post('/login', async (req, res, next) => {
    try {
        const email = String(req.body.email || '').trim().toLowerCase();
        const password = String(req.body.password || '');

        if (!email || !password) {
            return res.status(400).json({ error: 'Email e palavra-passe são obrigatórios.' });
        }

        const user = await User.findOne({ email }).select('+passwordHash');
        if (!user) {
            return res.status(401).json({ error: 'Email ou palavra-passe incorretos.' });
        }

        const isValid = await user.comparePassword(password);
        if (!isValid) {
            return res.status(401).json({ error: 'Email ou palavra-passe incorretos.' });
        }

        const token = signToken(user._id);
        return res.json({
            token,
            user: user.toSafeJSON(),
            elevenlabsConfigured: elevenlabs.isConfigured()
        });
    } catch (error) {
        next(error);
    }
});

router.get('/me', requireAuth, (req, res) => {
    return res.json({
        user: req.user.toSafeJSON(),
        elevenlabsConfigured: elevenlabs.isConfigured()
    });
});

router.patch('/preferences', requireAuth, async (req, res, next) => {
    try {
        const { theme, uiLanguage } = req.body || {};

        if (theme && ['light', 'dark'].includes(theme)) {
            req.user.preferences.theme = theme;
        }
        if (uiLanguage && ['pt', 'en'].includes(uiLanguage)) {
            req.user.preferences.uiLanguage = uiLanguage;
        }

        await req.user.save();
        return res.json({ user: req.user.toSafeJSON() });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
