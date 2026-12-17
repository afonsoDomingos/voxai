require('dotenv').config();

const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const { connectDB } = require('./config/db');
const elevenlabs = require('./services/elevenlabs');
const authRoutes = require('./routes/auth');
const voicesRoutes = require('./routes/voices');
const audioRoutes = require('./routes/audio');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Segurança e middlewares base
app.use(
    helmet({
        contentSecurityPolicy: false
    })
);
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Rate limit para proteção da API
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Demasiados pedidos. Tente novamente dentro de alguns minutos.' }
});
app.use('/api/', apiLimiter);

// Healthcheck
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'VoxAI',
        version: '2.0.0',
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        elevenlabsConfigured: elevenlabs.isConfigured()
    });
});

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/voices', voicesRoutes);
app.use('/api/audio', audioRoutes);

// Frontend estático
const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

// Fallback SPA
app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'Endpoint da API não encontrado.' });
    }
    res.sendFile(path.join(publicDir, 'index.html'));
});

// Tratamento centralizado de erros
app.use((err, req, res, next) => {
    const status = err.statusCode || 500;
    if (status >= 500) {
        console.error('[Erro Servidor]', err);
    }
    res.status(status).json({
        error: err.message || 'Erro interno no servidor.',
        code: err.code || undefined
    });
});

async function start() {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`[VoxAI] Servidor a correr em http://localhost:${PORT}`);
            if (!elevenlabs.isConfigured()) {
                console.log('[VoxAI] Aviso: ELEVENLABS_API_KEY ainda não configurada no .env.');
            }
        });
    } catch (error) {
        console.error('[VoxAI] Falha ao iniciar servidor:', error.message);
        process.exit(1);
    }
}

start();
