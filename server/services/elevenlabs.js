const ELEVENLABS_BASE_URL = 'https://api.elevenlabs.io/v1';

// Vozes pré-configuradas da ElevenLabs (compatíveis com eleven_multilingual_v2)
const DEFAULT_VOICES = [
    {
        voice_id: 'EXAVITQu4vr4xnSDxMaL',
        name: 'Sarah',
        gender: 'female',
        description: 'Suave, natural e equilibrada',
        category: 'premade'
    },
    {
        voice_id: '21m00Tcm4TlvDq8ikWAM',
        name: 'Rachel',
        gender: 'female',
        description: 'Clara e profissional para narração',
        category: 'premade'
    },
    {
        voice_id: 'XB0fDUnXU5powFXDhCwa',
        name: 'Charlotte',
        gender: 'female',
        description: 'Expressiva e envolvente',
        category: 'premade'
    },
    {
        voice_id: 'onwK4e9ZLuTAKqWW03F9',
        name: 'Daniel',
        gender: 'male',
        description: 'Firme, corporativa e jornalística',
        category: 'premade'
    },
    {
        voice_id: 'pNInz6obpgDQGcFmaJgB',
        name: 'Adam',
        gender: 'male',
        description: 'Profunda e narrativa',
        category: 'premade'
    },
    {
        voice_id: 'TX3LPaxmHKxFdv7VOQHJ',
        name: 'Liam',
        gender: 'male',
        description: 'Jovem, amigável e descontraída',
        category: 'premade'
    }
];

const STYLE_PRESETS = {
    natural: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.15,
        use_speaker_boost: true
    },
    professional: {
        stability: 0.75,
        similarity_boost: 0.8,
        style: 0.05,
        use_speaker_boost: true
    },
    friendly: {
        stability: 0.4,
        similarity_boost: 0.75,
        style: 0.45,
        use_speaker_boost: true
    },
    narrative: {
        stability: 0.35,
        similarity_boost: 0.8,
        style: 0.65,
        use_speaker_boost: true
    }
};

let voicesCache = {
    data: null,
    expiresAt: 0
};

function getApiKey() {
    return (process.env.ELEVENLABS_API_KEY || '').trim();
}

function isConfigured() {
    const key = getApiKey();
    return Boolean(key && !key.startsWith('sua_chave'));
}

