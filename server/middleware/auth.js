const jwt = require('jsonwebtoken');
const User = require('../models/User');

function getJwtSecret() {
    return process.env.JWT_SECRET || 'voxai_dev_fallback_secret_change_me';
}

function signToken(userId) {
    return jwt.sign({ sub: String(userId) }, getJwtSecret(), {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
}

async function requireAuth(req, res, next) {
    try {
        let token = null;

        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.slice(7).trim();
        } else if (req.query && typeof req.query.token === 'string') {
            token = req.query.token.trim();
        }

        if (!token) {
            return res.status(401).json({ error: 'Sessão não autenticada. Faça login para continuar.' });
        }

        const payload = jwt.verify(token, getJwtSecret());
        const user = await User.findById(payload.sub);

        if (!user) {
            return res.status(401).json({ error: 'Utilizador não encontrado. Faça login novamente.' });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token inválido ou expirado. Faça login novamente.' });
    }
}

module.exports = { signToken, requireAuth };
