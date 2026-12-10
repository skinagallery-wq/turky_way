import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// speechMetadata and speechConfig require v1beta (SDK 3.0+ defaults to v1).
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build'
    }
  }
});

interface CachedAudioEntry {
  audioBase64: string;
  mimeType: 'audio/wav' | 'audio/mpeg';
}

// Persistent v2 disk + memory cache so synthesized Turkish clips never re-consume quota
const DISK_CACHE_DIR = path.join(os.tmpdir(), 'turkceyolu-tts-cache-v2');
try {
  fs.mkdirSync(DISK_CACHE_DIR, { recursive: true });
} catch {
  // Ignore if tmpdir is read-only
}

const ttsCache = new Map<string, CachedAudioEntry>();
const MAX_MEMORY_CACHE = 400;
const modelCooldownUntil = new Map<string, number>();

function getCacheHash(text: string): string {
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 24);
}

function readCachedAudio(text: string): CachedAudioEntry | null {
  const mem = ttsCache.get(text);
  if (mem) return mem;

  try {
    const filePath = path.join(DISK_CACHE_DIR, `${getCacheHash(text)}.json`);
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Partial<CachedAudioEntry>;
      if (parsed.audioBase64 && (parsed.mimeType === 'audio/wav' || parsed.mimeType === 'audio/mpeg')) {
        const entry: CachedAudioEntry = {
          audioBase64: parsed.audioBase64,
          mimeType: parsed.mimeType
        };
        if (ttsCache.size >= MAX_MEMORY_CACHE) {
          const firstKey = ttsCache.keys().next().value;
          if (firstKey !== undefined) ttsCache.delete(firstKey);
        }
        ttsCache.set(text, entry);
        return entry;
      }
    }
  } catch {
    // Ignore disk cache read issues
  }
  return null;
}

function writeCachedAudio(text: string, entry: CachedAudioEntry): void {
  if (ttsCache.size >= MAX_MEMORY_CACHE) {
    const firstKey = ttsCache.keys().next().value;
    if (firstKey !== undefined) ttsCache.delete(firstKey);
  }
  ttsCache.set(text, entry);

  try {
    const filePath = path.join(DISK_CACHE_DIR, `${getCacheHash(text)}.json`);
    fs.writeFileSync(filePath, JSON.stringify(entry), 'utf8');
  } catch {
    // Ignore disk cache write issues
  }
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota');
}

function splitTurkishTextChunks(text: string, maxLen = 175): string[] {
  if (text.length <= maxLen) return [text];

  const sentences = text.split(/(?<=[.!?;:])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const s of sentences) {
    if ((current ? current + ' ' + s : s).length <= maxLen) {
      current = current ? `${current} ${s}` : s;
    } else {
      if (current) {
        chunks.push(current);
        current = '';
      }
      if (s.length <= maxLen) {
        current = s;
      } else {
        const words = s.split(/\s+/);
        for (const w of words) {
          if ((current ? current + ' ' + w : w).length <= maxLen) {
            current = current ? `${current} ${w}` : w;
          } else {
            if (current) chunks.push(current);
            current = w;
          }
        }
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function fetchTurkishLockedMpeg(text: string): Promise<string | null> {
  try {
    const chunks = splitTurkishTextChunks(text, 175);
    const buffers: Buffer[] = [];

    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=tr&q=${encodeURIComponent(
        chunk
      )}`;
      const resp = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Referer: 'https://translate.google.com/'
        }
      });
      if (!resp.ok) return null;
      const arr = await resp.arrayBuffer();
      if (arr.byteLength < 100) return null;
      buffers.push(Buffer.from(arr));
    }

    if (buffers.length === 0) return null;
    return Buffer.concat(buffers).toString('base64');
  } catch {
    return null;
  }
}

async function synthesizeTurkishWithGemini(model: string, text: string): Promise<string | null> {
  const response = await ttsAi.models.generateContent({
    model,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text,
            speechMetadata: {
              style:
                'Native Istanbul Turkish speaker speaking exclusively in Turkish (tr-TR) with crisp Turkish pronunciation of ç, ğ, ı, i, ö, ş, ü.'
            }
          }
        ]
      }
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' }
        }
      }
    }
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data ?? null;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/tts', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';

      if (!rawText || rawText.length > 600) {
        res.status(400).json({ error: 'Invalid text input for speech synthesis.' });
        return;
      }

      const cached = readCachedAudio(rawText);
      if (cached) {
        res.json(cached);
        return;
      }

      const wordCount = rawText.split(/\s+/).filter(Boolean).length;
      const isShortWordOrPhrase = wordCount <= 2 || rawText.length <= 18;

      // For isolated Turkish words/particles (e.g. "ev", "Cam", "Su", "mı", "Çay"),
      // always use Turkish-locked tl=tr first so short words are never misdetected as English.
      if (isShortWordOrPhrase) {
        const mpegBase64 = await fetchTurkishLockedMpeg(rawText);
        if (mpegBase64) {
          const entry: CachedAudioEntry = { audioBase64: mpegBase64, mimeType: 'audio/mpeg' };
          writeCachedAudio(rawText, entry);
          res.json(entry);
          return;
        }
      }

      // For longer sentences/passages, try Gemini TTS first if key & quota available
      if (process.env.GEMINI_API_KEY) {
        const modelsToTry = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
        const now = Date.now();

        for (const model of modelsToTry) {
          const cooledUntil = modelCooldownUntil.get(model) ?? 0;
          if (now < cooledUntil) continue;

          try {
            const wavBase64 = await synthesizeTurkishWithGemini(model, rawText);
            if (wavBase64) {
              const entry: CachedAudioEntry = { audioBase64: wavBase64, mimeType: 'audio/wav' };
              writeCachedAudio(rawText, entry);
              res.json(entry);
              return;
            }
          } catch (err) {
            if (isQuotaError(err)) {
              modelCooldownUntil.set(model, Date.now() + 10 * 60 * 1000);
            }
          }
        }
      }

      // Guaranteed Turkish-locked fallback so sentences/passages never go silent
      const fallbackMpeg = await fetchTurkishLockedMpeg(rawText);
      if (fallbackMpeg) {
        const entry: CachedAudioEntry = { audioBase64: fallbackMpeg, mimeType: 'audio/mpeg' };
        writeCachedAudio(rawText, entry);
        res.json(entry);
        return;
      }

      res.status(502).json({
        error: 'Turkish speech synthesis is temporarily unavailable.'
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Speech synthesis failed';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer }
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(3000, '0.0.0.0', () => {
    console.log('Server running on http://0.0.0.0:3000');
  });
}

startServer();
