# VoxAI — Plataforma Full-Stack de Text-to-Speech

Aplicação web completa de conversão de texto em áudio MP3 utilizando **Node.js (Express)**, **MongoDB Atlas**, **ElevenLabs API** e frontend modular em HTML/CSS/JS.

## Funcionalidades
- **Vozes neurais ElevenLabs (`eleven_multilingual_v2`)** com suporte a estilos (*Natural*, *Profissional*, *Amigável*, *Narrativa*) e velocidade ajustável.
- **Autenticação JWT** (registo, login, sessão persistente e proteção de endpoints).
- **MongoDB Atlas** para contas de utilizador, créditos, preferências, histórico e favoritos.
- **Player MP3 real** com barra de progresso, duração, waveform animada e **download de ficheiro `.mp3`**.
- **Tema claro/escuro** e suporte de interface **Português / English** guardados no perfil.

## Configuração

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Edite o ficheiro `.env` e adicione a sua chave API da ElevenLabs:
   ```env
   ELEVENLABS_API_KEY=sk_...
   ```
   *(A ligação `MONGODB_URI` já está configurada no `.env`.)*

3. Inicie o servidor:
   ```bash
   npm run dev
   ```

4. Abra no navegador: `http://localhost:3000`
