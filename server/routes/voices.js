const express = require('express');
const elevenlabs = require('../services/elevenlabs');

const router = express.Router();

router.get('/', async (req, res, next) => {
    try {
        const result = await elevenlabs.listVoices();
        res.json(result);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
