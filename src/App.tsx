import { useCallback, useEffect, useMemo, useState } from 'react';
import { Flame, Globe, Heart, Volume2, VolumeX, Zap } from 'lucide-react';
import { TOMER_CURRICULUM } from './data/tomerCurriculum';
import { TOMER_MOCK_EXAMS } from './data/tomerExams';
import { TOMER_VOCAB } from './data/tomerVocab';
import { ExamAttemptRecord, LessonUnit, UserProgressState, CefrLevel } from './types/tomer';
import { LEVEL_LABELS } from './utils/i18n';
import { loadProgress, saveProgress, touchDailyStreak } from './utils/storage';
import { PerspectivePath } from './components/PerspectivePath';
import { LessonRunner } from './components/LessonRunner';
import { GrammarLab } from './components/GrammarLab';
import { VocabularyDeck } from './components/VocabularyDeck';
import { TomerExamCenter } from './components/TomerExamCenter';
import { Onboarding, LearningGoal } from './components/Onboarding';

type ActiveTab = 'path' | 'grammar' | 'vocab' | 'exam';

export default function App() {
  const [progress, setProgress] = useState<UserProgressState>(() => loadProgress());
  const [onboardingCompleted, setOnboardingCompleted] = useState(() => {
    try { return window.localStorage.getItem('turkceyolu_onboarding_v1') === 'completed'; }
    catch { return false; }
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('path');
  const [activeLesson, setActiveLesson] = useState<LessonUnit | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<CefrLevel>(() => {
    const firstIncomplete = TOMER_CURRICULUM.find(
      (u) => !loadProgress().completedUnitIds.includes(u.id)
    );
    try {
      const savedLevel = window.localStorage.getItem('turkceyolu_level_v1');
      if (savedLevel === 'A1' || savedLevel === 'A2' || savedLevel === 'B1') return savedLevel;
    } catch { /* Use the first available level when storage is unavailable. */ }
    return firstIncomplete?.level ?? 'A1';
  });

  const lang = progress.uiLang ?? 'fa';
  const isFa = lang === 'fa';

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isFa ? 'rtl' : 'ltr';
  }, [lang, isFa]);

  const nextRecommendedUnit = useMemo(() => {
    if (!onboardingCompleted) {
    return <Onboarding onComplete={(goal, level) => {
      setSelectedLevel(level);
      try {
        window.localStorage.setItem('turkceyolu_onboarding_v1', 'completed');
        window.localStorage.setItem('turkceyolu_goal_v1', goal);
        window.localStorage.setItem('turkceyolu_level_v1', level);
      } catch { /* Continue without persistent storage if unavailable. */ }
      setOnboardingCompleted(true);
    }} />;
  }

  return (
      TOMER_CURRICULUM.find((u) => !progress.completedUnitIds.includes(u.id)) ??
      TOMER_CURRICULUM[0]
    );
  }, [progress.completedUnitIds]);

  const currentCefrEstimate = useMemo(() => {
    const completed = progress.completedUnitIds;
    if (completed.some((id) => id.startsWith('c1'))) return LEVEL_LABELS[lang].C1;
    if (completed.some((id) => id.startsWith('b2'))) return LEVEL_LABELS[lang].B2;
    if (completed.some((id) => id.startsWith('b1'))) return LEVEL_LABELS[lang].B1;
    if (completed.some((id) => id.startsWith('a2'))) return LEVEL_LABELS[lang].A2;
    return LEVEL_LABELS[lang].A1;
  }, [progress.completedUnitIds, lang]);

  const handleCompleteLesson = useCallback(
    (result: { unitId: string; accuracy: number; xpEarned: number }) => {
      setProgress((prev) => {
        const streaked = touchDailyStreak(prev);
        const alreadyCompleted = streaked.completedUnitIds.includes(result.unitId);
        const prevBest = streaked.unitBestAccuracy[result.unitId] ?? 0;

        return {
          ...streaked,
          xp: streaked.xp + result.xpEarned,
          completedUnitIds: alreadyCompleted
            ? streaked.completedUnitIds
            : [...streaked.completedUnitIds, result.unitId],
          unitBestAccuracy: {
            ...streaked.unitBestAccuracy,
            [result.unitId]: Math.max(prevBest, result.accuracy)
          }
        };
      });
    },
    []
  );

  const handleLoseHeart = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1)
    }));
  }, []);

  const handleRestoreHearts = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      hearts: 5
    }));
  }, []);

  const handleUpdateMastery = useCallback(
    (id: string, status: 'new' | 'learning' | 'mastered') => {
      setProgress((prev) => ({
        ...prev,
        xp: status === 'mastered' ? prev.xp + 5 : prev.xp,
        vocabMastery: {
          ...prev.vocabMastery,
          [id]: status
        }
      }));
    },
    []
  );

  const handleRecordExam = useCallback((attempt: ExamAttemptRecord) => {
    setProgress((prev) => {
      const streaked = touchDailyStreak(prev);
      return {
        ...streaked,
        xp: streaked.xp + (attempt.passed ? 80 : 25),
        examHistory: [attempt, ...streaked.examHistory]
      };
    });
  }, []);

  const navItems: { id: ActiveTab; label: string; mobileLabel: string }[] = isFa
    ? [
        { id: 'path', label: 'مسیر یادگیری', mobileLabel: 'مسیر' },
        { id: 'grammar', label: 'آزمایشگاه گرامر', mobileLabel: 'گرامر' },
        { id: 'vocab', label: 'واژگان و کارت‌ها', mobileLabel: 'واژگان' },
        { id: 'exam', label: 'آزمون تومر', mobileLabel: 'آزمون' }
      ]
    : [
        { id: 'path', label: 'Learning Path', mobileLabel: 'Path' },
        { id: 'grammar', label: 'Grammar Lab', mobileLabel: 'Grammar' },
        { id: 'vocab', label: 'Vocabulary', mobileLabel: 'Vocab' },
        { id: 'exam', label: 'TÖMER Exam', mobileLabel: 'Exam' }
      ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveLesson(null);
              setActiveTab('path');
            }}
            className="font-display text-xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFa ? 'ترکی‌راه' : 'TürkçeYolu'}
          </button>

          {/* Zone 2: 4 single-line text nav links */}
          <nav
            aria-label={isFa ? 'منوی اصلی' : 'Primary'}
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {navItems.map((link) => {
              const active = !activeLesson && activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => {
                    setActiveLesson(null);
                    setActiveTab(link.id);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#D92B3A] text-[#0F172A] font-semibold'
                      : 'border-transparent hover:text-[#0F172A] hover:border-slate-300'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveLesson(nextRecommendedUnit)}
              className="tactile-btn-crimson rounded-xl bg-[#D92B3A] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFa ? 'شروع درس' : 'Start Lesson'}
            </button>
          </div>
        </div>

        {/* Mobile Nav Row */}
        <nav
          aria-label={isFa ? 'منوی موبایل' : 'Mobile Navigation'}
          className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto"
        >
          {navItems.map((link) => {
            const active = !activeLesson && activeTab === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => {
                  setActiveLesson(null);
                  setActiveTab(link.id);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                  active ? 'bg-[#0F172A] text-white' : 'text-slate-600'
                }`}
              >
                {link.mobileLabel}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-7">
        {!activeLesson && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 text-xs font-medium text-slate-600">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                <Flame className="w-4 h-4 text-[#D97706]" />
                <span className="font-mono-tabular">{progress.streakDays}</span>{' '}
                {isFa ? 'روز پیاپی' : 'Day Streak'}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                <Zap className="w-4 h-4 text-[#0D9488]" />
                <span className="font-mono-tabular">{progress.xp}</span> XP
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                <Heart className="w-4 h-4 text-[#D92B3A] fill-current" />
                <span className="font-mono-tabular ltr-isolate">{progress.hearts}/5</span>{' '}
                {isFa ? 'جان' : 'Hearts'}
                {progress.hearts < 5 && (
                  <button
                    type="button"
                    onClick={handleRestoreHearts}
                    className="ms-1 text-[#0D9488] underline hover:text-[#0F766E] cursor-pointer"
                  >
                    {isFa ? 'شارژ مجدد' : 'Refill'}
                  </button>
                )}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>
                {isFa ? 'سطح فعلی: ' : 'Track: '}
                <strong className="text-[#0F172A]">{currentCefrEstimate}</strong>
              </span>
            </div>

            <div className="flex items-center gap-5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setProgress((prev) => ({
                    ...prev,
                    uiLang: prev.uiLang === 'fa' ? 'en' : 'fa'
                  }))
                }
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
              >
                <Globe className="w-4 h-4 text-[#0D9488]" />
                <span>{isFa ? 'English' : 'فارسی'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
                }
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
              >
                {progress.soundEnabled ? (
                  <>
                    <Volume2 className="w-4 h-4 text-[#0D9488]" />
                    <span>{isFa ? 'صدای راهنما روشن' : 'Sound Effects On'}</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-4 h-4 text-slate-400" />
                    <span>{isFa ? 'بی‌صدا' : 'Sound Muted'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {activeLesson ? (
          <LessonRunner
            unit={activeLesson}
            hearts={progress.hearts}
            soundEnabled={progress.soundEnabled}
            lang={lang}
            onExit={() => setActiveLesson(null)}
            onLoseHeart={handleLoseHeart}
            onCompleteLesson={handleCompleteLesson}
          />
        ) : activeTab === 'path' ? (
          <PerspectivePath
            units={TOMER_CURRICULUM}
            vocabItems={TOMER_VOCAB}
            exams={TOMER_MOCK_EXAMS}
            progress={progress}
            lang={lang}
            selectedLevel={selectedLevel}
            onSelectLevel={(lvl) => setSelectedLevel(lvl)}
            onStartUnit={(unit) => setActiveLesson(unit)}
            onUpdatePerspectiveAngle={(angle) =>
              setProgress((prev) => ({ ...prev, perspectiveAngle: angle }))
            }
            onOpenVocabForLevel={(lvl) => {
              setSelectedLevel(lvl);
              setActiveTab('vocab');
            }}
            onOpenExamCenter={(lvl) => {
              if (lvl) setSelectedLevel(lvl);
              setActiveTab('exam');
            }}
          />
        ) : activeTab === 'grammar' ? (
          <GrammarLab soundEnabled={progress.soundEnabled} lang={lang} />
        ) : activeTab === 'vocab' ? (
          <VocabularyDeck
            items={TOMER_VOCAB}
            masteryMap={progress.vocabMastery}
            soundEnabled={progress.soundEnabled}
            lang={lang}
            initialLevel={selectedLevel}
            onUpdateMastery={handleUpdateMastery}
          />
        ) : (
          <TomerExamCenter
            exams={TOMER_MOCK_EXAMS}
            examHistory={progress.examHistory}
            soundEnabled={progress.soundEnabled}
            lang={lang}
            preferredLevel={selectedLevel}
            onRecordAttempt={handleRecordExam}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      {!activeLesson && (
        <footer className="border-t border-slate-200 bg-white mt-12">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <span>
              {isFa
                ? 'ترکی‌راه (TürkçeYolu) · آمادگی آزمون تومر از سطح A1 تا C1'
                : 'TürkçeYolu · Turkish TÖMER A1–C1 Preparation'}
            </span>
            <span>
              {isFa
                ? 'پیشرفت شما به‌صورت خودکار در مرورگر ذخیره می‌شود'
                : 'Progress saved locally in your browser'}
            </span>
          </div>
        </footer>
      )}
    </div>
  );
}
