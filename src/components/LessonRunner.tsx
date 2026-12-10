import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Heart,
  Loader2,
  RotateCcw,
  Turtle,
  Volume2,
  X,
  XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Exercise,
  LessonUnit,
  SuffixBuilderExercise,
  WordBankExercise
} from '../types/tomer';
import { FA_EXERCISES, FA_UNITS } from '../data/persianContent';
import { SKILL_LABELS, UiLang } from '../utils/i18n';
import {
  playCorrectSound,
  playIncorrectSound,
  playTileClickSound,
  playVictorySound,
  prefetchTurkishAudio,
  speakTurkish,
  stopTurkishAudio
} from '../utils/audio';
import {
  InteractiveTurkishSentence,
  useTurkishAudioStatus
} from './TurkishSpeechControls';

interface LessonRunnerProps {
  unit: LessonUnit;
  hearts: number;
  soundEnabled: boolean;
  lang: UiLang;
  onExit: () => void;
  onLoseHeart: () => void;
  onCompleteLesson: (result: {
    unitId: string;
    accuracy: number;
    xpEarned: number;
  }) => void;
}

function getCleanSpokenVariant(label: string): string {
  return label.replace(/\s*\/\s*/g, ', ').trim();
}

export const LessonRunner: React.FC<LessonRunnerProps> = ({
  unit,
  hearts,
  soundEnabled,
  lang,
  onExit,
  onLoseHeart,
  onCompleteLesson
}) => {
  const isFa = lang === 'fa';
  const [queue, setQueue] = useState<Exercise[]>(unit.exercises);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [firstPassTotal] = useState(unit.exercises.length);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptsCount, setAttemptsCount] = useState(0);

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [wordBankSelected, setWordBankSelected] = useState<number[]>([]);
  const [suffixSelections, setSuffixSelections] = useState<Record<number, string>>({});

  const [feedback, setFeedback] = useState<{
    status: 'correct' | 'incorrect';
    correctDisplay: string;
    explanation: string;
  } | null>(null);

  const [isCompleted, setIsCompleted] = useState(false);
  const [practiceMode, setPracticeMode] = useState(hearts <= 0);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const currentExercise = queue[currentIndex];
  const faEx = currentExercise ? FA_EXERCISES[currentExercise.id] : undefined;
  const faUnit = FA_UNITS[unit.id];

  const progressPercent = isCompleted
    ? 100
    : Math.round((currentIndex / queue.length) * 100);

  const resetInputs = useCallback(() => {
    setSelectedOptionId(null);
    setWordBankSelected([]);
    setSuffixSelections({});
    setFeedback(null);
    setSpeechNotice(null);
  }, []);

  const handleSpeak = useCallback(
    async (text: string, rate = 0.94) => {
      const res = await speakTurkish(text, rate);
      if (!res.supported) {
        setSpeechNotice(
          res.quotaExceeded
            ? isFa
              ? 'سهمیه روزانه رایگان صوت هوشمند (۱۰ درخواست) تکمیل شده است؛ برای استفاده نامحدود می‌توانید کلید دارای پرداخت را در Settings > Secrets انتخاب کنید.'
              : 'Daily free-tier Gemini TTS quota (10 requests/day) reached. Select a billing-enabled API key in Settings > Secrets for higher quota.'
            : isFa
              ? 'پخش صوتی در این لحظه در دسترس نیست؛ راهنمای فونتیک در زیر نمایش داده شده است.'
              : 'Voice playback unavailable right now; phonetic guide shown below.'
        );
      } else {
        setSpeechNotice(null);
      }
    },
    [isFa]
  );

  // Stop stray audio on exit/unmount
  useEffect(() => {
    return () => {
      stopTurkishAudio();
    };
  }, []);

  // Pre-warm audio cache for current + next exercise so taps play instantly
  useEffect(() => {
    if (isCompleted || !currentExercise) return;
    const toPrefetch: Array<string | undefined> = [];

    const collect = (ex: Exercise) => {
      if (ex.type === 'listening') {
        toPrefetch.push(ex.spokenText);
      } else if (ex.type === 'multiple-choice') {
        toPrefetch.push(ex.turkishAudioText);
        if (ex.turkishSentence && !ex.turkishSentence.includes('___')) {
          toPrefetch.push(ex.turkishSentence);
        }
        const exFa = FA_EXERCISES[ex.id];
        ex.options.forEach((opt) => {
          if (!exFa?.optionLabels?.[opt.id] && !/[\u0600-\u06FF]/.test(opt.label)) {
            toPrefetch.push(getCleanSpokenVariant(opt.label));
          }
        });
      } else if (ex.type === 'word-bank') {
        toPrefetch.push(ex.targetSentence);
        ex.tiles.forEach((tile) => toPrefetch.push(tile));
      } else if (ex.type === 'suffix-builder') {
        toPrefetch.push(ex.stem, ex.targetResult);
      } else if (ex.type === 'reading-passage') {
        toPrefetch.push(ex.passageText, ex.passageQuestion);
      }
    };

    collect(currentExercise);
    if (queue[currentIndex + 1]) {
      const next = queue[currentIndex + 1];
      if (next.type === 'listening') toPrefetch.push(next.spokenText);
      if (next.type === 'multiple-choice') toPrefetch.push(next.turkishAudioText);
      if (next.type === 'word-bank') toPrefetch.push(next.targetSentence);
    }

    prefetchTurkishAudio(toPrefetch);
  }, [currentIndex, isCompleted, currentExercise, queue]);

  // Auto-play listening prompts when entering a listening exercise
  useEffect(() => {
    if (!isCompleted && currentExercise?.type === 'listening') {
      const timer = setTimeout(() => {
        void handleSpeak(currentExercise.spokenText, 0.92);
      }, 240);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, isCompleted, currentExercise, handleSpeak]);

  const isTurkishOption = useCallback(
    (ex: Exercise, optId: string, optLabel: string): boolean => {
      if (ex.type === 'listening') {
        // In alphabet/listening discrimination (e.g. a1-u0-e1, a1-u0-e3), options have no Persian translation
        const exFa = FA_EXERCISES[ex.id];
        return !exFa?.optionLabels?.[optId] && !/[\u0600-\u06FF]/.test(optLabel);
      }
      if (ex.type !== 'multiple-choice') return false;
      const exFa = FA_EXERCISES[ex.id];
      if (exFa?.optionLabels?.[optId]) return false;
      if (/[\u0600-\u06FF]/.test(optLabel)) return false;
      // Guard against long English meta explanations when UI is in English
      if (
        !isFa &&
        (optLabel.includes('vowel') ||
          optLabel.includes('English') ||
          optLabel.includes('pronounced'))
      ) {
        return false;
      }
      return true;
    },
    [isFa]
  );

  const canCheck = useMemo(() => {
    if (!currentExercise || feedback) return false;
    switch (currentExercise.type) {
      case 'multiple-choice':
      case 'listening':
      case 'reading-passage':
        return selectedOptionId !== null;
      case 'word-bank':
        return wordBankSelected.length > 0;
      case 'suffix-builder':
        return currentExercise.slots.every((_, idx) => Boolean(suffixSelections[idx]));
    }
  }, [currentExercise, feedback, selectedOptionId, wordBankSelected, suffixSelections]);

  const handleCheck = useCallback(() => {
    if (!currentExercise || feedback) return;
    let isCorrect = false;
    let correctDisplay = '';

    if (
      currentExercise.type === 'multiple-choice' ||
      currentExercise.type === 'listening' ||
      currentExercise.type === 'reading-passage'
    ) {
      isCorrect = selectedOptionId === currentExercise.correctOptionId;
      const matchedOpt = currentExercise.options.find(
        (o) => o.id === currentExercise.correctOptionId
      );
      correctDisplay =
        (isFa && faEx?.optionLabels?.[currentExercise.correctOptionId]) ||
        matchedOpt?.label ||
        '';
    } else if (currentExercise.type === 'word-bank') {
      const assembled = wordBankSelected.map((idx) => currentExercise.tiles[idx]).join(' ');
      isCorrect = assembled === currentExercise.correctOrder.join(' ');
      correctDisplay = currentExercise.correctOrder.join(' ');
    } else if (currentExercise.type === 'suffix-builder') {
      isCorrect = currentExercise.slots.every(
        (slot, idx) => suffixSelections[idx] === slot.correctOption
      );
      correctDisplay = currentExercise.targetResult;
    }

    setAttemptsCount((c) => c + 1);
    const localizedExplanation = (isFa && faEx?.explanation) || currentExercise.explanation;

    if (isCorrect) {
      playCorrectSound(soundEnabled);
      setCorrectCount((c) => c + 1);
      setFeedback({
        status: 'correct',
        correctDisplay,
        explanation: localizedExplanation
      });
    } else {
      playIncorrectSound(soundEnabled);
      if (!practiceMode) {
        onLoseHeart();
      }
      setQueue((prev) => [...prev, currentExercise]);
      setFeedback({
        status: 'incorrect',
        correctDisplay,
        explanation: localizedExplanation
      });
    }
  }, [
    currentExercise,
    feedback,
    selectedOptionId,
    wordBankSelected,
    suffixSelections,
    soundEnabled,
    practiceMode,
    onLoseHeart,
    isFa,
    faEx
  ]);

  const handleContinue = useCallback(() => {
    if (!feedback) return;
    stopTurkishAudio();
    if (currentIndex + 1 >= queue.length) {
      playVictorySound(soundEnabled);
      setIsCompleted(true);
      const accuracy =
        attemptsCount > 0 ? Math.min(100, Math.round((correctCount / attemptsCount) * 100)) : 100;
      const xpEarned = Math.round(unit.xpReward * (accuracy >= 85 ? 1.15 : 1));
      onCompleteLesson({
        unitId: unit.id,
        accuracy,
        xpEarned
      });
    } else {
      setCurrentIndex((i) => i + 1);
      resetInputs();
    }
  }, [
    feedback,
    currentIndex,
    queue.length,
    soundEnabled,
    attemptsCount,
    correctCount,
    unit.xpReward,
    unit.id,
    onCompleteLesson,
    resetInputs
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isCompleted) return;
      if (e.key === 'Enter') {
        if (feedback) {
          e.preventDefault();
          handleContinue();
        } else if (canCheck) {
          e.preventDefault();
          handleCheck();
        }
        return;
      }

      if (
        !feedback &&
        (currentExercise?.type === 'multiple-choice' ||
          currentExercise?.type === 'listening' ||
          currentExercise?.type === 'reading-passage')
      ) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentExercise.options.length) {
          const opt = currentExercise.options[idx];
          playTileClickSound(soundEnabled);
          setSelectedOptionId(opt.id);
          if (
            currentExercise.type === 'multiple-choice' &&
            isTurkishOption(currentExercise, opt.id, opt.label)
          ) {
            void handleSpeak(getCleanSpokenVariant(opt.label), 0.94);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isCompleted,
    feedback,
    canCheck,
    currentExercise,
    handleCheck,
    handleContinue,
    soundEnabled,
    isTurkishOption,
    handleSpeak
  ]);

  const feedbackSentenceToSpeak = useMemo(() => {
    if (!currentExercise) return '';
    if (currentExercise.type === 'multiple-choice') {
      return currentExercise.turkishAudioText ?? currentExercise.turkishSentence ?? '';
    }
    if (currentExercise.type === 'word-bank') {
      return currentExercise.targetSentence;
    }
    if (currentExercise.type === 'suffix-builder') {
      return currentExercise.targetResult;
    }
    if (currentExercise.type === 'listening') {
      return currentExercise.spokenText;
    }
    return '';
  }, [currentExercise]);

  const feedbackNormalStatus = useTurkishAudioStatus(feedbackSentenceToSpeak, 0.94);
  const feedbackSlowStatus = useTurkishAudioStatus(feedbackSentenceToSpeak, 0.65);

  if (isCompleted) {
    const finalAccuracy =
      attemptsCount > 0 ? Math.min(100, Math.round((correctCount / attemptsCount) * 100)) : 100;
    const xpEarned = Math.round(unit.xpReward * (finalAccuracy >= 85 ? 1.15 : 1));

    return (
      <div className="max-w-2xl mx-auto py-8 px-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center space-y-6"
        >
          <div className="w-24 h-24 mx-auto rounded-2xl border border-slate-200 bg-[#F8FAFC] overflow-hidden">
            <img
              src="/src/assets/images/mascot_van_cat_1796897455764.jpg"
              alt="Maviş celebrating lesson completion"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#0D9488]">
              {isFa
                ? `${unit.level} · درس ${unit.unitNumber} با موفقیت تمام شد`
                : `${unit.level} · Unit ${unit.unitNumber} Complete`}
            </div>
            <h2 className="text-3xl font-bold text-[#0F172A]">
              {isFa
                ? `آفرین! ${faUnit?.title ?? unit.turkishTitle}`
                : `Tebrikler! ${unit.turkishTitle}`}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {isFa
                ? `شما ${firstPassTotal} تمرین استاندارد تومر را در ایستگاه ${faUnit?.landmark ?? unit.landmark} با موفقیت به پایان رساندید.`
                : `You mastered ${firstPassTotal} TÖMER exercises in ${unit.landmark}. Your progress has been saved.`}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="text-xs text-slate-500 font-medium">
                {isFa ? 'امتیاز کسب‌شده' : 'XP Earned'}
              </div>
              <div className="mt-1 text-2xl font-bold font-mono-tabular text-[#D92B3A] ltr-isolate">
                +{xpEarned}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="text-xs text-slate-500 font-medium">
                {isFa ? 'دقت پاسخ‌گویی' : 'Accuracy'}
              </div>
              <div className="mt-1 text-2xl font-bold font-mono-tabular text-[#0D9488] ltr-isolate">
                {finalAccuracy}%
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="text-xs text-slate-500 font-medium">
                {isFa ? 'مهارت اصلی' : 'Skill Focus'}
              </div>
              <div className="mt-1 text-xs sm:text-sm font-semibold text-[#0F172A] truncate pt-1.5">
                {SKILL_LABELS[lang][unit.skills[0]]}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="tactile-btn-teal inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-7 py-3.5 text-sm font-semibold text-white cursor-pointer"
          >
            <Award className="w-4 h-4" />
            <span>{isFa ? 'بازگشت به مسیر سه‌بعدی' : 'Return to Perspective Path'}</span>
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-40 pt-2">
      {/* Lesson Top Progress Bar */}
      <div className="flex items-center gap-4 pb-6">
        <button
          type="button"
          onClick={() => {
            stopTurkishAudio();
            onExit();
          }}
          aria-label={isFa ? 'خروج از درس' : 'Exit lesson'}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#0F172A] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex-1 h-3.5 rounded-full bg-slate-200 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-[#0D9488]"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 text-sm font-semibold font-mono-tabular text-[#D92B3A]">
            <Heart className={`w-4 h-4 ${hearts > 0 ? 'fill-current' : 'text-slate-300'}`} />
            <span>{practiceMode ? (isFa ? 'تمرین' : 'Practice') : hearts}</span>
          </div>
          <span className="text-xs font-mono-tabular text-slate-500 ltr-isolate">
            {currentIndex + 1}/{queue.length}
          </span>
        </div>
      </div>

      {hearts <= 0 && !practiceMode && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-center justify-between gap-4">
          <p className="text-xs font-medium text-amber-900">
            {isFa
              ? 'هر ۵ قلب این دور مصرف شد. می‌توانید بدون جریمه در حالت تمرینی ادامه دهید!'
              : 'You used all 5 hearts for this round. Continue in Practice Mode with zero penalty!'}
          </p>
          <button
            type="button"
            onClick={() => setPracticeMode(true)}
            className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            {isFa ? 'ادامه تمرین' : 'Continue Practice'}
          </button>
        </div>
      )}

      {/* Exercise Stage Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentExercise.id}-${currentIndex}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
              <span>
                {unit.level} · {SKILL_LABELS[lang][currentExercise.skill]} ·{' '}
                {(isFa && faEx?.grammarRuleTag) || currentExercise.grammarRuleTag}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] leading-snug">
              {(isFa && faEx?.prompt) || currentExercise.prompt}
            </h2>
          </div>

          {speechNotice && (
            <p className="text-xs text-amber-700 font-medium">{speechNotice}</p>
          )}

          {/* Type 1: Multiple Choice */}
          {currentExercise.type === 'multiple-choice' && (
            <div className="space-y-5">
              {currentExercise.turkishSentence && (
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5">
                  <InteractiveTurkishSentence
                    sentence={
                      feedback && currentExercise.turkishAudioText
                        ? currentExercise.turkishAudioText
                        : currentExercise.turkishSentence
                    }
                    isFa={isFa}
                    hideFullAudio={
                      !feedback && currentExercise.turkishSentence.includes('___')
                    }
                  />
                  {(faEx?.englishGloss || currentExercise.englishGloss) && (
                    <p className="text-xs text-slate-500 border-t border-slate-200/70 pt-2">
                      {(isFa && faEx?.englishGloss) || currentExercise.englishGloss}
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentExercise.options.map((opt, idx) => {
                  const isSelected = selectedOptionId === opt.id;
                  const label = (isFa && faEx?.optionLabels?.[opt.id]) || opt.label;
                  const sublabel = (isFa && faEx?.optionSublabels?.[opt.id]) || opt.sublabel;
                  const turkishOpt = isTurkishOption(currentExercise, opt.id, label);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => {
                        playTileClickSound(soundEnabled);
                        setSelectedOptionId(opt.id);
                        if (turkishOpt) {
                          void handleSpeak(getCleanSpokenVariant(opt.label), 0.94);
                        }
                      }}
                      className={`tactile-btn-surface text-start rounded-xl border p-4 flex items-start justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'border-[#0F172A] bg-slate-50 ring-2 ring-[#0F172A]/15'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-md border border-slate-200 bg-slate-50 text-xs font-mono-tabular font-semibold text-slate-500 flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div>
                          <div
                            dir={turkishOpt ? 'ltr' : undefined}
                            className="text-base font-semibold text-[#0F172A]"
                          >
                            {label}
                          </div>
                          {sublabel && (
                            <div className="text-xs text-slate-500 mt-0.5">{sublabel}</div>
                          )}
                        </div>
                      </div>
                      {turkishOpt && (
                        <Volume2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-1 opacity-75" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Type 2: Listening */}
          {currentExercise.type === 'listening' && (
            <ListeningStage
              exercise={currentExercise}
              faEx={faEx}
              isFa={isFa}
              selectedOptionId={selectedOptionId}
              feedback={feedback}
              isTurkishOption={isTurkishOption}
              onSpeak={handleSpeak}
              onSelectOption={(id) => {
                playTileClickSound(soundEnabled);
                setSelectedOptionId(id);
              }}
            />
          )}

          {/* Type 3: Word Bank */}
          {currentExercise.type === 'word-bank' && (
            <WordBankStage
              exercise={currentExercise}
              localizedSource={(isFa && faEx?.sourceSentence) || currentExercise.sourceSentence}
              isFa={isFa}
              selectedIndices={wordBankSelected}
              disabled={Boolean(feedback)}
              onToggleTile={(idx, isAdding) => {
                if (isAdding) {
                  void handleSpeak(currentExercise.tiles[idx], 0.94);
                } else {
                  playTileClickSound(soundEnabled);
                }
                setWordBankSelected((prev) =>
                  prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                );
              }}
              onSpeakAssembled={(sentence) => void handleSpeak(sentence, 0.94)}
              onSpeakSlow={(sentence) => void handleSpeak(sentence, 0.65)}
              onClear={() => setWordBankSelected([])}
            />
          )}

          {/* Type 4: Interactive Suffix Builder */}
          {currentExercise.type === 'suffix-builder' && (
            <SuffixBuilderStage
              exercise={currentExercise}
              isFa={isFa}
              faEx={faEx}
              selections={suffixSelections}
              disabled={Boolean(feedback)}
              onSelectSlot={(slotIdx, val) => {
                playTileClickSound(soundEnabled);
                setSuffixSelections((prev) => ({ ...prev, [slotIdx]: val }));
              }}
              onSpeakPreview={(word, rate = 0.94) => void handleSpeak(word, rate)}
            />
          )}

          {/* Type 5: Reading Passage */}
          {currentExercise.type === 'reading-passage' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-3">
                <div className="text-xs font-semibold text-[#0D9488]">
                  {isFa
                    ? `متن درک مطلب · ${faEx?.passageTitle ?? currentExercise.passageTitle}`
                    : `Okuma Metni · ${currentExercise.passageTitle}`}
                </div>
                <InteractiveTurkishSentence
                  sentence={currentExercise.passageText}
                  isFa={isFa}
                  size="md"
                />
              </div>

              <div className="space-y-3">
                <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3">
                  <InteractiveTurkishSentence
                    sentence={currentExercise.passageQuestion}
                    isFa={isFa}
                    size="md"
                    showSlowButton={false}
                  />
                </div>
                <div className="space-y-2.5">
                  {currentExercise.options.map((opt, idx) => {
                    const isSelected = selectedOptionId === opt.id;
                    const label = (isFa && faEx?.optionLabels?.[opt.id]) || opt.label;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => {
                          playTileClickSound(soundEnabled);
                          setSelectedOptionId(opt.id);
                        }}
                        className={`tactile-btn-surface w-full text-start rounded-xl border p-3.5 flex items-center gap-3 cursor-pointer ${
                          isSelected
                            ? 'border-[#0F172A] bg-slate-50 ring-2 ring-[#0F172A]/15'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <span className="w-6 h-6 rounded-md border border-slate-200 bg-slate-50 text-xs font-mono-tabular font-semibold text-slate-500 flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-sm font-medium text-[#0F172A]">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Fixed Bottom Check / Feedback Action Bar */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t transition-colors ${
          feedback?.status === 'correct'
            ? 'bg-emerald-50 border-emerald-200'
            : feedback?.status === 'incorrect'
              ? 'bg-rose-50 border-rose-200'
              : 'bg-white border-slate-200'
        }`}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {feedback ? (
            <div className="flex items-start gap-3">
              {feedback.status === 'correct' ? (
                <CheckCircle2 className="w-6 h-6 text-[#059669] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-[#DC2626] shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div
                  className={`text-sm font-bold ${
                    feedback.status === 'correct' ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                >
                  {feedback.status === 'correct'
                    ? isFa
                      ? 'آفرین · پاسخ صحیح است'
                      : 'Doğru · Correct'
                    : isFa
                      ? `نادرست · پاسخ درست: ${feedback.correctDisplay}`
                      : `Yanlış · Answer: ${feedback.correctDisplay}`}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed max-w-xl">
                  {feedback.explanation}
                </p>
                {feedbackSentenceToSpeak && (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleSpeak(feedbackSentenceToSpeak, 0.94)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] underline hover:text-[#0D9488] cursor-pointer"
                    >
                      {feedbackNormalStatus === 'loading' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0D9488]" />
                      ) : (
                        <Volume2
                          className={`w-3.5 h-3.5 ${
                            feedbackNormalStatus === 'playing' ? 'text-[#D92B3A]' : ''
                          }`}
                        />
                      )}
                      <span>
                        {isFa ? 'شنیدن تلفظ جمله کامل' : 'Hear Full Pronunciation'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSpeak(feedbackSentenceToSpeak, 0.65)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#0F172A] cursor-pointer"
                    >
                      {feedbackSlowStatus === 'loading' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D97706]" />
                      ) : (
                        <Turtle className="w-3.5 h-3.5 text-[#D97706]" />
                      )}
                      <span>{isFa ? 'آهسته' : 'Slow'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-500 font-medium">
              {isFa ? (
                <>
                  نکته: از کلیدهای <span className="font-mono-tabular">۱–۴</span> و{' '}
                  <span className="font-mono-tabular">Enter</span> برای سرعت بیشتر استفاده کنید.
                </>
              ) : (
                <>
                  Tip: Use keys <span className="font-mono-tabular">1–4</span> and{' '}
                  <span className="font-mono-tabular">Enter</span> to move fast.
                </>
              )}
            </div>
          )}

          {feedback ? (
            <button
              type="button"
              onClick={handleContinue}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer ${
                feedback.status === 'correct'
                  ? 'tactile-btn-teal bg-[#059669]'
                  : 'tactile-btn-crimson bg-[#DC2626]'
              }`}
            >
              <span>{isFa ? 'ادامه' : 'Continue'}</span>
              <ArrowRight className={`w-4 h-4 ${isFa ? 'rotate-180' : ''}`} />
            </button>
          ) : (
            <button
              type="button"
              disabled={!canCheck}
              onClick={handleCheck}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
                canCheck
                  ? 'tactile-btn-crimson bg-[#D92B3A] text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>{isFa ? 'بررسی پاسخ' : 'Check Answer'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* --- Sub-components --- */

const ListeningStage: React.FC<{
  exercise: Extract<Exercise, { type: 'listening' }>;
  faEx?: { optionLabels?: Record<string, string> };
  isFa: boolean;
  selectedOptionId: string | null;
  feedback: { status: 'correct' | 'incorrect' } | null;
  isTurkishOption: (ex: Exercise, optId: string, optLabel: string) => boolean;
  onSpeak: (text: string, rate?: number) => void;
  onSelectOption: (id: string) => void;
}> = ({
  exercise,
  faEx,
  isFa,
  selectedOptionId,
  feedback,
  isTurkishOption,
  onSpeak,
  onSelectOption
}) => {
  const normalStatus = useTurkishAudioStatus(exercise.spokenText, 0.94);
  const slowStatus = useTurkishAudioStatus(exercise.spokenText, 0.65);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onSpeak(exercise.spokenText, 0.94)}
            className="tactile-btn-teal inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-3 text-sm font-semibold text-white cursor-pointer"
          >
            {normalStatus === 'loading' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span>
              {normalStatus === 'loading'
                ? isFa
                  ? 'در حال پخش...'
                  : 'Loading...'
                : isFa
                  ? 'پخش کامل ترکی'
                  : 'Play Full Turkish'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSpeak(exercise.spokenText, 0.65)}
            className="tactile-btn-surface inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-semibold text-[#0F172A] cursor-pointer"
          >
            {slowStatus === 'loading' ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#D97706]" />
            ) : (
              <Turtle className="w-4 h-4 text-[#D97706]" />
            )}
            <span>{isFa ? 'آهسته ۰.۶۵x' : 'Slow 0.65x'}</span>
          </button>
        </div>
        <div className="text-end">
          <div className="text-[11px] font-medium text-slate-500">
            {isFa ? 'راهنمای تلفظ (IPA)' : 'IPA Phonetics'}
          </div>
          <div className="font-mono-tabular text-xs text-[#0F172A] ltr-isolate">
            {exercise.ipaGuide}
          </div>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
          <div className="text-xs font-semibold text-[#0D9488]">
            {isFa ? 'متن کامل جمله شنیده‌شده (روی کلمات بزنید):' : 'Transcript (tap any word):'}
          </div>
          <InteractiveTurkishSentence sentence={exercise.spokenText} isFa={isFa} size="md" />
        </div>
      )}

      <div className="space-y-2.5">
        {exercise.options.map((opt, idx) => {
          const isSelected = selectedOptionId === opt.id;
          const label = (isFa && faEx?.optionLabels?.[opt.id]) || opt.label;
          const turkishOpt = isTurkishOption(exercise, opt.id, label);
          return (
            <div key={opt.id} className="flex items-center gap-2">
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => onSelectOption(opt.id)}
                className={`tactile-btn-surface flex-1 text-start rounded-xl border p-4 flex items-center gap-3 cursor-pointer ${
                  isSelected
                    ? 'border-[#0F172A] bg-slate-50 ring-2 ring-[#0F172A]/15'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <span className="w-6 h-6 rounded-md border border-slate-200 bg-slate-50 text-xs font-mono-tabular font-semibold text-slate-500 flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span
                  dir={turkishOpt ? 'ltr' : undefined}
                  className="text-sm font-medium text-[#0F172A]"
                >
                  {label}
                </span>
              </button>
              {feedback && turkishOpt && (
                <button
                  type="button"
                  onClick={() => onSpeak(opt.label, 0.94)}
                  title={isFa ? `شنیدن تلفظ: ${opt.label}` : `Hear ${opt.label}`}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#0D9488] text-[#0D9488] cursor-pointer shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const WordBankStage: React.FC<{
  exercise: WordBankExercise;
  localizedSource: string;
  isFa: boolean;
  selectedIndices: number[];
  disabled: boolean;
  onToggleTile: (idx: number, isAdding: boolean) => void;
  onSpeakAssembled: (sentence: string) => void;
  onSpeakSlow: (sentence: string) => void;
  onClear: () => void;
}> = ({
  exercise,
  localizedSource,
  isFa,
  selectedIndices,
  disabled,
  onToggleTile,
  onSpeakAssembled,
  onSpeakSlow,
  onClear
}) => {
  const assembledText = selectedIndices.map((idx) => exercise.tiles[idx]).join(' ');
  const normalStatus = useTurkishAudioStatus(assembledText, 0.94);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-600">
        {isFa ? 'معنی جمله: ' : 'Meaning: '}
        <span className="font-semibold text-[#0F172A]">{localizedSource}</span>
      </div>

      {/* Assembly Tray stays LTR because Turkish is written Left-to-Right */}
      <div className="space-y-2.5">
        <div
          dir="ltr"
          className="min-h-[78px] rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-3 flex flex-wrap items-center gap-2.5"
        >
          {selectedIndices.length === 0 ? (
            <span className="text-xs text-slate-400 px-1" dir={isFa ? 'rtl' : 'ltr'}>
              {isFa
                ? 'کلمات ترکی زیر را به ترتیب لمس کنید تا جمله ساخته شود (هر کلمه با تلفظ)...'
                : 'Tap Turkish word tiles below to assemble the sentence (each word pronounces)...'}
            </span>
          ) : (
            selectedIndices.map((tileIdx) => (
              <button
                key={`selected-${tileIdx}`}
                type="button"
                disabled={disabled}
                onClick={() => onToggleTile(tileIdx, false)}
                className="tactile-btn-surface rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-[#0F172A] cursor-pointer"
              >
                {exercise.tiles[tileIdx]}
              </button>
            ))
          )}
        </div>

        {selectedIndices.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSpeakAssembled(assembledText)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#0D9488] hover:text-[#0D9488] transition-colors cursor-pointer"
              >
                {normalStatus === 'loading' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0D9488]" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#0D9488]" />
                )}
                <span>{isFa ? 'صدای کامل چیدمان فعلی' : 'Hear Current Sentence'}</span>
              </button>
              <button
                type="button"
                onClick={() => onSpeakSlow(assembledText)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F172A] transition-colors cursor-pointer"
              >
                <Turtle className="w-3.5 h-3.5 text-[#D97706]" />
                <span>{isFa ? 'آهسته' : 'Slow'}</span>
              </button>
            </div>
            {!disabled && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#0F172A] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isFa ? 'پاک کردن' : 'Clear'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div dir="ltr" className="flex flex-wrap items-center gap-2.5 pt-1">
        {exercise.tiles.map((word, idx) => {
          const used = selectedIndices.includes(idx);
          return (
            <button
              key={`bank-${idx}`}
              type="button"
              disabled={disabled || used}
              onClick={() => onToggleTile(idx, true)}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold border transition-all ${
                used
                  ? 'border-slate-200 bg-slate-100 text-transparent select-none cursor-default'
                  : 'tactile-btn-surface border-slate-200 bg-white text-[#0F172A] cursor-pointer'
              }`}
            >
              {word}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const SuffixBuilderStage: React.FC<{
  exercise: SuffixBuilderExercise;
  isFa: boolean;
  faEx?: {
    stemMeaning?: string;
    targetMeaning?: string;
    slotLabels?: string[];
  };
  selections: Record<number, string>;
  disabled: boolean;
  onSelectSlot: (slotIdx: number, val: string) => void;
  onSpeakPreview: (word: string, rate?: number) => void;
}> = ({ exercise, isFa, faEx, selections, disabled, onSelectSlot, onSpeakPreview }) => {
  const assembled =
    exercise.stem +
    exercise.slots
      .map((_, idx) => (selections[idx] ? selections[idx].replace(/^-/, '') : '___'))
      .join('');

  const allPicked = exercise.slots.every((_, idx) => Boolean(selections[idx]));
  const previewStatus = useTurkishAudioStatus(assembled, 0.94);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-1.5">
            <span>
              {isFa ? 'ریشه: ' : 'Root: '}
              <button
                type="button"
                onClick={() => onSpeakPreview(exercise.stem, 0.92)}
                title={isFa ? 'شنیدن تلفظ ریشه' : 'Hear root stem'}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 bg-white border border-slate-200 font-bold text-[#0F172A] hover:border-[#0D9488] cursor-pointer ltr-isolate"
              >
                <span>{exercise.stem}</span>
                <Volume2 className="w-3 h-3 text-[#0D9488]" />
              </button>{' '}
              ({(isFa && faEx?.stemMeaning) || exercise.stemMeaning})
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isFa ? 'هدف: ' : 'Target: '}
              {(isFa && faEx?.targetMeaning) || exercise.targetMeaning}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={
                exercise.harmonyType === 'front'
                  ? 'text-[#0D9488] font-semibold'
                  : 'text-[#D97706] font-semibold'
              }
            >
              {exercise.harmonyType === 'front'
                ? isFa
                  ? 'واکه پیشین (e/i/ö/ü)'
                  : 'Front Vowel (e/i/ö/ü)'
                : isFa
                  ? 'واکه پسین (a/ı/o/u)'
                  : 'Back Vowel (a/ı/o/u)'}
            </span>
          </div>
          <div
            dir="ltr"
            className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-[#0F172A] text-left"
          >
            {assembled}
          </div>
        </div>

        {allPicked && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSpeakPreview(assembled, 0.94)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#0D9488] cursor-pointer"
            >
              {previewStatus === 'loading' ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#0D9488]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#0D9488]" />
              )}
              <span>{isFa ? 'شنیدن واژه' : 'Hear Word'}</span>
            </button>
            <button
              type="button"
              onClick={() => onSpeakPreview(assembled, 0.65)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:text-[#0F172A] cursor-pointer"
            >
              <Turtle className="w-3.5 h-3.5 text-[#D97706]" />
              <span>{isFa ? 'آهسته' : 'Slow'}</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {exercise.slots.map((slot, slotIdx) => (
          <div
            key={slot.slotLabel}
            className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
          >
            <div className="text-xs font-semibold text-slate-500">
              {isFa
                ? `جایگاه ${slotIdx + 1}: ${faEx?.slotLabels?.[slotIdx] ?? slot.slotLabel}`
                : `Slot ${slotIdx + 1}: ${slot.slotLabel}`}
            </div>
            <div dir="ltr" className="flex flex-wrap gap-2">
              {slot.options.map((opt) => {
                const active = selections[slotIdx] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelectSlot(slotIdx, opt)}
                    className={`tactile-btn-surface rounded-lg border px-3 py-2 text-sm font-mono-tabular font-semibold cursor-pointer ${
                      active
                        ? 'border-[#0D9488] bg-[#0D9488] text-white'
                        : 'border-slate-200 bg-slate-50 text-[#0F172A] hover:bg-white'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
