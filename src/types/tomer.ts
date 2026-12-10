export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type SkillFocus = 'Okuma' | 'Dinleme' | 'Dil Bilgisi' | 'Kelime' | 'Yazma';

export type ExerciseType =
  | 'multiple-choice'
  | 'word-bank'
  | 'suffix-builder'
  | 'listening'
  | 'reading-passage';

export interface BaseExercise {
  id: string;
  type: ExerciseType;
  skill: SkillFocus;
  prompt: string;
  turkishAudioText?: string;
  hint?: string;
  explanation: string;
  grammarRuleTag: string;
}

export interface MultipleChoiceExercise extends BaseExercise {
  type: 'multiple-choice';
  turkishSentence?: string;
  englishGloss?: string;
  options: {
    id: string;
    label: string;
    sublabel?: string;
  }[];
  correctOptionId: string;
}

export interface WordBankExercise extends BaseExercise {
  type: 'word-bank';
  sourceSentence: string;
  targetSentence: string;
  tiles: string[];
  correctOrder: string[];
}

export interface SuffixBuilderExercise extends BaseExercise {
  type: 'suffix-builder';
  stem: string;
  stemMeaning: string;
  targetMeaning: string;
  harmonyType: 'front' | 'back';
  targetResult: string;
  slots: {
    slotLabel: string;
    options: string[];
    correctOption: string;
  }[];
}

export interface ListeningExercise extends BaseExercise {
  type: 'listening';
  spokenText: string;
  ipaGuide: string;
  englishTranslation: string;
  options: {
    id: string;
    label: string;
  }[];
  correctOptionId: string;
}

export interface ReadingPassageExercise extends BaseExercise {
  type: 'reading-passage';
  passageTitle: string;
  passageText: string;
  passageQuestion: string;
  options: {
    id: string;
    label: string;
  }[];
  correctOptionId: string;
}

export type Exercise =
  | MultipleChoiceExercise
  | WordBankExercise
  | SuffixBuilderExercise
  | ListeningExercise
  | ReadingPassageExercise;

export interface LessonUnit {
  id: string;
  level: CefrLevel;
  unitNumber: number;
  title: string;
  turkishTitle: string;
  subtitle: string;
  landmark: string;
  skills: SkillFocus[];
  xpReward: number;
  estimatedMinutes: number;
  culturalTip: string;
  grammarSpotlight: {
    title: string;
    formula: string;
    example: string;
  };
  exercises: Exercise[];
}

export interface VocabItem {
  id: string;
  level: CefrLevel;
  turkish: string;
  english: string;
  ipa: string;
  partOfSpeech: string;
  vowelHarmony: 'İnce (Front)' | 'Kalın (Back)' | 'Karışık (Loanword)';
  exampleTr: string;
  exampleEn: string;
  tomerNote: string;
}

export interface ExamQuestion {
  id: string;
  section: 'Okuma' | 'Dil Bilgisi' | 'Kelime' | 'Dinleme';
  prompt: string;
  passage?: string;
  audioText?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TomerMockExam {
  id: string;
  level: CefrLevel;
  title: string;
  turkishTitle: string;
  durationMinutes: number;
  passingScore: number;
  description: string;
  questions: ExamQuestion[];
}

export interface ExamAttemptRecord {
  examId: string;
  level: CefrLevel;
  score: number;
  passed: boolean;
  dateIso: string;
  sectionScores: Record<string, { correct: number; total: number }>;
}

export interface UserProgressState {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  hearts: number;
  completedUnitIds: string[];
  unitBestAccuracy: Record<string, number>;
  vocabMastery: Record<string, 'new' | 'learning' | 'mastered'>;
  examHistory: ExamAttemptRecord[];
  soundEnabled: boolean;
  perspectiveAngle: number;
  uiLang: 'fa' | 'en';
}
