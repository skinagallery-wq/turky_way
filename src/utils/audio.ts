// Synthesized tactile sound effects (Web Audio API) & native Turkish TTS (/api/tts + IndexedDB cache + tr-TR fallback)

interface AudioClip {
  audio: string;
  mimeType: string;
}

let audioCtx: AudioContext | null = null;
let activeHtmlAudio: HTMLAudioElement | null = null;
let activeRequestToken = 0;

// Client-side memory cache keyed by normalized Turkish text
const clientAudioCache = new Map<string, AudioClip>();
const inflightRequests = new Map<string, Promise<AudioClip | null>>();

type AudioListener = (state: { activeKey: string | null; loadingKey: string | null }) => void;
const listeners = new Set<AudioListener>();
let currentAudioState: { activeKey: string | null; loadingKey: string | null } = {
  activeKey: null,
  loadingKey: null
};

function notifyAudioState(next: { activeKey: string | null; loadingKey: string | null }) {
  currentAudioState = next;
  listeners.forEach((fn) => fn(next));
}

export function subscribeAudioState(fn: AudioListener): () => void {
  listeners.add(fn);
  fn(currentAudioState);
  return () => {
    listeners.delete(fn);
  };
}

// --- Lightweight IndexedDB audio persistence (v2) ---
const IDB_NAME = 'turkceyolu_tts_db_v2';
const IDB_STORE = 'clips';

function openAudioDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readIdbClip(text: string): Promise<AudioClip | null> {
  const db = await openAudioDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const getReq = store.get(text);
      getReq.onsuccess = () => {
        const val = getReq.result as Partial<AudioClip> | undefined;
        if (val && typeof val.audio === 'string' && typeof val.mimeType === 'string') {
          const clip: AudioClip = { audio: val.audio, mimeType: val.mimeType };
          clientAudioCache.set(text, clip);
          resolve(clip);
        } else {
          resolve(null);
        }
      };
      getReq.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeIdbClip(text: string, clip: AudioClip): Promise<void> {
  const db = await openAudioDb();
  if (!db) return;
  try {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(clip, text);
  } catch {
    // Ignore IndexedDB quota/private-mode errors
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTileClickSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(540, now);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);

  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}

export function playCorrectSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = now + idx * 0.065;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.09, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.24);
  });
}

export function playIncorrectSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.linearRampToValueAtTime(155, now + 0.18);

  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

export function playVictorySound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const fanfare = [523.25, 659.25, 783.99, 1046.5];
  fanfare.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = now + idx * 0.09;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.1, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.38);
  });
}

export function stopTurkishAudio(): void {
  activeRequestToken += 1;
  if (activeHtmlAudio) {
    activeHtmlAudio.pause();
    activeHtmlAudio.currentTime = 0;
    activeHtmlAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  notifyAudioState({ activeKey: null, loadingKey: null });
}

function normalizeTurkishForSpeech(text: string): string {
  return text
    .replace(/___+/g, '...')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchTtsClip(cleanText: string): Promise<AudioClip | null> {
  const mem = clientAudioCache.get(cleanText);
  if (mem) return mem;

  const fromIdb = await readIdbClip(cleanText);
  if (fromIdb) return fromIdb;

  const existing = inflightRequests.get(cleanText);
  if (existing) return existing;

  const reqPromise = (async () => {
    try {
      const resp = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText })
      });

      if (!resp.ok) return null;

      const data = (await resp.json()) as { audioBase64?: string; mimeType?: string };
      if (data.audioBase64) {
        const clip: AudioClip = {
          audio: data.audioBase64,
          mimeType: data.mimeType || 'audio/mpeg'
        };
        if (clientAudioCache.size >= 300) {
          const first = clientAudioCache.keys().next().value;
          if (first !== undefined) clientAudioCache.delete(first);
        }
        clientAudioCache.set(cleanText, clip);
        void writeIdbClip(cleanText, clip);
        return clip;
      }
      return null;
    } catch {
      return null;
    } finally {
      inflightRequests.delete(cleanText);
    }
  })();

  inflightRequests.set(cleanText, reqPromise);
  return reqPromise;
}

// Warm only from local IndexedDB cache; never fire unsolicited API requests
export function prefetchTurkishAudio(texts: Array<string | undefined>): void {
  if (typeof window === 'undefined') return;
  texts.forEach((raw) => {
    if (!raw) return;
    const cleanText = normalizeTurkishForSpeech(raw);
    if (!cleanText || clientAudioCache.has(cleanText)) return;
    void readIdbClip(cleanText);
  });
}

function playAudioClip(
  clip: AudioClip,
  token: number,
  stateKey: string,
  slowMode: boolean
): Promise<boolean> {
  return new Promise((resolve) => {
    if (token !== activeRequestToken) {
      resolve(true);
      return;
    }
    const audio = new Audio(`data:${clip.mimeType};base64,${clip.audio}`);
    audio.playbackRate = slowMode ? 0.72 : 1.0;
    if ('preservesPitch' in audio) {
      (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
    }
    activeHtmlAudio = audio;
    notifyAudioState({ activeKey: stateKey, loadingKey: null });
    audio.onended = () => {
      if (activeHtmlAudio === audio) {
        activeHtmlAudio = null;
        notifyAudioState({ activeKey: null, loadingKey: null });
      }
      resolve(true);
    };
    audio.onerror = () => {
      if (activeHtmlAudio === audio) {
        activeHtmlAudio = null;
        notifyAudioState({ activeKey: null, loadingKey: null });
      }
      resolve(false);
    };
    audio.play().catch(() => {
      if (activeHtmlAudio === audio) {
        activeHtmlAudio = null;
      }
      notifyAudioState({ activeKey: null, loadingKey: null });
      resolve(false);
    });
  });
}

function tryBrowserTurkishSpeech(text: string, rate: number): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    const voices = window.speechSynthesis.getVoices();
    const turkishVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('tr')) ||
      voices.find((v) => v.name.toLowerCase().includes('turkish'));
    if (!turkishVoice) {
      return false;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = turkishVoice;
    utterance.lang = 'tr-TR';
    utterance.rate = rate;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export async function speakTurkish(
  text: string,
  rate = 0.94
): Promise<{ supported: boolean; quotaExceeded?: boolean }> {
  const cleanText = normalizeTurkishForSpeech(text);
  if (!cleanText || typeof window === 'undefined') {
    return { supported: false };
  }

  stopTurkishAudio();
  const token = activeRequestToken;
  const slowMode = rate < 0.8;
  const stateKey = `${slowMode ? 'slow' : 'normal'}:${cleanText}`;

  const mem = clientAudioCache.get(cleanText);
  if (mem) {
    const ok = await playAudioClip(mem, token, stateKey, slowMode);
    if (ok) return { supported: true };
  }

  notifyAudioState({ activeKey: null, loadingKey: stateKey });
  const clip = await fetchTtsClip(cleanText);

  if (token !== activeRequestToken) {
    return { supported: true };
  }

  if (clip) {
    const ok = await playAudioClip(clip, token, stateKey, slowMode);
    if (ok) return { supported: true };
  }

  notifyAudioState({ activeKey: null, loadingKey: null });
  const fallbackOk = tryBrowserTurkishSpeech(cleanText, rate);
  return { supported: fallbackOk };
}
