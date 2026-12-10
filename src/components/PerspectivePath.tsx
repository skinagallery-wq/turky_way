import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Compass,
  Eye,
  GraduationCap,
  Layers,
  LayoutGrid,
  Loader2,
  MapPin,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Volume2
} from 'lucide-react';
import {
  CefrLevel,
  LessonUnit,
  TomerMockExam,
  UserProgressState,
  VocabItem
} from '../types/tomer';
import { FA_CHAPTERS, FA_UNITS } from '../data/persianContent';
import { LEVEL_LABELS, SKILL_LABELS, UiLang } from '../utils/i18n';
import { speakTurkish } from '../utils/audio';
import { useTurkishAudioStatus } from './TurkishSpeechControls';

interface PerspectivePathProps {
  units: LessonUnit[];
  vocabItems: VocabItem[];
  exams: TomerMockExam[];
  progress: UserProgressState;
  lang: UiLang;
  selectedLevel: CefrLevel;
  onSelectLevel: (level: CefrLevel) => void;
  onStartUnit: (unit: LessonUnit) => void;
  onUpdatePerspectiveAngle: (angle: number) => void;
  onOpenVocabForLevel: (level: CefrLevel) => void;
  onOpenExamCenter: (level?: CefrLevel) => void;
}

const CHAPTER_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
const PATH_OFFSETS = [0, -72, 68, -60, 74];

const LEVEL_SHORT_NAMES: Record<UiLang, Record<CefrLevel, { name: string; passTarget: number }>> = {
  fa: {
    A1: { name: 'مقدماتی از صفر', passTarget: 60 },
    A2: { name: 'پایه و روزمره', passTarget: 60 },
    B1: { name: 'متوسط و مستقل', passTarget: 65 },
    B2: { name: 'پیشرفته دانشگاهی', passTarget: 70 },
    C1: { name: 'عالی و آکادمیک', passTarget: 75 }
  },
  en: {
    A1: { name: 'Beginner (From Zero)', passTarget: 60 },
    A2: { name: 'Elementary Daily', passTarget: 60 },
    B1: { name: 'Intermediate', passTarget: 65 },
    B2: { name: 'Upper-Intermediate', passTarget: 70 },
    C1: { name: 'Academic Mastery', passTarget: 75 }
  }
};

const EN_CHAPTERS: Record<CefrLevel, { title: string; goal: string }> = {
  A1: {
    title: 'Chapter 1 · A1 Başlangıç',
    goal: 'Greetings & introductions, 29-letter phonetic alphabet, vowel harmony, cafe & present tense'
  },
  A2: {
    title: 'Chapter 2 · A2 Temel',
    goal: 'Witnessed vs. reported past tense, future plans, comparatives & telling time'
  },
  B1: {
    title: 'Chapter 3 · B1 Orta',
    goal: 'Relative clauses, conditionals, passive voice & workplace communication'
  },
  B2: {
    title: 'Chapter 4 · B2 İleri',
    goal: 'Causatives, complex adverbials & Turkish editorial/news comprehension'
  },
  C1: {
    title: 'Chapter 5 · C1 Üst',
    goal: 'Academic nominalization, idiomatic register & university exemption prep'
  }
};

