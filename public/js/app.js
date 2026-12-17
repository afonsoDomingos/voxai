(() => {
    const STORAGE_TOKEN_KEY = 'voxai_token';
    const STORAGE_THEME_KEY = 'voxai_theme';
    const STORAGE_LANG_KEY = 'voxai_ui_lang';

    const state = {
        token: safeStorageGet(STORAGE_TOKEN_KEY),
        user: null,
        voices: [],
        elevenlabsConfigured: false,
        audios: [],
        currentAudio: null,
        selectedStyle: 'natural',
        authMode: 'login',
        theme: safeStorageGet(STORAGE_THEME_KEY) || 'light',
        uiLang: safeStorageGet(STORAGE_LANG_KEY) || 'pt'
    };

    const I18N = {
        pt: {
            newAudio: 'Novo áudio',
            mainMenu: 'MENU PRINCIPAL',
            navCreate: 'Criar áudio',
            navHistory: 'Histórico',
            navFavorites: 'Favoritos',
            preferences: 'PREFERÊNCIAS',
            navSettings: 'Configurações',
            upgradeTitle: 'ElevenLabs Neural',
            upgradeDesc: 'Vozes ultra-realistas com geração e download real em MP3.',
            upgradeCta: 'Ver estado da API →',
            eyebrow: 'INTELIGÊNCIA ARTIFICIAL DE VOZ · ELEVENLABS',
            heroTitle: 'Transforme texto em <span>áudio.</span>',
            heroSubtitle: 'Crie narrações profissionais com vozes neurais ultra-realistas e descarregue em MP3.',
            editorTitle: 'Texto para áudio',
            editorSubtitle: 'Escreva ou grave a sua voz para transcrever e gerar áudio.',
            recordBtn: '🎙 Gravar minha voz',
            autoGenerateLabel: 'Gerar voz IA automaticamente',
            clearText: 'Limpar texto',
            voiceTitle: 'Personalização da voz',
            voiceSubtitle: 'Configure a voz ElevenLabs ideal para o seu conteúdo.',
            labelLanguage: 'Idioma',
            labelGender: 'Género da voz',
            labelVoice: 'Voz ElevenLabs',
            labelStyle: 'Estilo de voz',
            labelSpeed: 'Velocidade da fala',
            generateBtn: 'Gerar Áudio MP3',
            previewTitle: 'Pré-visualização',
            previewSubtitle: 'O seu áudio MP3 aparecerá aqui.',
            emptyPlayerTitle: 'Nenhum áudio gerado',
            emptyPlayerDesc: 'Introduza um texto e clique em gerar áudio para começar.',
            tipTitle: 'Dica para melhores resultados',
            tipDesc: 'Utilize frases bem estruturadas e pontuação adequada para obter uma narração ElevenLabs ainda mais natural.'
        },
        en: {
            newAudio: 'New audio',
            mainMenu: 'MAIN MENU',
            navCreate: 'Create audio',
            navHistory: 'History',
            navFavorites: 'Favorites',
            preferences: 'PREFERENCES',
            navSettings: 'Settings',
            upgradeTitle: 'ElevenLabs Neural',
            upgradeDesc: 'Ultra-realistic voices with real MP3 generation and download.',
            upgradeCta: 'Check API status →',
            eyebrow: 'VOICE ARTIFICIAL INTELLIGENCE · ELEVENLABS',
            heroTitle: 'Turn text into <span>audio.</span>',
            heroSubtitle: 'Create professional voiceovers with ultra-realistic neural voices and download as MP3.',
            editorTitle: 'Text to audio',
            editorSubtitle: 'Type or record your voice to transcribe and generate audio.',
            recordBtn: '🎙 Record my voice',
            autoGenerateLabel: 'Auto-generate AI voice',
            clearText: 'Clear text',
            voiceTitle: 'Voice customization',
            voiceSubtitle: 'Choose the ideal ElevenLabs voice for your content.',
            labelLanguage: 'Language',
            labelGender: 'Voice gender',
            labelVoice: 'ElevenLabs Voice',
            labelStyle: 'Voice style',
            labelSpeed: 'Speech speed',
            generateBtn: 'Generate MP3 Audio',
            previewTitle: 'Preview',
            previewSubtitle: 'Your MP3 audio will appear here.',
            emptyPlayerTitle: 'No audio generated',
            emptyPlayerDesc: 'Enter text and click generate audio to get started.',
            tipTitle: 'Tip for best results',
            tipDesc: 'Use well-structured sentences and clear punctuation for the most natural ElevenLabs narration.'
        }
    };

    // DOM refs
    const els = {
        sidebar: document.getElementById('sidebar'),
        sidebarBackdrop: document.getElementById('sidebarBackdrop'),
        mobileMenuBtn: document.getElementById('mobileMenuBtn'),
        breadcrumb: document.getElementById('breadcrumb'),
        creditsBadge: document.getElementById('creditsBadge'),
        quickThemeBtn: document.getElementById('quickThemeBtn'),
        settingsThemeBtn: document.getElementById('settingsThemeBtn'),
        uiLangSelect: document.getElementById('uiLangSelect'),
        systemStatusValue: document.getElementById('systemStatusValue'),
        apiBanner: document.getElementById('apiBanner'),
        statusDot: document.getElementById('statusDot'),
        textInput: document.getElementById('textInput'),
        recordVoiceBtn: document.getElementById('recordVoiceBtn'),
        recordBtnLabel: document.getElementById('recordBtnLabel'),
        recordTimer: document.getElementById('recordTimer'),
        recordStatus: document.getElementById('recordStatus'),
        autoGenerateVoice: document.getElementById('autoGenerateVoice'),
        charCount: document.getElementById('charCount'),
        creditEstimate: document.getElementById('creditEstimate'),
        clearTextBtn: document.getElementById('clearTextBtn'),
        language: document.getElementById('language'),
        gender: document.getElementById('gender'),
        voiceSelect: document.getElementById('voiceSelect'),
        speed: document.getElementById('speed'),
        speedValue: document.getElementById('speedValue'),
        generateBtn: document.getElementById('generateBtn'),
        emptyPlayer: document.getElementById('emptyPlayer'),
        audioResult: document.getElementById('audioResult'),
        audioTitle: document.getElementById('audioTitle'),
        audioDescription: document.getElementById('audioDescription'),
        waveform: document.getElementById('waveform'),
        seekBar: document.getElementById('seekBar'),
        currentTime: document.getElementById('currentTime'),
        totalDuration: document.getElementById('totalDuration'),
        playBtn: document.getElementById('playBtn'),
        restartBtn: document.getElementById('restartBtn'),
        stopBtn: document.getElementById('stopBtn'),
        playerStatus: document.getElementById('playerStatus'),
        favoriteBtn: document.getElementById('favoriteBtn'),
        downloadBtn: document.getElementById('downloadBtn'),
        regenerateBtn: document.getElementById('regenerateBtn'),
        audioElement: document.getElementById('audioElement'),
        historyList: document.getElementById('historyList'),
        historyCountLabel: document.getElementById('historyCountLabel'),
        historySearch: document.getElementById('historySearch'),
        favoritesList: document.getElementById('favoritesList'),
        userAvatar: document.getElementById('userAvatar'),
        userName: document.getElementById('userName'),
        userPlan: document.getElementById('userPlan'),
        authActionBtn: document.getElementById('authActionBtn'),
        authModal: document.getElementById('authModal'),
        closeAuthModal: document.getElementById('closeAuthModal'),
        authModalTitle: document.getElementById('authModalTitle'),
        authModalSubtitle: document.getElementById('authModalSubtitle'),
        authForm: document.getElementById('authForm'),
        nameFieldGroup: document.getElementById('nameFieldGroup'),
        authName: document.getElementById('authName'),
        authEmail: document.getElementById('authEmail'),
        authPassword: document.getElementById('authPassword'),
        authError: document.getElementById('authError'),
        authSubmitBtn: document.getElementById('authSubmitBtn'),
        toast: document.getElementById('toast')
    };

    // Helpers
    function safeStorageGet(key) {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    }

    function safeStorageSet(key, value) {
        try {
            if (value === null) localStorage.removeItem(key);
            else localStorage.setItem(key, value);
        } catch {
            // ignore storage errors
        }
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, (char) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[char]);
    }

    function formatTime(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    function notify(message) {
        els.toast.textContent = message;
        els.toast.classList.add('show');
        clearTimeout(window.__voxaiToastTimer);
        window.__voxaiToastTimer = setTimeout(() => {
            els.toast.classList.remove('show');
        }, 3500);
    }

    async function apiRequest(endpoint, options = {}) {
        const headers = { ...(options.headers || {}) };
        if (options.body && !headers['Content-Type']) {
            headers['Content-Type'] = 'application/json';
        }
        if (state.token) {
            headers.Authorization = `Bearer ${state.token}`;
        }

        const response = await fetch(endpoint, {
            ...options,
            headers
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            const err = new Error(data.error || `Erro HTTP ${response.status}`);
            err.status = response.status;
            err.code = data.code;
            throw err;
        }
        return data;
    }

    // Theme & i18n
    function applyTheme(theme) {
        state.theme = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', state.theme);
        safeStorageSet(STORAGE_THEME_KEY, state.theme);

        els.quickThemeBtn.textContent = state.theme === 'dark' ? '☀' : '☾';
        els.settingsThemeBtn.textContent = state.theme === 'dark' ? '☾ Tema escuro' : '☀ Tema claro';
    }

    function applyLanguage(lang) {
        state.uiLang = lang === 'en' ? 'en' : 'pt';
        document.documentElement.lang = state.uiLang;
        safeStorageSet(STORAGE_LANG_KEY, state.uiLang);
        els.uiLangSelect.value = state.uiLang;

        const dict = I18N[state.uiLang];
        document.querySelectorAll('[data-i18n]').forEach((node) => {
            const key = node.dataset.i18n;
            if (dict[key]) node.textContent = dict[key];
        });
        document.querySelectorAll('[data-i18n-html]').forEach((node) => {
            const key = node.dataset.i18nHtml;
            if (dict[key]) node.innerHTML = dict[key];
        });
    }

    async function syncPreferences(partial) {
        if (!state.token || !state.user) return;
        try {
            const res = await apiRequest('/api/auth/preferences', {
                method: 'PATCH',
                body: JSON.stringify(partial)
            });
            state.user = res.user;
        } catch {
            // keep local preference even if offline
        }
    }

    // Sidebar & Navigation
    function closeSidebar() {
        els.sidebar.classList.remove('open');
        els.sidebarBackdrop.classList.remove('show');
    }

    function toggleSidebar() {
        const willOpen = !els.sidebar.classList.contains('open');
        els.sidebar.classList.toggle('open', willOpen);
        els.sidebarBackdrop.classList.toggle('show', willOpen);
    }

    function showSection(section) {
        document.querySelectorAll('.page-section').forEach((page) => {
            page.classList.add('hidden');
        });
        const target = document.getElementById(section);
        if (target) target.classList.remove('hidden');

        document.querySelectorAll('.nav-item').forEach((item) => {
            item.classList.toggle('active', item.dataset.section === section);
        });

        const titles = {
            create: state.uiLang === 'en' ? 'Create audio' : 'Criar áudio',
            history: state.uiLang === 'en' ? 'History' : 'Histórico',
            favorites: state.uiLang === 'en' ? 'Favorites' : 'Favoritos',
            settings: state.uiLang === 'en' ? 'Settings' : 'Configurações'
        };
        els.breadcrumb.textContent = titles[section] || section;

        if (section === 'history' || section === 'favorites') {
            loadAudios();
        }
        closeSidebar();
    }

    // Auth UI
    function updateUserUI() {
        if (!state.user) {
            els.userAvatar.textContent = 'VA';
            els.userName.textContent = 'Convidado';
            els.userPlan.textContent = 'Clique para entrar';
            els.creditsBadge.textContent = '✦ Iniciar sessão';
            els.authActionBtn.title = 'Entrar / Criar conta';
            els.authActionBtn.textContent = '→';
            return;
        }

        const initials = state.user.name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0].toUpperCase())
            .join('') || 'VA';

        els.userAvatar.textContent = initials;
        els.userName.textContent = state.user.name;
        const planNames = { free: 'Plano gratuito', pro: 'Plano Pro', enterprise: 'Enterprise' };
        els.userPlan.textContent = planNames[state.user.plan] || state.user.plan;
        els.creditsBadge.textContent = `✦ ${state.user.credits} créditos`;
        els.authActionBtn.title = 'Terminar sessão';
        els.authActionBtn.textContent = '⎋';
    }

    function openAuthModal(mode = 'login') {
        state.authMode = mode;
        els.authError.classList.add('hidden');
        els.authForm.reset();

        const isRegister = mode === 'register';
        els.nameFieldGroup.classList.toggle('hidden', !isRegister);
        els.authName.required = isRegister;
        els.authModalTitle.textContent = isRegister ? 'Criar conta VoxAI' : 'Iniciar sessão';
        els.authModalSubtitle.textContent = isRegister
            ? 'Comece gratuitamente com 120 créditos e histórico na nuvem.'
            : 'Aceda à sua conta para gerar e guardar os seus áudios no MongoDB.';
        els.authSubmitBtn.textContent = isRegister ? 'Criar conta gratuita' : 'Entrar na conta';

        document.querySelectorAll('.auth-tab').forEach((tab) => {
            tab.classList.toggle('active', tab.dataset.mode === mode);
        });

        els.authModal.classList.remove('hidden');
    }

    function closeAuthModal() {
        els.authModal.classList.add('hidden');
    }

    function logout() {
        stopAudio();
        state.token = null;
        state.user = null;
        state.audios = [];
        state.currentAudio = null;
        safeStorageSet(STORAGE_TOKEN_KEY, null);
        updateUserUI();
        renderHistory();
        renderFavorites();
        els.audioResult.classList.add('hidden');
        els.emptyPlayer.classList.remove('hidden');
        notify('Sessão terminada.');
    }

    // Voices
    function renderVoicesSelect() {
        const selectedGender = els.gender.value;
        const filtered = selectedGender === 'all'
            ? state.voices
            : state.voices.filter((v) => v.gender === selectedGender || v.gender === 'all');

        const list = filtered.length ? filtered : state.voices;
        const previousValue = els.voiceSelect.value;

        els.voiceSelect.innerHTML = list
            .map((v) => `<option value="${escapeHTML(v.voice_id)}" data-name="${escapeHTML(v.name)}">${escapeHTML(v.name)} — ${escapeHTML(v.description)}</option>`)
            .join('');

        if (list.some((v) => v.voice_id === previousValue)) {
            els.voiceSelect.value = previousValue;
        }
    }

    async function loadVoices() {
        try {
            const data = await apiRequest('/api/voices');
            state.voices = data.voices || [];
            state.elevenlabsConfigured = Boolean(data.configured);
            renderVoicesSelect();
            updateApiStatusUI();
        } catch (error) {
            notify(`Não foi possível carregar vozes: ${error.message}`);
        }
    }

    async function loadHealth() {
        try {
            const health = await apiRequest('/api/health');
            state.elevenlabsConfigured = Boolean(health.elevenlabsConfigured);
            updateApiStatusUI(health.database === 'connected');
        } catch {
            els.systemStatusValue.textContent = 'Servidor indisponível';
            els.statusDot.classList.add('warning');
        }
    }

    function updateApiStatusUI(dbConnected = true) {
        els.apiBanner.classList.toggle('hidden', state.elevenlabsConfigured);
        els.statusDot.classList.toggle('warning', !state.elevenlabsConfigured || !dbConnected);

        const dbLabel = dbConnected ? 'MongoDB ligado' : 'MongoDB desligado';
        const ttsLabel = state.elevenlabsConfigured ? 'ElevenLabs ativa' : 'ElevenLabs sem chave API';
        els.systemStatusValue.textContent = `${dbLabel} · ${ttsLabel}`;
    }

    // Audio Player
    function buildAudioUrl(audioId, download = false) {
        const params = new URLSearchParams();
        if (state.token) params.set('token', state.token);
        if (download) params.set('download', '1');
        return `/api/audio/${encodeURIComponent(audioId)}/file?${params.toString()}`;
    }

    function loadAudioIntoPlayer(audioObj, autoPlay = false) {
        state.currentAudio = audioObj;

        els.audioTitle.textContent = audioObj.title;
        els.audioDescription.textContent = `${audioObj.language} · ${audioObj.voiceName} · ${audioObj.style}`;
        els.favoriteBtn.textContent = audioObj.favorite ? '♥ Favoritado' : '♡ Favoritar';

        els.emptyPlayer.classList.add('hidden');
        els.audioResult.classList.remove('hidden');

        els.audioElement.pause();
        els.audioElement.src = buildAudioUrl(audioObj.id, false);
        els.audioElement.load();

        els.seekBar.value = 0;
        els.currentTime.textContent = '00:00';
        els.totalDuration.textContent = '00:00';
        els.playBtn.textContent = '▶';
        els.playerStatus.textContent = 'Pronto para reproduzir';
        els.waveform.classList.remove('playing');

        if (autoPlay) {
            els.audioElement.play().catch(() => {
                els.playerStatus.textContent = 'Clique em reproduzir para ouvir';
            });
        }
    }

    function togglePlayback() {
        if (!state.currentAudio) return;
        if (els.audioElement.paused) {
            els.audioElement.play().catch(() => notify('Não foi possível reproduzir o áudio.'));
        } else {
            els.audioElement.pause();
        }
    }

    function stopAudio() {
        els.audioElement.pause();
        els.audioElement.currentTime = 0;
        els.seekBar.value = 0;
        els.currentTime.textContent = '00:00';
        els.playBtn.textContent = '▶';
        els.playerStatus.textContent = 'Reprodução parada';
        els.waveform.classList.remove('playing');
    }

    function restartAudio() {
        if (!state.currentAudio) return;
        els.audioElement.currentTime = 0;
        els.audioElement.play().catch(() => {});
    }

    // Voice Recording (Voice -> Text -> AI Voice)
    const recorderState = {
        isRecording: false,
        mediaRecorder: null,
        mediaStream: null,
        chunks: [],
        mimeType: 'audio/webm',
        recognition: null,
        liveTranscript: '',
        timerInterval: null,
        seconds: 0
    };

    function blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = String(reader.result || '');
                const commaIdx = result.indexOf(',');
                resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
            };
            reader.onerror = () => reject(new Error('Falha ao ler o áudio gravado.'));
            reader.readAsDataURL(blob);
        });
    }

    function pickSupportedMimeType() {
        const candidates = [
            'audio/webm;codecs=opus',
            'audio/webm',
            'audio/mp4',
            'audio/ogg;codecs=opus'
        ];
        if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) {
            return '';
        }
        return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
    }

    function resetRecorderUI() {
        recorderState.isRecording = false;
        clearInterval(recorderState.timerInterval);
        recorderState.timerInterval = null;
        recorderState.seconds = 0;

        els.recordVoiceBtn.classList.remove('recording');
        els.recordVoiceBtn.disabled = false;
        els.recordBtnLabel.textContent = I18N[state.uiLang].recordBtn;
        els.recordTimer.classList.add('hidden');
        els.recordTimer.textContent = '00:00';
    }

    function stopMediaTracks() {
        if (recorderState.mediaStream) {
            recorderState.mediaStream.getTracks().forEach((track) => track.stop());
            recorderState.mediaStream = null;
        }
    }

    async function handleRecordingFinished() {
        const chunks = recorderState.chunks.slice();
        const mimeType = recorderState.mimeType || 'audio/webm';
        const fallbackTranscript = recorderState.liveTranscript.trim();

        stopMediaTracks();
        els.recordVoiceBtn.classList.remove('recording');
        els.recordVoiceBtn.disabled = true;
        els.recordTimer.classList.add('hidden');
        els.recordStatus.textContent = state.uiLang === 'en' ? 'Transcribing voice...' : 'A transcrever voz...';

        let finalTranscript = fallbackTranscript;
        let usedEngine = fallbackTranscript ? 'browser' : null;
        let serverErrorMsg = '';

        // Tenta transcrição de alta precisão via ElevenLabs Scribe se autenticado
        if (state.token && chunks.length > 0) {
            try {
                const audioBlob = new Blob(chunks, { type: mimeType });
                const audioBase64 = await blobToBase64(audioBlob);
                const data = await apiRequest('/api/audio/transcribe', {
                    method: 'POST',
                    body: JSON.stringify({
                        audioBase64,
                        mimeType,
                        language: els.language.value
                    })
                });
                if (data.text && data.text.trim()) {
                    finalTranscript = data.text.trim();
                    usedEngine = 'elevenlabs';
                }
            } catch (error) {
                serverErrorMsg = error.message;
            }
        }

        resetRecorderUI();

        if (!finalTranscript) {
            els.recordStatus.textContent = '';
            notify(
                serverErrorMsg
                    ? `Não foi possível transcrever: ${serverErrorMsg}`
                    : 'Nenhuma fala detetada. Fale mais perto do microfone e tente novamente.'
            );
            return;
        }

        els.textInput.value = finalTranscript.slice(0, 5000);
        updateTextCounters();

        const engineTag = usedEngine === 'elevenlabs' ? 'ElevenLabs Scribe' : 'Reconhecimento do navegador';
        els.recordStatus.textContent = `Transcrito (${engineTag})`;

        if (els.autoGenerateVoice.checked) {
            notify('Voz transcrita para texto! A gerar a nova voz IA...');
            await generateAudio();
        } else {
            notify('Voz transcrita com sucesso! Pode editar o texto antes de gerar o áudio.');
            els.textInput.focus();
        }
    }

    async function startVoiceRecording() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            notify('O seu navegador não suporta gravação de microfone.');
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            recorderState.mediaStream = stream;
            recorderState.chunks = [];
            recorderState.liveTranscript = '';
            recorderState.seconds = 0;

            const chosenMime = pickSupportedMimeType();
            recorderState.mimeType = chosenMime || 'audio/webm';

            const mr = chosenMime
                ? new MediaRecorder(stream, { mimeType: chosenMime })
                : new MediaRecorder(stream);

            recorderState.mediaRecorder = mr;
            mr.ondataavailable = (event) => {
                if (event.data && event.data.size > 0) {
                    recorderState.chunks.push(event.data);
                }
            };
            mr.onstop = () => {
                handleRecordingFinished();
            };

            // Inicia reconhecimento em tempo real no navegador (pré-visualização ao vivo + fallback)
            const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRecognitionAPI) {
                try {
                    const recognition = new SpeechRecognitionAPI();
                    recognition.lang = els.language.value || 'pt-PT';
                    recognition.continuous = true;
                    recognition.interimResults = true;

                    let committed = '';
                    recognition.onresult = (event) => {
                        let interim = '';
                        for (let i = event.resultIndex; i < event.results.length; i++) {
                            const chunk = event.results[i][0].transcript;
                            if (event.results[i].isFinal) {
                                committed += `${chunk} `;
                            } else {
                                interim += chunk;
                            }
                        }
                        recorderState.liveTranscript = `${committed}${interim}`.trim();
                        if (recorderState.liveTranscript) {
                            els.textInput.value = recorderState.liveTranscript.slice(0, 5000);
                            updateTextCounters();
                        }
                    };
                    recognition.onerror = () => {
                        // O backend ElevenLabs ainda pode transcrever o áudio gravado
                    };
                    recognition.start();
                    recorderState.recognition = recognition;
                } catch {
                    recorderState.recognition = null;
                }
            }

            mr.start(250);
            recorderState.isRecording = true;

            els.recordVoiceBtn.classList.add('recording');
            els.recordBtnLabel.textContent = state.uiLang === 'en' ? '⏹ Stop recording' : '⏹ Parar gravação';
            els.recordTimer.classList.remove('hidden');
            els.recordTimer.textContent = '00:00';
            els.recordStatus.textContent = state.uiLang === 'en' ? 'Listening...' : 'A ouvir...';

            recorderState.timerInterval = setInterval(() => {
                recorderState.seconds += 1;
                els.recordTimer.textContent = formatTime(recorderState.seconds);
                // Limite seguro de 2 minutos para caber no limite de payload da Vercel
                if (recorderState.seconds >= 120) {
                    stopVoiceRecording();
                }
            }, 1000);
        } catch (error) {
            stopMediaTracks();
            resetRecorderUI();
            if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
                notify('Permissão de microfone negada. Autorize o acesso ao microfone no navegador.');
            } else {
                notify(`Erro ao aceder ao microfone: ${error.message}`);
            }
        }
    }

    function stopVoiceRecording() {
        if (!recorderState.isRecording) return;
        clearInterval(recorderState.timerInterval);
        recorderState.timerInterval = null;

        if (recorderState.recognition) {
            try {
                recorderState.recognition.stop();
            } catch {
                // ignore
            }
            recorderState.recognition = null;
        }

        if (recorderState.mediaRecorder && recorderState.mediaRecorder.state !== 'inactive') {
            recorderState.mediaRecorder.stop();
        } else {
            stopMediaTracks();
            resetRecorderUI();
        }
    }

    function toggleVoiceRecording() {
        if (recorderState.isRecording) {
            stopVoiceRecording();
        } else {
            startVoiceRecording();
        }
    }

    // Generate Audio via ElevenLabs Backend
    async function generateAudio() {
        if (!state.token || !state.user) {
            openAuthModal('login');
            notify('Inicie sessão ou crie uma conta gratuita para gerar áudios.');
            return;
        }

        const text = els.textInput.value.trim();
        if (!text) {
            notify('Introduza um texto antes de gerar o áudio.');
            els.textInput.focus();
            return;
        }

        const selectedOption = els.voiceSelect.options[els.voiceSelect.selectedIndex];
        const voiceId = els.voiceSelect.value;
        const voiceName = selectedOption?.dataset.name || 'Sarah';

        els.generateBtn.disabled = true;
        els.generateBtn.innerHTML = '◌ A gerar áudio com ElevenLabs...';

        try {
            const data = await apiRequest('/api/audio/generate', {
                method: 'POST',
                body: JSON.stringify({
                    text,
                    language: els.language.value,
                    gender: els.gender.value,
                    style: state.selectedStyle,
                    speed: Number(els.speed.value),
                    voiceId,
                    voiceName
                })
            });

            state.user.credits = data.creditsRemaining;
            updateUserUI();

            state.audios.unshift(data.audio);
            renderHistory();
            renderFavorites();

            loadAudioIntoPlayer(data.audio, true);
            notify('Áudio MP3 gerado e guardado com sucesso!');
        } catch (error) {
            notify(error.message);
        } finally {
            els.generateBtn.disabled = false;
            const label = I18N[state.uiLang].generateBtn;
            els.generateBtn.innerHTML = `<span>✧</span> ${escapeHTML(label)} <span class="arrow">→</span>`;
        }
    }

    // History & Favorites
    async function loadAudios(searchQuery = '') {
        if (!state.token) {
            state.audios = [];
            renderHistory();
            renderFavorites();
            return;
        }

        try {
            const qs = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : '';
            const data = await apiRequest(`/api/audio${qs}`);
            state.audios = data.audios || [];
            renderHistory();
            renderFavorites();
        } catch (error) {
            if (error.status === 401) {
                logout();
            } else {
                notify(error.message);
            }
        }
    }

    function renderHistory() {
        if (!state.user) {
            els.historyCountLabel.textContent = 'Inicie sessão para ver o histórico';
            els.historyList.innerHTML = '<div class="empty-history">Inicie sessão para consultar os seus áudios guardados no MongoDB.</div>';
            return;
        }

        els.historyCountLabel.textContent = `${state.audios.length} áudio(s) guardado(s)`;

        if (!state.audios.length) {
            els.historyList.innerHTML = '<div class="empty-history">Ainda não existem áudios gerados.</div>';
            return;
        }

        els.historyList.innerHTML = state.audios.map((audio) => {
            const dateStr = new Date(audio.createdAt).toLocaleString('pt-PT');
            return `
                <div class="history-item">
                    <div class="history-icon">♫</div>
                    <div class="history-info">
                        <strong>${escapeHTML(audio.title)}</strong>
                        <small>${escapeHTML(dateStr)} · ${escapeHTML(audio.language)} · ${escapeHTML(audio.voiceName)} · ${escapeHTML(audio.style)}</small>
                    </div>
                    <div class="history-actions">
                        <button type="button" data-action="play" data-id="${escapeHTML(audio.id)}" title="Carregar e reproduzir" aria-label="Reproduzir">▶</button>
                        <button type="button" data-action="download" data-id="${escapeHTML(audio.id)}" title="Descarregar MP3" aria-label="Descarregar MP3">↓</button>
                        <button type="button" data-action="favorite" data-id="${escapeHTML(audio.id)}" title="Favorito" aria-label="Favorito">${audio.favorite ? '♥' : '♡'}</button>
                        <button type="button" class="delete-btn" data-action="delete" data-id="${escapeHTML(audio.id)}" title="Eliminar" aria-label="Eliminar">✕</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderFavorites() {
        if (!state.user) {
            els.favoritesList.innerHTML = '<div class="empty-history">Inicie sessão para ver os seus favoritos.</div>';
            return;
        }

        const favorites = state.audios.filter((a) => a.favorite);
        if (!favorites.length) {
            els.favoritesList.innerHTML = '<div class="empty-history">Ainda não adicionou áudios aos favoritos.</div>';
            return;
        }

        els.favoritesList.innerHTML = favorites.map((audio) => {
            const dateStr = new Date(audio.createdAt).toLocaleString('pt-PT');
            return `
                <div class="history-item">
                    <div class="history-icon">♥</div>
                    <div class="history-info">
                        <strong>${escapeHTML(audio.title)}</strong>
                        <small>${escapeHTML(dateStr)} · ${escapeHTML(audio.voiceName)} · ${escapeHTML(audio.language)}</small>
                    </div>
                    <div class="history-actions">
                        <button type="button" data-action="play" data-id="${escapeHTML(audio.id)}" title="Reproduzir" aria-label="Reproduzir">▶</button>
                        <button type="button" data-action="download" data-id="${escapeHTML(audio.id)}" title="Descarregar MP3" aria-label="Descarregar MP3">↓</button>
                        <button type="button" data-action="favorite" data-id="${escapeHTML(audio.id)}" title="Remover favorito" aria-label="Remover favorito">♥</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    function openFromHistory(id) {
        const audio = state.audios.find((item) => item.id === id);
        if (!audio) return;

        els.textInput.value = audio.text;
        updateTextCounters();
        els.language.value = audio.language;
        els.gender.value = audio.gender || 'all';
        renderVoicesSelect();
        if ([...els.voiceSelect.options].some((o) => o.value === audio.voiceId)) {
            els.voiceSelect.value = audio.voiceId;
        }

        state.selectedStyle = audio.style || 'natural';
        document.querySelectorAll('.voice-option').forEach((btn) => {
            btn.classList.toggle('selected', btn.dataset.style === state.selectedStyle);
        });

        els.speed.value = audio.speed || 1.0;
        els.speedValue.textContent = `${Number(els.speed.value).toFixed(2).replace(/0$/, '')}x`;

        showSection('create');
        // Carrega o MP3 já existente sem duplicar nem gastar créditos!
        loadAudioIntoPlayer(audio, true);
    }

    async function toggleFavoriteById(id) {
        try {
            const data = await apiRequest(`/api/audio/${encodeURIComponent(id)}/favorite`, {
                method: 'PATCH'
            });
            const updated = data.audio;
            state.audios = state.audios.map((item) => (item.id === id ? updated : item));

            if (state.currentAudio && state.currentAudio.id === id) {
                state.currentAudio = updated;
                els.favoriteBtn.textContent = updated.favorite ? '♥ Favoritado' : '♡ Favoritar';
            }

            renderHistory();
            renderFavorites();
            notify(updated.favorite ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.');
        } catch (error) {
            notify(error.message);
        }
    }

    async function deleteAudioById(id) {
        try {
            await apiRequest(`/api/audio/${encodeURIComponent(id)}`, {
                method: 'DELETE'
            });

            state.audios = state.audios.filter((item) => item.id !== id);
            if (state.currentAudio && state.currentAudio.id === id) {
                stopAudio();
                state.currentAudio = null;
                els.audioResult.classList.add('hidden');
                els.emptyPlayer.classList.remove('hidden');
            }

            renderHistory();
            renderFavorites();
            notify('Áudio eliminado.');
        } catch (error) {
            notify(error.message);
        }
    }

    function downloadAudioById(id) {
        const url = buildAudioUrl(id, true);
        const link = document.createElement('a');
        link.href = url;
        link.download = '';
        document.body.appendChild(link);
        link.click();
        link.remove();
    }

    function updateTextCounters() {
        const len = els.textInput.value.length;
        els.charCount.textContent = `${len.toLocaleString('pt-PT')} / 5.000 caracteres`;
        const cost = len === 0 ? 1 : Math.max(1, Math.ceil(len / 100));
        els.creditEstimate.textContent = `Custo estimado: ${cost} crédito${cost > 1 ? 's' : ''}`;
    }

    // Event Listeners
    function bindEvents() {
        els.mobileMenuBtn.addEventListener('click', toggleSidebar);
        els.sidebarBackdrop.addEventListener('click', closeSidebar);

        document.getElementById('newAudioBtn').addEventListener('click', () => {
            showSection('create');
            els.textInput.focus();
        });

        document.querySelectorAll('.nav-item').forEach((link) => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                showSection(link.dataset.section);
            });
        });

        document.getElementById('plansBtn').addEventListener('click', () => showSection('settings'));
        document.getElementById('helpBtn').addEventListener('click', () => {
            notify('Configure ELEVENLABS_API_KEY no .env para gerar MP3 reais com vozes neurais.');
        });

        els.creditsBadge.addEventListener('click', () => {
            if (!state.user) openAuthModal('login');
        });

        els.authActionBtn.addEventListener('click', () => {
            if (state.user) logout();
            else openAuthModal('login');
        });

        document.getElementById('profileBox').addEventListener('click', (e) => {
            if (e.target === els.authActionBtn) return;
            if (!state.user) openAuthModal('login');
        });

        els.closeAuthModal.addEventListener('click', closeAuthModal);
        els.authModal.addEventListener('click', (e) => {
            if (e.target === els.authModal) closeAuthModal();
        });

        document.querySelectorAll('.auth-tab').forEach((tab) => {
            tab.addEventListener('click', () => openAuthModal(tab.dataset.mode));
        });

        els.authForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            els.authError.classList.add('hidden');
            els.authSubmitBtn.disabled = true;

            try {
                const endpoint = state.authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
                const payload = state.authMode === 'register'
                    ? {
                        name: els.authName.value.trim(),
                        email: els.authEmail.value.trim(),
                        password: els.authPassword.value
                    }
                    : {
                        email: els.authEmail.value.trim(),
                        password: els.authPassword.value
                    };

                const data = await apiRequest(endpoint, {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });

                state.token = data.token;
                state.user = data.user;
                safeStorageSet(STORAGE_TOKEN_KEY, data.token);

                if (data.user.preferences?.theme) applyTheme(data.user.preferences.theme);
                if (data.user.preferences?.uiLanguage) applyLanguage(data.user.preferences.uiLanguage);

                updateUserUI();
                closeAuthModal();
                await loadAudios();
                notify(state.authMode === 'register' ? 'Conta criada com sucesso!' : `Bem-vindo, ${data.user.name}!`);
            } catch (error) {
                els.authError.textContent = error.message;
                els.authError.classList.remove('hidden');
            } finally {
                els.authSubmitBtn.disabled = false;
            }
        });

        // Theme & Language
        const toggleTheme = () => {
            const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
            applyTheme(nextTheme);
            syncPreferences({ theme: nextTheme });
        };
        els.quickThemeBtn.addEventListener('click', toggleTheme);
        els.settingsThemeBtn.addEventListener('click', toggleTheme);

        els.uiLangSelect.addEventListener('change', () => {
            applyLanguage(els.uiLangSelect.value);
            syncPreferences({ uiLanguage: els.uiLangSelect.value });
        });

        // Editor
        els.recordVoiceBtn.addEventListener('click', toggleVoiceRecording);
        els.textInput.addEventListener('input', updateTextCounters);
        els.clearTextBtn.addEventListener('click', () => {
            els.textInput.value = '';
            updateTextCounters();
        });

        els.gender.addEventListener('change', renderVoicesSelect);

        els.speed.addEventListener('input', () => {
            els.speedValue.textContent = `${Number(els.speed.value).toFixed(2).replace(/0$/, '')}x`;
        });

        document.querySelectorAll('.voice-option').forEach((btn) => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.voice-option').forEach((item) => item.classList.remove('selected'));
                btn.classList.add('selected');
                state.selectedStyle = btn.dataset.style;
            });
        });

        els.generateBtn.addEventListener('click', generateAudio);
        els.regenerateBtn.addEventListener('click', generateAudio);

        // Player Controls
        els.playBtn.addEventListener('click', togglePlayback);
        els.restartBtn.addEventListener('click', restartAudio);
        els.stopBtn.addEventListener('click', stopAudio);

        els.favoriteBtn.addEventListener('click', () => {
            if (state.currentAudio) toggleFavoriteById(state.currentAudio.id);
        });

        els.downloadBtn.addEventListener('click', () => {
            if (state.currentAudio) downloadAudioById(state.currentAudio.id);
        });

        els.seekBar.addEventListener('input', () => {
            if (els.audioElement.duration) {
                els.audioElement.currentTime = (Number(els.seekBar.value) / 100) * els.audioElement.duration;
            }
        });

        els.audioElement.addEventListener('loadedmetadata', () => {
            els.totalDuration.textContent = formatTime(els.audioElement.duration);
        });

        els.audioElement.addEventListener('timeupdate', () => {
            els.currentTime.textContent = formatTime(els.audioElement.currentTime);
            if (els.audioElement.duration) {
                els.seekBar.value = String((els.audioElement.currentTime / els.audioElement.duration) * 100);
            }
        });

        els.audioElement.addEventListener('play', () => {
            els.playBtn.textContent = 'Ⅱ';
            els.playerStatus.textContent = 'A reproduzir...';
            els.waveform.classList.add('playing');
        });

        els.audioElement.addEventListener('pause', () => {
            if (els.audioElement.currentTime > 0 && !els.audioElement.ended) {
                els.playBtn.textContent = '▶';
                els.playerStatus.textContent = 'Pausado';
                els.waveform.classList.remove('playing');
            }
        });

        els.audioElement.addEventListener('ended', () => {
            els.playBtn.textContent = '▶';
            els.playerStatus.textContent = 'Reprodução concluída';
            els.waveform.classList.remove('playing');
        });

        // Delegated actions for History & Favorites
        const handleListClick = (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            const { action, id } = btn.dataset;
            if (action === 'play') openFromHistory(id);
            if (action === 'favorite') toggleFavoriteById(id);
            if (action === 'delete') deleteAudioById(id);
            if (action === 'download') downloadAudioById(id);
        };
        els.historyList.addEventListener('click', handleListClick);
        els.favoritesList.addEventListener('click', handleListClick);

        // Search debounce
        let searchTimer = null;
        els.historySearch.addEventListener('input', () => {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => {
                loadAudios(els.historySearch.value.trim());
            }, 300);
        });
    }

    // Bootstrap
    async function init() {
        applyTheme(state.theme);
        applyLanguage(state.uiLang);
        updateTextCounters();
        bindEvents();

        await Promise.all([loadHealth(), loadVoices()]);

        if (state.token) {
            try {
                const me = await apiRequest('/api/auth/me');
                state.user = me.user;
                if (me.user.preferences?.theme) applyTheme(me.user.preferences.theme);
                if (me.user.preferences?.uiLanguage) applyLanguage(me.user.preferences.uiLanguage);
                updateUserUI();
                await loadAudios();
            } catch {
                logout();
            }
        } else {
            updateUserUI();
            renderHistory();
            renderFavorites();
        }
    }

    init();
})();
