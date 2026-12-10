import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Play,
  RotateCcw,
  Turtle,
  Volume2,
  XCircle
} from 'lucide-react';
import { CefrLevel, ExamAttemptRecord, TomerMockExam } from '../types/tomer';
import { FA_EXAMS } from '../data/persianContent';
import { SKILL_LABELS, UiLang } from '../utils/i18n';
import { playCorrectSound, playIncorrectSound, playTileClickSound, speakTurkish } from '../utils/audio';
import { InteractiveTurkishSentence, useTurkishAudioStatus } from './TurkishSpeechControls';

interface TomerExamCenterProps {
  exams: TomerMockExam[];
  examHistory: ExamAttemptRecord[];
  soundEnabled: boolean;
  lang: UiLang;
  preferredLevel?: CefrLevel;
  onRecordAttempt: (attempt: ExamAttemptRecord) => void;
}

type ExamMode = 'lobby' | 'taking' | 'results';

export const TomerExamCenter: React.FC<TomerExamCenterProps> = ({
  exams,
  examHistory,
  soundEnabled,
  lang,
  preferredLevel,
  onRecordAttempt
}) => {
  const isFa = lang === 'fa';
  const [mode, setMode] = useState<ExamMode>('lobby');
  const [activeExam, setActiveExam] = useState<TomerMockExam | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [lastAttempt, setLastAttempt] = useState<ExamAttemptRecord | null>(null);

  const currentAudioText =
    mode === 'taking' && activeExam
      ? activeExam.questions[currentQuestionIdx]?.audioText ?? ''
      : '';
  const examAudioStatus = useTurkishAudioStatus(currentAudioText, 0.94);

  const startExam = (exam: TomerMockExam) => {
    playTileClickSound(soundEnabled);
    setActiveExam(exam);
    setAnswers({});
    setCurrentQuestionIdx(0);
    setSecondsLeft(exam.durationMinutes * 60);
    setLastAttempt(null);
    setMode('taking');
  };

  const finishExam = useCallback(() => {
    if (!activeExam) return;
    let totalCorrect = 0;
    const sectionScores: Record<string, { correct: number; total: number }> = {};

    activeExam.questions.forEach((q) => {
      if (!sectionScores[q.section]) {
        sectionScores[q.section] = { correct: 0, total: 0 };
      }
      sectionScores[q.section].total += 1;
      if (answers[q.id] === q.correctIndex) {
        totalCorrect += 1;
        sectionScores[q.section].correct += 1;
      }
    });

    const score = Math.round((totalCorrect / activeExam.questions.length) * 100);
    const passed = score >= activeExam.passingScore;
    if (passed) {
      playCorrectSound(soundEnabled);
    } else {
      playIncorrectSound(soundEnabled);
    }

    const record: ExamAttemptRecord = {
      examId: activeExam.id,
      level: activeExam.level,
      score,
      passed,
      dateIso: new Date().toISOString().slice(0, 10),
      sectionScores
    };

    setLastAttempt(record);
    onRecordAttempt(record);
    setMode('results');
  }, [activeExam, answers, onRecordAttempt, soundEnabled]);

  useEffect(() => {
    if (mode !== 'taking') return;
    if (secondsLeft <= 0) {
      finishExam();
      return;
    }
    const id = setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => clearInterval(id);
  }, [mode, secondsLeft, finishExam]);

  const bestScoreByExam = useMemo(() => {
    const map: Record<string, number> = {};
    examHistory.forEach((rec) => {
      if (map[rec.examId] === undefined || rec.score > map[rec.examId]) {
        map[rec.examId] = rec.score;
      }
    });
    return map;
  }, [examHistory]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  // --- TAKING EXAM VIEW ---
  if (mode === 'taking' && activeExam) {
    const q = activeExam.questions[currentQuestionIdx];
    const faExam = FA_EXAMS[activeExam.id];
    const faQ = faExam?.questions[q.id];
    const answeredCount = Object.keys(answers).length;
    const options = (isFa && faQ?.options) || q.options;

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              {activeExam.level} · {(isFa && faExam?.title) || activeExam.turkishTitle}
            </div>
            <div className="text-base font-bold text-[#0F172A]">
              {isFa
                ? `سوال ${currentQuestionIdx + 1} از ${activeExam.questions.length}`
                : `Question ${currentQuestionIdx + 1} of ${activeExam.questions.length}`}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 font-mono-tabular text-sm font-semibold text-[#D92B3A] ltr-isolate">
              <Clock className="w-4 h-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
            <button
              type="button"
              onClick={finishExam}
              className="tactile-btn-teal rounded-xl bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {isFa
                ? `ثبت آزمون (${answeredCount}/${activeExam.questions.length})`
                : `Submit Exam (${answeredCount}/${activeExam.questions.length})`}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeExam.questions.map((item, idx) => {
            const answered = answers[item.id] !== undefined;
            const current = idx === currentQuestionIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentQuestionIdx(idx)}
                className={`w-9 h-9 rounded-lg text-xs font-mono-tabular font-semibold border transition-colors cursor-pointer ${
                  current
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : answered
                      ? 'border-[#0D9488] bg-[#0D9488]/10 text-[#0D9488]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="text-xs font-semibold text-[#0D9488]">
            {isFa ? `بخش: ${SKILL_LABELS.fa[q.section]}` : `Section: ${q.section}`}
          </div>

          {q.passage && (
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
              <InteractiveTurkishSentence sentence={q.passage} isFa={isFa} size="md" />
            </div>
          )}

          {q.audioText && (
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs font-medium text-slate-600">
                {isFa
                  ? 'برای شنیدن فایل صوتی ترکی کلیک کنید'
                  : 'Click to play the TÖMER Turkish listening prompt'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void speakTurkish(q.audioText!, 0.94)}
                  className="tactile-btn-teal inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {examAudioStatus === 'loading' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                  <span>{isFa ? 'پخش کامل صوت' : 'Play Full Audio'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void speakTurkish(q.audioText!, 0.65)}
                  className="tactile-btn-surface inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] cursor-pointer"
                >
                  <Turtle className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>{isFa ? 'آهسته' : 'Slow'}</span>
                </button>
              </div>
            </div>
          )}

          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] leading-snug">
            {(isFa && faQ?.prompt) || q.prompt}
          </h2>

          <div className="space-y-2.5">
            {options.map((opt, idx) => {
              const selected = answers[q.id] === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    playTileClickSound(soundEnabled);
                    setAnswers((prev) => ({ ...prev, [q.id]: idx }));
                  }}
                  className={`tactile-btn-surface w-full text-start rounded-xl border p-4 flex items-center gap-3 cursor-pointer ${
                    selected
                      ? 'border-[#0F172A] bg-slate-50 ring-2 ring-[#0F172A]/15'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="w-6 h-6 rounded-md border border-slate-200 bg-slate-50 text-xs font-mono-tabular font-semibold text-slate-500 flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-sm font-medium text-[#0F172A]">{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <button
              type="button"
              disabled={currentQuestionIdx === 0}
              onClick={() => setCurrentQuestionIdx((i) => i - 1)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              {isFa ? 'سوال قبلی' : 'Previous'}
            </button>
            {currentQuestionIdx < activeExam.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentQuestionIdx((i) => i + 1)}
                className="tactile-btn-crimson rounded-xl bg-[#D92B3A] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                {isFa ? 'سوال بعدی' : 'Next Question'}
              </button>
            ) : (
              <button
                type="button"
                onClick={finishExam}
                className="tactile-btn-teal rounded-xl bg-[#0D9488] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                {isFa ? 'پایان و تصحیح آزمون' : 'Finish & Grade Exam'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- RESULTS VIEW ---
  if (mode === 'results' && activeExam && lastAttempt) {
    const faExam = FA_EXAMS[activeExam.id];
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-9 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold">
                {lastAttempt.passed ? (
                  <span className="inline-flex items-center gap-1.5 text-[#059669]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {isFa
                        ? `قبول · بالاتر از حد نصاب (${activeExam.passingScore}+)`
                        : `Başarılı · Passed TÖMER Benchmark (${activeExam.passingScore}+)`}
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[#DC2626]">
                    <XCircle className="w-4 h-4" />
                    <span>
                      {isFa
                        ? `نیاز به مرور بیشتر · حد نصاب قبولی: ${activeExam.passingScore}`
                        : `Tekrar Gerekli · Passing Score: ${activeExam.passingScore}`}
                    </span>
                  </span>
                )}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
                {(isFa && faExam?.title) || activeExam.title}
              </h2>
            </div>

            <div className="text-start sm:text-end">
              <div className="text-xs text-slate-500">
                {isFa ? 'نمره تومر' : 'TÖMER Score'}
              </div>
              <div
                className={`text-4xl font-bold font-mono-tabular ltr-isolate ${
                  lastAttempt.passed ? 'text-[#0D9488]' : 'text-[#D92B3A]'
                }`}
              >
                {lastAttempt.score} / 100
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(lastAttempt.sectionScores).map(([sec, stats]) => (
              <div key={sec} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="text-xs text-slate-500 font-medium">
                  {isFa ? SKILL_LABELS.fa[sec as keyof typeof SKILL_LABELS.fa] ?? sec : sec}
                </div>
                <div className="mt-1 text-lg font-bold font-mono-tabular text-[#0F172A] ltr-isolate">
                  {stats.correct} / {stats.total}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => startExam(activeExam)}
              className="tactile-btn-crimson inline-flex items-center gap-2 rounded-xl bg-[#D92B3A] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isFa ? 'تکرار آزمون' : 'Retake Exam'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('lobby')}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer"
            >
              {isFa ? 'بازگشت به مرکز آزمون' : 'Back to Exam Center'}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
          <div className="px-6 py-4 font-semibold text-sm text-[#0F172A]">
            {isFa ? 'پاسخ‌نامه تشریحی و تحلیل نکات' : 'Detailed Answer Key & Explanations'}
          </div>
          {activeExam.questions.map((q, idx) => {
            const faQ = faExam?.questions[q.id];
            const options = (isFa && faQ?.options) || q.options;
            const picked = answers[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div key={q.id} className="p-6 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-500">
                    {isFa ? `سوال ${idx + 1}` : `Q${idx + 1}`} ·{' '}
                    {isFa ? SKILL_LABELS.fa[q.section] : q.section}
                  </span>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#059669]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isFa ? 'صحیح' : 'Correct'}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#DC2626]">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{isFa ? 'نادرست' : 'Incorrect'}</span>
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  {(isFa && faQ?.prompt) || q.prompt}
                </p>
                <div className="text-xs text-slate-600 space-y-1">
                  <div>
                    {isFa ? 'پاسخ شما: ' : 'Your Answer: '}
                    <span className="font-semibold text-[#0F172A]">
                      {picked !== undefined ? options[picked] : isFa ? 'بدون پاسخ' : 'No answer'}
                    </span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    {isFa ? 'پاسخ درست: ' : 'Correct: '}
                    <span className="font-semibold text-[#0D9488]">
                      {options[q.correctIndex]}
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed pt-1">
                    {(isFa && faQ?.explanation) || q.explanation}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- LOBBY VIEW ---
  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <div className="text-xs font-medium text-slate-500">
          <span>{isFa ? 'شبیه‌ساز استاندارد CEFR' : 'CEFR Standardized Simulation'}</span>
          <span aria-hidden="true"> · </span>
          <span>
            {isFa
              ? 'درک مطلب، دستور زبان، واژگان و شنیداری'
              : 'Okuma, Dil Bilgisi, Kelime & Dinleme'}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
          {isFa ? 'مرکز آزمون‌های آزمایشی تومر' : 'TÖMER Mock Exam Center'}
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          {isFa
            ? 'آزمون‌های زمان‌دار از سطح A1 مقدماتی تا C1 عالی را با نمره‌دهی ۱۰۰ امتیازی و پاسخ‌نامه تشریحی فارسی تجربه کنید.'
            : 'Simulate timed Turkish proficiency exams from A1 Başlangıç to C1 İleri with 100-point scoring and full linguistic answer explanations.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {exams.map((exam) => {
          const best = bestScoreByExam[exam.id];
          const faExam = FA_EXAMS[exam.id];
          const isPreferred = preferredLevel === exam.level;
          return (
            <div
              key={exam.id}
              className={`rounded-2xl border bg-white p-6 flex flex-col justify-between gap-5 ${
                isPreferred ? 'border-[#0D9488] ring-2 ring-[#0D9488]/15' : 'border-slate-200'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span className={isPreferred ? 'text-[#0D9488] font-semibold' : ''}>
                    {isFa ? `سطح ${exam.level}` : `${exam.level} Benchmark`}
                    {isPreferred ? (isFa ? ' · سطح فعلی شما' : ' · Current Level') : ''}
                  </span>
                  <span className="font-mono-tabular">
                    {exam.durationMinutes} {isFa ? 'دقیقه' : 'min'} ·{' '}
                    {isFa ? `حد نصاب ${exam.passingScore}%` : `Pass ${exam.passingScore}%`}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  {(isFa && faExam?.title) || exam.turkishTitle}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {(isFa && faExam?.description) || exam.description}
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">
                    {isFa
                      ? `${exam.questions.length} سوال چهارمهارتی`
                      : `${exam.questions.length} Multi-Skill Questions`}
                  </span>
                  {best !== undefined ? (
                    <span className="font-mono-tabular font-semibold text-[#0D9488] ltr-isolate">
                      {isFa ? `بهترین: ${best}/100` : `Best: ${best}/100`}
                    </span>
                  ) : (
                    <span className="text-slate-400">
                      {isFa ? 'هنوز شرکت نکرده‌اید' : 'Not attempted'}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => startExam(exam)}
                  className="tactile-btn-crimson w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D92B3A] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>
                    {isFa ? `شروع آزمون سطح ${exam.level}` : `Start ${exam.level} Mock Exam`}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Attempts Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#0D9488]" />
            <h2 className="text-sm font-semibold text-[#0F172A]">
              {isFa ? 'سوابق آزمون‌های اخیر' : 'Recent Exam Attempts'}
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-mono-tabular">
            {examHistory.length} {isFa ? 'مورد' : 'total'}
          </span>
        </div>
        {examHistory.length === 0 ? (
          <div className="px-6 py-8 text-center text-xs text-slate-500">
            {isFa
              ? 'هنوز آزمونی ثبت نشده است. یکی از سطوح بالا را برای ارزیابی آمادگی تومر انتخاب کنید.'
              : 'No mock exams completed yet. Select a CEFR level above to test your TÖMER readiness.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="py-3 px-6 font-semibold">{isFa ? 'سطح' : 'Level'}</th>
                  <th className="py-3 px-6 font-semibold">{isFa ? 'تاریخ' : 'Date'}</th>
                  <th className="py-3 px-6 font-semibold">{isFa ? 'نمره' : 'Score'}</th>
                  <th className="py-3 px-6 font-semibold">{isFa ? 'نتیجه' : 'Verdict'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono-tabular">
                {examHistory.slice(0, 8).map((att, idx) => (
                  <tr key={`${att.examId}-${idx}`}>
                    <td className="py-3 px-6 font-semibold text-[#0F172A]">{att.level}</td>
                    <td className="py-3 px-6 text-slate-600 ltr-isolate">{att.dateIso}</td>
                    <td className="py-3 px-6 font-semibold text-[#0F172A] ltr-isolate">
                      {att.score} / 100
                    </td>
                    <td className="py-3 px-6 font-sans">
                      {att.passed ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#059669]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isFa ? 'قبول · Başarılı' : 'Başarılı · Passed'}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#DC2626]">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{isFa ? 'نیاز به تمرین' : 'Needs Practice'}</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