export const PerspectivePath: React.FC<PerspectivePathProps> = ({
  units,
  vocabItems,
  exams,
  progress,
  lang,
  selectedLevel,
  onSelectLevel,
  onStartUnit,
  onUpdatePerspectiveAngle,
  onOpenVocabForLevel,
  onOpenExamCenter
}) => {
  const isFa = lang === 'fa';
  const [showAllLevels, setShowAllLevels] = useState(false);
  const [viewMode, setViewMode] = useState<'perspective' | 'cards' | 'flat'>('perspective');
  const [selectedUnitId, setSelectedUnitId] = useState<string>(() => {
    const levelUnit = units.find(
      (u) => u.level === selectedLevel && !progress.completedUnitIds.includes(u.id)
    );
    return levelUnit?.id ?? units.find((u) => u.level === selectedLevel)?.id ?? units[0].id;
  });

  const handleChooseLevel = (lvl: CefrLevel) => {
    onSelectLevel(lvl);
    setShowAllLevels(false);
    const nextInLevel =
      units.find((u) => u.level === lvl && !progress.completedUnitIds.includes(u.id)) ??
      units.find((u) => u.level === lvl);
    if (nextInLevel) {
      setSelectedUnitId(nextInLevel.id);
    }
  };

  const visibleUnits = useMemo(() => {
    if (showAllLevels) return units;
    return units.filter((u) => u.level === selectedLevel);
  }, [units, showAllLevels, selectedLevel]);

  const chapterGroups = useMemo(() => {
    return CHAPTER_ORDER.map((lvl) => ({
      level: lvl,
      units: visibleUnits.filter((u) => u.level === lvl)
    })).filter((g) => g.units.length > 0);
  }, [visibleUnits]);

  const selectedUnit = useMemo(() => {
    return (
      visibleUnits.find((u) => u.id === selectedUnitId) ??
      units.find((u) => u.id === selectedUnitId) ??
      visibleUnits[0] ??
      units[0]
    );
  }, [visibleUnits, units, selectedUnitId]);

  const effectiveTilt = viewMode === 'flat' ? 0 : progress.perspectiveAngle;

  const nextActiveUnitId = useMemo(() => {
    const inLevel = units.find(
      (u) => u.level === selectedLevel && !progress.completedUnitIds.includes(u.id)
    );
    if (inLevel) return inLevel.id;
    const firstIncomplete = units.find((u) => !progress.completedUnitIds.includes(u.id));
    return firstIncomplete?.id ?? visibleUnits[0]?.id ?? units[0].id;
  }, [units, selectedLevel, progress.completedUnitIds, visibleUnits]);

  const nextLevelUnit = useMemo(() => {
    return (
      units.find((u) => u.level === selectedLevel && !progress.completedUnitIds.includes(u.id)) ??
      units.find((u) => u.level === selectedLevel) ??
      units[0]
    );
  }, [units, selectedLevel, progress.completedUnitIds]);

  // Compute per-level accuracy, unit completion, vocab mastery & best exam stats
  const levelStatsMap = useMemo(() => {
    const map = {} as Record<
      CefrLevel,
      {
        totalUnits: number;
        completedUnits: number;
        avgAccuracy: number | null;
        vocabTotal: number;
        vocabMastered: number;
        bestExamScore: number | null;
        passTarget: number;
      }
    >;

    for (const lvl of CHAPTER_ORDER) {
      const lvlUnits = units.filter((u) => u.level === lvl);
      const completed = lvlUnits.filter((u) => progress.completedUnitIds.includes(u.id));
      const accValues = lvlUnits
        .map((u) => progress.unitBestAccuracy[u.id])
        .filter((v): v is number => typeof v === 'number');
      const avgAccuracy =
        accValues.length > 0
          ? Math.round(accValues.reduce((sum, a) => sum + a, 0) / accValues.length)
          : null;

      const lvlVocab = vocabItems.filter((v) => v.level === lvl);
      const vocabMastered = lvlVocab.filter(
        (v) => progress.vocabMastery[v.id] === 'mastered'
      ).length;

      const examId = exams.find((e) => e.level === lvl)?.id;
      const lvlExamScores = progress.examHistory
        .filter((h) => h.level === lvl || h.examId === examId)
        .map((h) => h.score);
      const bestExamScore = lvlExamScores.length > 0 ? Math.max(...lvlExamScores) : null;

      map[lvl] = {
        totalUnits: lvlUnits.length,
        completedUnits: completed.length,
        avgAccuracy,
        vocabTotal: lvlVocab.length,
        vocabMastered,
        bestExamScore,
        passTarget: LEVEL_SHORT_NAMES[lang][lvl].passTarget
      };
    }

    return map;
  }, [units, vocabItems, exams, progress, lang]);

  const activeLevelStats = levelStatsMap[selectedLevel];
  const activeLevelMeta = LEVEL_SHORT_NAMES[lang][selectedLevel];
  const activeChapterInfo = isFa ? FA_CHAPTERS[selectedLevel] : EN_CHAPTERS[selectedLevel];

  const completedCount = progress.completedUnitIds.length;
  const totalUnits = units.length;
  const masteryPercent = Math.round((completedCount / totalUnits) * 100);

  const selectedFa = FA_UNITS[selectedUnit.id];
  const nextUnitLandmark = isFa
    ? FA_UNITS[nextLevelUnit.id]?.landmark ?? nextLevelUnit.landmark
    : nextLevelUnit.landmark;

  const titleAudioStatus = useTurkishAudioStatus(selectedUnit.turkishTitle, 0.94);

  return (
    <div className="space-y-6">
      {/* Compact Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>{isFa ? 'مسیر استاندارد آزمون تومر' : 'TÖMER CEFR Curriculum'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-[#0D9488] font-semibold ltr-isolate">
                  {completedCount}/{totalUnits} ({masteryPercent}%)
                </span>
              </div>
              <h1
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] leading-[1.3]"
                style={{ textWrap: 'balance' }}
              >
                {isFa
                  ? 'سطح خود را انتخاب کنید و قدم‌به‌قدم ترکی بیاموزید'
                  : 'Pick Your Level & Master Turkish Step by Step'}
              </h1>
              <p className="text-slate-600 text-sm leading-relaxed max-w-xl">
                {isFa
                  ? 'ابتدا یکی از ۵ سطح زیر را بزنید تا فقط دروس، واژگان، دقت پاسخ‌گویی و آزمون همان سطح برای شما مرتب شود.'
                  : 'Choose any of the 5 CEFR levels below to configure its lessons, accuracy targets, vocabulary deck, and TÖMER mock exam.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartUnit(nextLevelUnit)}
                className="tactile-btn-crimson inline-flex items-center gap-2 rounded-xl bg-[#D92B3A] px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {isFa
                    ? `شروع درس ${nextLevelUnit.unitNumber} (${selectedLevel}): ${
                        FA_UNITS[nextLevelUnit.id]?.title ?? nextLevelUnit.title
                      }`
                    : `Start ${selectedLevel} Unit ${nextLevelUnit.unitNumber}`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenExamCenter(selectedLevel)}
                className="tactile-btn-surface inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#0D9488]" />
                <span>
                  {isFa ? `آزمون سطح ${selectedLevel}` : `${selectedLevel} Mock Exam`}
                </span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[190px] lg:min-h-[230px] bg-slate-100">
            <img
              src="/src/assets/images/hero_istanbul_horizon_1796897453068.jpg"
              alt={isFa ? 'افق استانبول و برج گالاتا' : 'Istanbul skyline with Galata Tower'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/20 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 text-white">
              <div>
                <p className="text-[11px] font-medium text-white/80">
                  {isFa ? `ایستگاه فعلی (${selectedLevel})` : `Active Station (${selectedLevel})`}
                </p>
                <p className="text-base font-semibold tracking-tight">{nextUnitLandmark}</p>
              </div>
              <div className="text-end font-mono-tabular">
                <p className="text-[11px] text-white/80">{isFa ? 'امتیاز' : 'XP'}</p>
                <p className="text-base font-semibold ltr-isolate">{progress.xp} XP</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Step 1: Clear 5-Level Selector & Accuracy Strip */}
      <section aria-label={isFa ? 'انتخاب سطح و دقت هر سطح' : 'Level Selector'} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#0F172A]">
            {isFa ? '۱. انتخاب سطح تومر و مشاهده دقت پیشرفت' : '1. Choose TÖMER Level & Track Accuracy'}
          </h2>
          <button
            type="button"
            onClick={() => setShowAllLevels((prev) => !prev)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              showAllLevels
                ? 'border-[#0F172A] bg-[#0F172A] text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            {showAllLevels
              ? isFa
                ? `نمایش فقط سطح ${selectedLevel}`
                : `Show Only ${selectedLevel}`
              : isFa
                ? 'نمایش یکجای همه ۱۵ درس'
                : 'Show All 15 Lessons'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {CHAPTER_ORDER.map((lvl) => {
            const active = !showAllLevels && selectedLevel === lvl;
            const stats = levelStatsMap[lvl];
            const pct = Math.round((stats.completedUnits / stats.totalUnits) * 100);
            const allDone = stats.completedUnits === stats.totalUnits;

            return (
              <button
                key={lvl}
                type="button"
                onClick={() => handleChooseLevel(lvl)}
                className={`text-start rounded-2xl border p-4 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  active
                    ? 'border-[#D92B3A] bg-white ring-2 ring-[#D92B3A]/15 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono-tabular text-xs font-bold ${
                        active
                          ? 'bg-[#D92B3A] text-white'
                          : allDone
                            ? 'bg-[#0D9488] text-white'
                            : 'bg-slate-100 text-[#0F172A]'
                      }`}
                    >
                      {lvl}
                    </span>
                    <span className="text-[11px] font-mono-tabular font-semibold text-slate-500 ltr-isolate">
                      {stats.completedUnits}/{stats.totalUnits}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-[#0F172A] pt-1">
                    {LEVEL_SHORT_NAMES[lang][lvl].name}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        allDone ? 'bg-[#0D9488]' : 'bg-[#D92B3A]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 flex items-center justify-between">
                    <span>
                      {stats.avgAccuracy !== null
                        ? isFa
                          ? `دقت ${stats.avgAccuracy}%`
                          : `Acc ${stats.avgAccuracy}%`
                        : isFa
                          ? `نصاب ${stats.passTarget}%`
                          : `Goal ${stats.passTarget}%`}
                    </span>
                    {allDone && <Check className="w-3.5 h-3.5 text-[#0D9488]" />}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Level Configured Study & Accuracy Panel */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0D9488]">
                <span>{activeChapterInfo.title}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLevelMeta.name}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600">{activeChapterInfo.goal}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onStartUnit(nextLevelUnit)}
                className="tactile-btn-crimson inline-flex items-center gap-1.5 rounded-xl bg-[#D92B3A] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>
                  {isFa ? `درس بعدی ${selectedLevel}` : `Next ${selectedLevel} Lesson`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenVocabForLevel(selectedLevel)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#0D9488] hover:text-[#0D9488] transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>
                  {isFa ? `واژگان ${selectedLevel}` : `${selectedLevel} Vocab`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenExamCenter(selectedLevel)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#0D9488] hover:text-[#0D9488] transition-colors cursor-pointer"
              >
                <GraduationCap className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>
                  {isFa ? `آزمون ${selectedLevel}` : `${selectedLevel} Exam`}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500">
                {isFa ? 'دروس این سطح' : 'Lessons Done'}
              </div>
              <div className="text-base font-bold font-mono-tabular text-[#0F172A] ltr-isolate mt-0.5">
                {activeLevelStats.completedUnits} / {activeLevelStats.totalUnits}
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                <Target className="w-3 h-3 text-[#0D9488]" />
                <span>{isFa ? 'دقت پاسخ‌گویی سطح' : 'Level Accuracy'}</span>
              </div>
              <div className="text-base font-bold font-mono-tabular text-[#0D9488] ltr-isolate mt-0.5">
                {activeLevelStats.avgAccuracy !== null
                  ? `${activeLevelStats.avgAccuracy}%`
                  : isFa
                    ? `هدف ${activeLevelStats.passTarget}%+`
                    : `Goal ${activeLevelStats.passTarget}%+`}
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500">
                {isFa ? 'واژگان مسلط‌شده' : 'Vocab Mastered'}
              </div>
              <div className="text-base font-bold font-mono-tabular text-[#0F172A] ltr-isolate mt-0.5">
                {activeLevelStats.vocabMastered} / {activeLevelStats.vocabTotal}
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500">
                {isFa ? 'بهترین نمره آزمون' : 'Best Mock Exam'}
              </div>
              <div className="text-base font-bold font-mono-tabular text-[#D92B3A] ltr-isolate mt-0.5">
                {activeLevelStats.bestExamScore !== null
                  ? `${activeLevelStats.bestExamScore} / 100`
                  : isFa
                    ? 'شروع نشده'
                    : 'Not taken'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* View Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5">
        <div className="text-xs font-semibold text-[#0F172A]">
          {showAllLevels
            ? isFa
              ? '۲. همه ۱۵ درس از سطح A1 تا C1'
              : '2. All 15 Lessons (A1–C1)'
            : isFa
              ? `۲. درس‌های سطح ${selectedLevel} (${visibleUnits.length} درس)`
              : `2. ${selectedLevel} Lessons (${visibleUnits.length} Units)`}
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('perspective')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'perspective'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-[#D92B3A]" />
              <span>{isFa ? 'نمای سه‌بعدی' : '3D Path'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#0D9488]" />
              <span>{isFa ? 'فهرست ساده دروس' : 'Simple List'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('flat')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'flat'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5 text-slate-600" />
              <span>{isFa ? 'نمای تخت' : 'Flat Map'}</span>
            </button>
          </div>

          {viewMode === 'perspective' && (
            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-600 whitespace-nowrap">
              <span>
                {isFa ? 'زاویه عمق:' : 'Tilt:'}{' '}
                <strong className="font-mono-tabular text-[#0F172A] ltr-isolate">
                  {progress.perspectiveAngle}°
                </strong>
              </span>
              <input
                type="range"
                min={8}
                max={34}
                step={2}
                value={progress.perspectiveAngle}
                onChange={(e) => onUpdatePerspectiveAngle(Number(e.target.value))}
                aria-label={isFa ? 'زاویه نمای سه‌بعدی' : 'Perspective tilt angle'}
                className="w-24 accent-[#D92B3A] cursor-pointer"
              />
            </label>
          )}
        </div>
      </div>

      {/* Main Two-Zone Learning Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-7 xl:col-span-8 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          {viewMode === 'cards' ? (
            /* Simple Scannable Lesson List with 1-Click Start on Every Card */
            <div className="p-5 sm:p-6 space-y-5">
              {chapterGroups.map((group) => {
                const chapterInfo = isFa ? FA_CHAPTERS[group.level] : EN_CHAPTERS[group.level];
                return (
                  <div key={group.level} className="space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                      <span className="text-xs font-bold text-[#0F172A]">
                        {chapterInfo.title}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {group.units.length} {isFa ? 'درس' : 'units'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {group.units.map((unit) => {
                        const isCompleted = progress.completedUnitIds.includes(unit.id);
                        const isSelected = unit.id === selectedUnit.id;
                        const accuracy = progress.unitBestAccuracy[unit.id];
                        const faUnit = FA_UNITS[unit.id];

                        return (
                          <div
                            key={unit.id}
                            onClick={() => setSelectedUnitId(unit.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedUnitId(unit.id);
                              }
                            }}
                            className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#0F172A] bg-[#F8FAFC] ring-2 ring-[#0F172A]/10'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-semibold text-slate-500">
                                  {unit.level} ·{' '}
                                  {isFa ? `درس ${unit.unitNumber}` : `Unit ${unit.unitNumber}`}
                                </span>
                                {accuracy !== undefined ? (
                                  <span className="font-mono-tabular font-semibold text-[#0D9488]">
                                    {isFa ? `دقت ${accuracy}%` : `Acc ${accuracy}%`}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-slate-400">
                                    <Clock className="w-3 h-3" />
                                    <span>
                                      {unit.estimatedMinutes} {isFa ? 'دقیقه' : 'min'}
                                    </span>
                                  </span>
                                )}
                              </div>

                              <h3 className="text-base font-bold text-[#0F172A] leading-snug">
                                {isFa ? faUnit?.title ?? unit.title : unit.title}
                              </h3>

                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold text-[#0D9488] ltr-isolate">
                                  {unit.turkishTitle}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void speakTurkish(unit.turkishTitle);
                                  }}
                                  aria-label={`Pronounce ${unit.turkishTitle}`}
                                  className="p-1 rounded-md hover:bg-slate-200/70 text-[#0D9488] cursor-pointer"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                {isFa ? faUnit?.subtitle ?? unit.subtitle : unit.subtitle}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                              <span className="text-[11px] font-mono-tabular text-slate-500 ltr-isolate">
                                {unit.exercises.length} {isFa ? 'تمرین' : 'steps'} · +{unit.xpReward} XP
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onStartUnit(unit);
                                }}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                                  isCompleted
                                    ? 'border border-[#0D9488] bg-white text-[#0D9488] hover:bg-[#0D9488]/5'
                                    : 'tactile-btn-crimson bg-[#D92B3A] text-white'
                                }`}
                              >
                                {isCompleted ? (
                                  <>
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    <span>{isFa ? 'تمرین مجدد' : 'Review'}</span>
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-3.5 h-3.5 fill-current" />
                                    <span>{isFa ? 'شروع درس' : 'Start'}</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* 3D Perspective or Flat Winding Map (Focused on Selected Level by Default) */
            <>
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-semibold text-[#0F172A]">
                    {showAllLevels
                      ? isFa
                        ? 'نقشه کامل مسیر یادگیری آناتولی'
                        : 'Full Anatolian Journey Map'
                      : activeChapterInfo.title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isFa
                      ? 'روی هر درس کلیک کنید تا جزئیاتش باز شود، یا دکمه «شروع» زیر نشان را بزنید'
                      : 'Click any medallion to inspect it, or press Start directly on the card'}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488]" aria-hidden="true" />
                    <span>{isFa ? 'تکمیل‌شده' : 'Completed'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D92B3A]" aria-hidden="true" />
                    <span>{isFa ? 'پیش‌رو' : 'Next'}</span>
                  </span>
                </div>
              </div>

              <div
                dir="ltr"
                className="relative bg-porcelain-grid px-4 sm:px-8 py-9 min-h-[540px] overflow-hidden flex flex-col items-center"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white via-white/75 to-transparent z-10"
                  aria-hidden="true"
                />

                <div className="relative z-20 mb-3 flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-2xl border border-slate-200 bg-white p-1 shadow-sm overflow-hidden">
                    <img
                      src="/src/assets/images/emblem_iznik_tulip_1796897453582.jpg"
                      alt="İznik tulip medallion emblem"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-xl"
                    />
                  </div>
                </div>

                <div className="perspective-stage w-full max-w-[560px] py-4">
                  <div
                    className="perspective-plane relative w-full flex flex-col items-center gap-12 py-4"
                    style={{
                      transform: `rotateX(${effectiveTilt}deg)`,
                      transformOrigin: '50% 35%'
                    }}
                  >
                    {visibleUnits.length >= 2 && (
                      <div
                        className="hidden sm:block absolute -left-6 top-12 w-32 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm pointer-events-none opacity-95 z-10"
                        style={{ transform: `rotateX(${-effectiveTilt * 0.45}deg) rotateZ(-4deg)` }}
                      >
                        <img
                          src="/src/assets/images/scene_turkish_kahvalti_1796897455857.jpg"
                          alt="Turkish tea and simit"
                          referrerPolicy="no-referrer"
                          className="w-full h-20 object-cover rounded-lg"
                        />
                        <p className="mt-1 px-1 text-[10px] font-medium text-slate-600 truncate text-center">
                          {isFa ? 'صبحانه کادیکوی' : 'Kadıköy Kahvaltı'}
                        </p>
                      </div>
                    )}

                    {visibleUnits.length >= 3 && (
                      <div
                        className="hidden sm:block absolute -right-6 top-[220px] w-32 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm pointer-events-none opacity-95 z-10"
                        style={{ transform: `rotateX(${-effectiveTilt * 0.45}deg) rotateZ(4deg)` }}
                      >
                        <img
                          src="/src/assets/images/scene_cappadocia_dawn_1796897455749.jpg"
                          alt="Cappadocia dawn balloons"
                          referrerPolicy="no-referrer"
                          className="w-full h-20 object-cover rounded-lg"
                        />
                        <p className="mt-1 px-1 text-[10px] font-medium text-slate-600 truncate text-center">
                          {isFa ? 'دره کاپادوکیه' : 'Kapadokya Valley'}
                        </p>
                      </div>
                    )}

                    {chapterGroups.map((group) => (
                      <div key={group.level} className="w-full flex flex-col items-center gap-12">
                        {showAllLevels && (
                          <div
                            dir={isFa ? 'rtl' : 'ltr'}
                            className="relative z-20 rounded-xl border border-slate-200 bg-white/95 px-4 py-2 text-xs font-bold text-[#0F172A] shadow-sm"
                            style={{ transform: `rotateX(${-effectiveTilt * 0.45}deg)` }}
                          >
                            {(isFa ? FA_CHAPTERS[group.level] : EN_CHAPTERS[group.level]).title}
                          </div>
                        )}

                        {group.units.map((unit, index) => {
                          const isCompleted = progress.completedUnitIds.includes(unit.id);
                          const isActive = unit.id === nextActiveUnitId;
                          const isSelected = unit.id === selectedUnit.id;
                          const offsetX = PATH_OFFSETS[index % PATH_OFFSETS.length];
                          const nextOffsetX =
                            index < group.units.length - 1
                              ? PATH_OFFSETS[(index + 1) % PATH_OFFSETS.length]
                              : offsetX;

                          const accuracy = progress.unitBestAccuracy[unit.id];
                          const unitCaption = isFa
                            ? FA_UNITS[unit.id]?.title ?? unit.turkishTitle
                            : unit.turkishTitle;

                          return (
                            <div
                              key={unit.id}
                              className="relative flex flex-col items-center"
                              style={{ transform: `translateX(${offsetX}px)` }}
                            >
                              {index < group.units.length - 1 && (
                                <svg
                                  className="pointer-events-none absolute top-[58px] left-1/2 -translate-x-1/2 overflow-visible z-0"
                                  width="220"
                                  height="84"
                                  viewBox="-110 0 220 84"
                                  aria-hidden="true"
                                >
                                  <path
                                    d={`M 0 0 C 0 42, ${nextOffsetX - offsetX} 42, ${nextOffsetX - offsetX} 84`}
                                    fill="none"
                                    stroke={isCompleted ? '#99F6E4' : '#E2E8F0'}
                                    strokeWidth="12"
                                    strokeLinecap="round"
                                  />
                                  <path
                                    d={`M 0 0 C 0 42, ${nextOffsetX - offsetX} 42, ${nextOffsetX - offsetX} 84`}
                                    fill="none"
                                    stroke={isCompleted ? '#0D9488' : '#CBD5E1'}
                                    strokeWidth="3"
                                    strokeDasharray="6 8"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              )}

                              <div
                                className="node-3d-billboard relative z-10 flex flex-col items-center"
                                style={{
                                  transform: `rotateX(${-effectiveTilt * 0.55}deg) ${
                                    isSelected ? 'scale(1.05)' : 'scale(1)'
                                  }`
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => setSelectedUnitId(unit.id)}
                                  aria-label={unitCaption}
                                  className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer ${
                                    isCompleted
                                      ? 'bg-[#0D9488] text-white shadow-[0_7px_0_0_#0F766E] hover:translate-y-[-2px] active:translate-y-[4px]'
                                      : isActive
                                        ? 'bg-[#D92B3A] text-white shadow-[0_7px_0_0_#A61B28] hover:translate-y-[-2px] active:translate-y-[4px]'
                                        : 'bg-white text-[#0F172A] border-2 border-slate-300 shadow-[0_7px_0_0_#CBD5E1] hover:translate-y-[-2px] active:translate-y-[4px]'
                                  } ${isSelected ? 'ring-4 ring-[#0F172A]/15' : ''}`}
                                >
                                  {isCompleted ? (
                                    <Check className="w-8 h-8 stroke-[2.75]" />
                                  ) : isActive ? (
                                    <Play className="w-7 h-7 fill-current ml-0.5" />
                                  ) : (
                                    <span className="font-display text-lg font-bold">
                                      {unit.unitNumber}
                                    </span>
                                  )}
                                </button>

                                <div
                                  dir={isFa ? 'rtl' : 'ltr'}
                                  className="mt-3 px-3.5 py-2 rounded-xl bg-white/95 border border-slate-200 shadow-sm text-center max-w-[240px] space-y-1.5"
                                >
                                  <div className="text-[11px] font-medium text-slate-500">
                                    <span>{unit.level}</span>
                                    <span aria-hidden="true"> · </span>
                                    <span>{isFa ? `درس ${unit.unitNumber}` : `Unit ${unit.unitNumber}`}</span>
                                    {accuracy !== undefined && (
                                      <>
                                        <span aria-hidden="true"> · </span>
                                        <span className="font-mono-tabular text-[#0D9488] font-semibold">
                                          {isFa ? `دقت ${accuracy}%` : `${accuracy}%`}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                  <div className="text-xs font-bold text-[#0F172A] truncate">
                                    {unitCaption}
                                  </div>
                                  {(isSelected || isActive) && (
                                    <button
                                      type="button"
                                      onClick={() => onStartUnit(unit)}
                                      className="w-full inline-flex items-center justify-center gap-1 rounded-lg bg-[#D92B3A] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#BE1E2C] transition-colors cursor-pointer"
                                    >
                                      <Play className="w-3 h-3 fill-current" />
                                      <span>{isFa ? 'شروع فوری' : 'Start Now'}</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Unit Inspector & Van Cat Companion */}
        <aside className="lg:col-span-5 xl:col-span-4 space-y-6 lg:sticky lg:top-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-medium text-slate-500">
                  <span>{LEVEL_LABELS[lang][selectedUnit.level]}</span>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {isFa ? `درس ${selectedUnit.unitNumber}` : `Unit ${selectedUnit.unitNumber}`}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono-tabular ltr-isolate">+{selectedUnit.xpReward} XP</span>
                </div>
                <h3 className="text-xl font-bold text-[#0F172A] leading-snug">
                  {isFa ? selectedFa?.title ?? selectedUnit.title : selectedUnit.turkishTitle}
                </h3>
                <div className="flex items-center gap-2 pt-0.5">
                  <p className="text-sm font-semibold text-[#0D9488] ltr-isolate">
                    {selectedUnit.turkishTitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => void speakTurkish(selectedUnit.turkishTitle)}
                    title={isFa ? `شنیدن تلفظ: ${selectedUnit.turkishTitle}` : 'Hear Turkish unit title'}
                    className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#0F172A] transition-colors shrink-0 cursor-pointer"
                    aria-label="Pronounce Turkish unit title"
                  >
                    {titleAudioStatus === 'loading' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0D9488]" />
                    ) : (
                      <Volume2
                        className={`w-3.5 h-3.5 ${
                          titleAudioStatus === 'playing' ? 'text-[#D92B3A]' : ''
                        }`}
                      />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {isFa ? selectedFa?.subtitle ?? selectedUnit.subtitle : selectedUnit.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 border-t border-b border-slate-100 py-3">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
                <MapPin className="w-3.5 h-3.5 text-[#D92B3A]" />
                {isFa ? selectedFa?.landmark ?? selectedUnit.landmark : selectedUnit.landmark}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {selectedUnit.skills.map((s) => SKILL_LABELS[lang][s]).join(' / ')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {selectedUnit.estimatedMinutes} {isFa ? 'دقیقه' : 'min'}
              </span>
            </div>

            {/* Grammar Spotlight Box */}
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2">
              <div className="text-xs font-semibold text-[#0D9488]">
                {isFa
                  ? `نکته کلیدی گرامر · ${selectedFa?.grammarTitle ?? selectedUnit.grammarSpotlight.title}`
                  : `Grammar Spotlight · ${selectedUnit.grammarSpotlight.title}`}
              </div>
              <div
                dir="ltr"
                className="font-mono-tabular text-xs text-[#0F172A] bg-white border border-slate-200 rounded-lg px-3 py-2 leading-relaxed"
              >
                {selectedUnit.grammarSpotlight.formula}
              </div>
              <div className="text-xs text-slate-600 leading-relaxed">
                {isFa ? 'مثال: ' : 'Example: '}
                <span className="font-semibold text-[#0F172A]">
                  {isFa
                    ? selectedFa?.grammarExample ?? selectedUnit.grammarSpotlight.example
                    : selectedUnit.grammarSpotlight.example}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onStartUnit(selectedUnit)}
              className="tactile-btn-crimson w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D92B3A] px-5 py-3.5 text-sm font-semibold text-white cursor-pointer"
            >
              {progress.completedUnitIds.includes(selectedUnit.id) ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>{isFa ? 'تمرین مجدد این درس' : 'Practice Unit Again'}</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {isFa
                      ? `شروع درس تعاملی (${selectedUnit.exercises.length} مرحله)`
                      : `Start Interactive Lesson (${selectedUnit.exercises.length} Steps)`}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Van Cat Companion Cultural Note */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-start gap-4">
            <div className="w-16 h-16 rounded-xl border border-slate-200 bg-[#F8FAFC] overflow-hidden shrink-0">
              <img
                src="/src/assets/images/mascot_van_cat_1796897455764.jpg"
                alt={isFa ? 'ماویش، گربه وان راهنمای تومر' : 'Maviş the Turkish Van cat study guide'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                <span>
                  {isFa ? 'ماویش · نکته فرهنگی و آزمونی' : 'Maviş · TÖMER Cultural Tip'}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isFa ? selectedFa?.culturalTip ?? selectedUnit.culturalTip : selectedUnit.culturalTip}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