async function listVoices() {
    if (!isConfigured()) {
        return {
            source: 'preset',
            configured: false,
            voices: DEFAULT_VOICES
        };
    }

    if (voicesCache.data && Date.now() < voicesCache.expiresAt) {
        return {
            source: 'elevenlabs',
            configured: true,
            voices: voicesCache.data
        };
    }

    try {
        const response = await fetch(`${ELEVENLABS_BASE_URL}/voices`, {
            headers: {
                'xi-api-key': getApiKey(),
                Accept: 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`ElevenLabs HTTP ${response.status}`);
        }

        const payload = await response.json();
        const mapped = (payload.voices || []).map((v) => ({
            voice_id: v.voice_id,
            name: v.name,
            gender: (v.labels?.gender || 'all').toLowerCase(),
            description: v.labels?.description || v.labels?.use_case || v.category || 'Voz neural ElevenLabs',
            category: v.category || 'premade',
            preview_url: v.preview_url || null
        }));

        const result = mapped.length ? mapped : DEFAULT_VOICES;
        voicesCache = {
            data: result,
            expiresAt: Date.now() + 5 * 60 * 1000
        };

        return {
            source: 'elevenlabs',
            configured: true,
            voices: result
        };
    } catch (error) {
        console.warn('[ElevenLabs] Falha ao listar vozes remotas, usando presets:', error.message);
        return {
            source: 'preset',
            configured: true,
            voices: DEFAULT_VOICES
        };
    }
}

async function generateSpeech({ text, voiceId, style = 'natural', speed = 1.0 }) {
    if (!isConfigured()) {
        const err = new Error(
            'Chave API da ElevenLabs não configurada. Adicione ELEVENLABS_API_KEY no ficheiro .env e reinicie o servidor.'
        );
        err.statusCode = 503;
        err.code = 'ELEVENLABS_NOT_CONFIGURED';
        throw err;
    }

    const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';
    const preset = STYLE_PRESETS[style] || STYLE_PRESETS.natural;

    // A ElevenLabs aceita speed entre 0.7 e 1.2
    const clampedSpeed = Math.min(1.2, Math.max(0.7, Number(speed) || 1.0));

    const url = `${ELEVENLABS_BASE_URL}/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`;

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'xi-api-key': getApiKey(),
            'Content-Type': 'application/json',
            Accept: 'audio/mpeg'
        },
        body: JSON.stringify({
            text,
            model_id: modelId,
            voice_settings: {
                ...preset,
                speed: clampedSpeed
            }
        })
    });

    if (!response.ok) {
        let detail = '';
        try {
            const errJson = await response.json();
            detail = errJson.detail?.message || errJson.detail || JSON.stringify(errJson);
        } catch {
            detail = await response.text();
        }

        const err = new Error(
            response.status === 401
                ? 'Chave API da ElevenLabs inválida ou expirada.'
                : response.status === 402 || response.status === 429
                    ? `Limite de quota/créditos da ElevenLabs atingido. ${detail}`
                    : `Erro na API ElevenLabs (${response.status}): ${detail}`
        );
        err.statusCode = response.status >= 400 && response.status < 500 ? response.status : 502;
        throw err;
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
}

async function transcribeSpeech({ audioBuffer, mimeType = 'audio/webm', language = 'pt-PT' }) {
    if (!isConfigured()) {
        const err = new Error('Chave API da ElevenLabs não configurada.');
        err.statusCode = 503;
        err.code = 'ELEVENLABS_NOT_CONFIGURED';
        throw err;
    }

    const extMap = {
        'audio/webm': 'webm',
        'audio/ogg': 'ogg',
        'audio/mp4': 'm4a',
        'audio/mpeg': 'mp3',
        'audio/wav': 'wav'
    };
    const cleanMime = String(mimeType).split(';')[0].trim().toLowerCase();
    const ext = extMap[cleanMime] || 'webm';

    const formData = new FormData();
    const blob = new Blob([audioBuffer], { type: cleanMime || 'audio/webm' });
    formData.append('file', blob, `recording.${ext}`);
    formData.append('model_id', 'scribe_v1');

    // Converte pt-PT / en-US para código ISO 639-1 (pt, en, es, fr)
    const langCode = String(language || 'pt').substring(0, 2).toLowerCase();
    if (langCode) {
        formData.append('language_code', langCode);
    }

    const response = await fetch(`${ELEVENLABS_BASE_URL}/speech-to-text`, {
        method: 'POST',
        headers: {
            'xi-api-key': getApiKey(),
            Accept: 'application/json'
        },
        body: formData
    });

    if (!response.ok) {
        let detail = '';
        try {
            const errJson = await response.json();
            detail = errJson.detail?.message || errJson.detail || JSON.stringify(errJson);
        } catch {
            detail = await response.text();
        }

        const err = new Error(`Erro na transcrição ElevenLabs (${response.status}): ${detail}`);
        err.statusCode = response.status >= 400 && response.status < 500 ? response.status : 502;
        err.code = response.status === 401 || response.status === 403 ? 'ELEVENLABS_STT_UNAUTHORIZED' : 'ELEVENLABS_STT_ERROR';
        throw err;
    }

    const payload = await response.json();
    return {
        text: String(payload.text || '').trim(),
        language: payload.language_code || langCode
    };
}

module.exports = {
    DEFAULT_VOICES,
    isConfigured,
    listVoices,
    generateSpeech,
    transcribeSpeech
};
