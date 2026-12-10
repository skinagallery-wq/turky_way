import React, { useEffect, useState } from 'react';
import { Loader2, Turtle, Volume2 } from 'lucide-react';
import { speakTurkish, subscribeAudioState } from '../utils/audio';

export function useTurkishAudioStatus(text: string, rate = 0.94) {
  const clean = text
    .replace(/___+/g, '...')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
  const key = `${rate < 0.8 ? 'slow' : 'normal'}:${clean}`;
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing'>('idle');

  useEffect(() => {
    return subscribeAudioState((s) => {
      if (s.loadingKey === key) setStatus('loading');
      else if (s.activeKey === key) setStatus('playing');
      else setStatus('idle');
    });
  }, [key]);

  return status;
}

interface InteractiveTurkishSentenceProps {
  sentence: string;
  isFa: boolean;
  onWordClick?: (word: string) => void;
  showSlowButton?: boolean;
  hideFullAudio?: boolean;
  size?: 'md' | 'lg';
}

export const InteractiveTurkishSentence: React.FC<InteractiveTurkishSentenceProps> = ({
  sentence,
  isFa,
  onWordClick,
  showSlowButton = true,
  hideFullAudio = false,
  size = 'lg'
}) => {
  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);
  const [audioHint, setAudioHint] = useState<string | null>(null);
  const normalStatus = useTurkishAudioStatus(sentence, 0.94);
  const slowStatus = useTurkishAudioStatus(sentence, 0.65);

  const tokens = sentence.split(/(\s+)/);

  const triggerSpeak = async (text: string, rate: number) => {
    const res = await speakTurkish(text, rate);
    if (!res.supported && res.quotaExceeded) {
      setAudioHint(
        isFa
          ? 'پخش صوتی موقتاً در دسترس نیست؛ لطفاً اتصال اینترنت را بررسی کنید.'
          : 'Audio playback is temporarily unavailable.'
      );
    } else if (res.supported) {
      setAudioHint(null);
    }
  };

  const handleWordTap = (rawToken: string, idx: number) => {
    const cleanWord = rawToken.replace(
      /^[.,!?;:«»"'“”‘’()[\]{}]+|[.,!?;:«»"'“”‘’()[\]{}]+$/g,
      ''
    );
    if (!cleanWord || cleanWord.includes('_')) return;
    setActiveWordIdx(idx);
    void triggerSpeak(cleanWord, 0.92);
    onWordClick?.(cleanWord);
    setTimeout(() => {
      setActiveWordIdx((curr) => (curr === idx ? null : curr));
    }, 650);
  };

  return (
    <div className="space-y-3">
      <div
        dir="ltr"
        className={`text-left leading-relaxed font-semibold text-[#0F172A] ${
          size === 'lg' ? 'text-lg sm:text-xl' : 'text-[15px]'
        }`}
      >
        {tokens.map((tok, idx) => {
          if (/^\s+$/.test(tok)) return <span key={idx}>{tok}</span>;
          if (tok.includes('___')) {
            return (
              <span
                key={idx}
                className="inline-block mx-0.5 px-2.5 py-0.5 rounded-md border border-dashed border-[#D92B3A]/50 bg-[#D92B3A]/5 text-[#D92B3A] font-mono-tabular text-sm"
              >
                ___
              </span>
            );
          }
          const isActive = activeWordIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleWordTap(tok, idx)}
              title={isFa ? 'برای شنیدن تلفظ این واژه کلیک کنید' : 'Tap to hear this word'}
              className={`inline rounded-md px-1 py-0.5 transition-colors border-b border-dotted cursor-pointer ${
                isActive
                  ? 'bg-[#0D9488]/15 text-[#0D9488] border-[#0D9488]'
                  : 'border-slate-300 hover:bg-slate-200/70 hover:text-[#0D9488]'
              }`}
            >
              {tok}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {!hideFullAudio ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void triggerSpeak(sentence, 0.94)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#0D9488] hover:text-[#0D9488] transition-colors cursor-pointer"
            >
              {normalStatus === 'loading' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0D9488]" />
              ) : (
                <Volume2
                  className={`w-3.5 h-3.5 ${
                    normalStatus === 'playing' ? 'text-[#D92B3A]' : 'text-[#0D9488]'
                  }`}
                />
              )}
              <span>
                {normalStatus === 'loading'
                  ? isFa
                    ? 'در حال آماده‌سازی...'
                    : 'Loading...'
                  : isFa
                    ? 'صدای کامل جمله'
                    : 'Full Audio'}
              </span>
            </button>

            {showSlowButton && (
              <button
                type="button"
                onClick={() => void triggerSpeak(sentence, 0.65)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F172A] transition-colors cursor-pointer"
              >
                {slowStatus === 'loading' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D97706]" />
                ) : (
                  <Turtle className="w-3.5 h-3.5 text-[#D97706]" />
                )}
                <span>{isFa ? 'آهسته' : 'Slow'}</span>
              </button>
            )}
          </div>
        ) : (
          <span className="text-[11px] font-medium text-[#0D9488]">
            {isFa
              ? 'روی هر کلمه بزنید تا تلفظش را بشنوید؛ صدای کامل جمله پس از بررسی پخش می‌شود.'
              : 'Tap any word to hear it; full sentence audio unlocks after checking.'}
          </span>
        )}

        {!hideFullAudio && (
          <span className="text-[11px] text-slate-400">
            {isFa ? 'روی هر کلمه بزنید تا تلفظش پخش شود' : 'Tap any word to hear it'}
          </span>
        )}
      </div>

      {audioHint && <p className="text-[11px] text-amber-700 font-medium">{audioHint}</p>}
    </div>
  );
};
