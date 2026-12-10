import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCw,
  Turtle,
  Volume2
} from 'lucide-react';
import { CefrLevel, VocabItem } from '../types/tomer';
import { FA_VOCAB } from '../data/persianContent';
import { UiLang } from '../utils/i18n';
import { playTileClickSound, speakTurkish } from '../utils/audio';
import { useTurkishAudioStatus } from './TurkishSpeechControls';

interface VocabularyDeckProps {
  items: VocabItem[];
  masteryMap: Record<string, 'new' | 'learning' | 'mastered'>;
  soundEnabled: boolean;
  lang: UiLang;
  initialLevel?: CefrLevel;
  onUpdateMastery: (id: string, status: 'new' | 'learning' | 'mastered') => void;
}

const LEVELS: Array<'ALL' | CefrLevel> = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'];

export const VocabularyDeck: React.FC<VocabularyDeckProps> = ({
  items,
  masteryMap,
  soundEnabled,
  lang,
  initialLevel,
  onUpdateMastery
}) => {
  const isFa = lang === 'fa';
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>(initialLevel ?? 'ALL');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const filteredItems = useMemo(() => {
    if (levelFilter === 'ALL') return items;
    return items.filter((item) => item.level === levelFilter);
  }, [items, levelFilter]);

  const safeIndex = filteredItems.length > 0 ? Math.min(cardIndex, filteredItems.length - 1) : 0;
  const currentCard = filteredItems[safeIndex];
  const faCard = currentCard ? FA_VOCAB[currentCard.id] : undefined;
  const wordNormalStatus = useTurkishAudioStatus(currentCard?.turkish ?? '', 0.94);
  const wordSlowStatus = useTurkishAudioStatus(currentCard?.turkish ?? '', 0.65);
  const exampleStatus = useTurkishAudioStatus(currentCard?.exampleTr ?? '', 0.94);

  const masteredCount = items.filter((i) => masteryMap[i.id] === 'mastered').length;

  const goCard = (nextIdx: number) => {
    playTileClickSound(soundEnabled);
    setFlipped(false);
    setCardIndex(nextIdx);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            <span>{isFa ? 'واژگان کلیدی تومر' : 'TÖMER Core Lexicon'}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono-tabular text-[#0D9488] font-semibold ltr-isolate">
              {masteredCount}/{items.length} {isFa ? 'تسلط‌یافته' : 'Mastered'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {isFa ? 'فلش‌کارت‌های سه‌بعدی و واژگان' : 'Perspective Flashcards & Vocabulary'}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            {isFa
              ? 'روی کارت سه‌بعدی کلیک کنید تا بچرخد و معنی فارسی، مثال کاربردی و نکته آزمونی تومر را ببینید.'
              : 'Click the 3D flashcard to flip between Turkish pronunciation, IPA guide, and TÖMER usage notes.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setLevelFilter(lvl);
                setCardIndex(0);
                setFlipped(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                levelFilter === lvl
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              {lvl === 'ALL' ? (isFa ? 'همه سطوح' : 'All Levels') : lvl}
            </button>
          ))}
        </div>
      </div>

      {currentCard && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Interactive 3D Perspective Flashcard */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flip-card-scene">
              <div
                onClick={() => {
                  playTileClickSound(soundEnabled);
                  setFlipped((f) => !f);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                aria-label={`Flashcard for ${currentCard.turkish}. Click to flip.`}
                className={`flip-card-inner relative w-full min-h-[320px] cursor-pointer ${
                  flipped ? 'is-flipped' : ''
                }`}
              >
                {/* Front Face */}
                <div className="flip-card-face absolute inset-0 rounded-2xl border border-slate-200 bg-white p-7 sm:p-9 flex flex-col justify-between shadow-sm">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>
                      {currentCard.level} ·{' '}
                      {isFa ? faCard?.partOfSpeech ?? currentCard.partOfSpeech : currentCard.partOfSpeech}{' '}
                      ·{' '}
                      {isFa ? faCard?.vowelHarmony ?? currentCard.vowelHarmony : currentCard.vowelHarmony}
                    </span>
                    <span className="font-mono-tabular ltr-isolate">
                      {safeIndex + 1} / {filteredItems.length}
                    </span>
                  </div>

                  <div className="text-center space-y-3 py-4">
                    <h2 dir="ltr" className="text-3xl sm:text-4xl font-bold text-[#0F172A]">
                      {currentCard.turkish}
                    </h2>
                    <p dir="ltr" className="font-mono-tabular text-sm text-slate-500">
                      {currentCard.ipa}
                    </p>
                    <div className="flex items-center justify-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void speakTurkish(currentCard.turkish, 0.94);
                        }}
                        className="tactile-btn-teal inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        {wordNormalStatus === 'loading' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        <span>{isFa ? 'تلفظ' : 'Speak'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void speakTurkish(currentCard.turkish, 0.65);
                        }}
                        className="tactile-btn-surface inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] cursor-pointer"
                      >
                        {wordSlowStatus === 'loading' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D97706]" />
                        ) : (
                          <Turtle className="w-3.5 h-3.5 text-[#D97706]" />
                        )}
                        <span>{isFa ? 'آهسته' : 'Slow'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>
                      {isFa
                        ? 'برای دیدن معنی، مثال و نکته تومر کلیک کنید'
                        : 'Click card to reveal meaning & TÖMER example'}
                    </span>
                  </div>
                </div>

                {/* Back Face */}
                <div className="flip-card-face-back absolute inset-0 rounded-2xl border border-slate-200 bg-[#0F172A] text-white p-7 sm:p-9 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="ltr-isolate">{currentCard.turkish}</span>
                    <span>{isFa ? `ترجمه ${currentCard.level}` : `${currentCard.level} Translation`}</span>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-2xl sm:text-3xl font-bold text-white">
                      {isFa ? faCard?.persian ?? currentCard.english : currentCard.english}
                    </h3>
                    <div className="rounded-xl border border-slate-700 bg-slate-800/70 p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p dir="ltr" className="text-sm font-semibold text-[#5EEAD4] text-left">
                          {currentCard.exampleTr}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void speakTurkish(currentCard.exampleTr, 0.94);
                          }}
                          className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white shrink-0 cursor-pointer"
                          aria-label="Speak example sentence"
                        >
                          {exampleStatus === 'loading' ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Volume2
                              className={`w-3.5 h-3.5 ${
                                exampleStatus === 'playing' ? 'text-[#5EEAD4]' : ''
                              }`}
                            />
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-slate-300">
                        {isFa ? faCard?.exampleFa ?? currentCard.exampleEn : currentCard.exampleEn}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isFa ? 'نکته آزمون: ' : 'Exam Note: '}
                    {isFa ? faCard?.tomerNote ?? currentCard.tomerNote : currentCard.tomerNote}
                  </p>
                </div>
              </div>
            </div>

            {/* Card Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => goCard(safeIndex - 1)}
                  className="tactile-btn-surface inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className={`w-4 h-4 ${isFa ? 'rotate-180' : ''}`} />
                  <span>{isFa ? 'قبلی' : 'Previous'}</span>
                </button>
                <button
                  type="button"
                  disabled={safeIndex >= filteredItems.length - 1}
                  onClick={() => goCard(safeIndex + 1)}
                  className="tactile-btn-surface inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] disabled:opacity-40 cursor-pointer"
                >
                  <span>{isFa ? 'بعدی' : 'Next'}</span>
                  <ChevronRight className={`w-4 h-4 ${isFa ? 'rotate-180' : ''}`} />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateMastery(currentCard.id, 'learning');
                    if (safeIndex < filteredItems.length - 1) goCard(safeIndex + 1);
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {isFa ? 'نیاز به مرور' : 'Needs Review'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateMastery(currentCard.id, 'mastered');
                    if (safeIndex < filteredItems.length - 1) goCard(safeIndex + 1);
                  }}
                  className="tactile-btn-teal inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isFa ? 'بلدم (+۵ XP)' : 'Mark Mastered'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Vocabulary Index List */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <span className="text-sm font-semibold text-[#0F172A]">
                {isFa ? 'فهرست کارت‌ها' : 'Deck Index'}
              </span>
              <span className="text-xs text-slate-500 font-mono-tabular">
                {filteredItems.length} {isFa ? 'واژه' : 'cards'}
              </span>
            </div>
            <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
              {filteredItems.map((item, idx) => {
                const status = masteryMap[item.id] ?? 'new';
                const active = idx === safeIndex;
                const meaning = isFa ? FA_VOCAB[item.id]?.persian ?? item.english : item.english;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goCard(idx)}
                    className={`w-full px-5 py-3 text-start flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      active ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0F172A] truncate ltr-isolate">
                        {item.turkish}
                      </div>
                      <div className="text-xs text-slate-500 truncate">{meaning}</div>
                    </div>
                    <div className="text-xs font-medium shrink-0">
                      <span
                        className={
                          status === 'mastered'
                            ? 'text-[#0D9488] font-semibold'
                            : status === 'learning'
                              ? 'text-[#D97706]'
                              : 'text-slate-400'
                        }
                      >
                        {item.level} ·{' '}
                        {status === 'mastered'
                          ? isFa
                            ? 'مسلط'
                            : 'Mastered'
                          : status === 'learning'
                            ? isFa
                              ? 'مرور'
                              : 'Review'
                            : isFa
                              ? 'جدید'
                              : 'New'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
