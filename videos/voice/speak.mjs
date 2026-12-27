// Genera un WAV por frase con la voz Kokoro en español, usando explainroo (versión fija).
// Todo se calcula en este equipo. Uso: node speak.mjs lista.json
// La lista es [{ "text": "...", "file": "ruta.wav" }]. La voz se cambia con VOICE=em_alex.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadTTS, voiceLanguage, TTS_SAMPLE_RATE } from './node_modules/explainroo/src/models.js';
import { phonemize, generateSpeech } from './node_modules/explainroo/src/phonemes.js';
import { writeWav } from './node_modules/explainroo/src/wav.js';

// Copia de espeak-ng extraída en la caché, si no está instalado en el sistema.
const local = path.join(os.homedir(), '.cache', 'explainroo', 'espeak-ng', 'root', 'eSpeak NG');
if (!process.env.EXPLAINROO_ESPEAK && fs.existsSync(path.join(local, 'espeak-ng.exe'))) {
  process.env.EXPLAINROO_ESPEAK = path.join(local, 'espeak-ng.exe');
  process.env.ESPEAK_DATA_PATH = path.join(local, 'espeak-ng-data');
}

const voice = process.env.VOICE || 'ef_dora';
const language = voiceLanguage(voice);
const items = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const tts = await loadTTS({ log: console.error });
const phonemes = await phonemize(items.map((i) => i.text), language);
for (const [i, item] of items.entries()) {
  const audio = await generateSpeech(tts, item.text, { language, voice, speed: 1, phonemes: phonemes[i] });
  writeWav(item.file, audio.audio, audio.sampling_rate || TTS_SAMPLE_RATE);
}
