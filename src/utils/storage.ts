import { UserProgressState } from '../types/tomer';

const STORAGE_KEY = 'turkceyolu_tomer_progress_v1';

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export const DEFAULT_PROGRESS: UserProgressState = {
  xp: 0,
  streakDays: 1,
  lastActiveDate: getTodayIso(),
  hearts: 5,
  completedUnitIds: [],
  unitBestAccuracy: {},
  vocabMastery: {
    'v-a1-1': 'learning'
  },
  examHistory: [],
  soundEnabled: true,
  perspectiveAngle: 24,
  uiLang: 'fa'
};

export function loadProgress(): UserProgressState {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedUnitIds: Array.isArray(parsed.completedUnitIds)
        ? parsed.completedUnitIds
        : DEFAULT_PROGRESS.completedUnitIds,
      unitBestAccuracy: parsed.unitBestAccuracy ?? DEFAULT_PROGRESS.unitBestAccuracy,
      vocabMastery: parsed.vocabMastery ?? DEFAULT_PROGRESS.vocabMastery,
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : []
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(state: UserProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function touchDailyStreak(state: UserProgressState): UserProgressState {
  const today = getTodayIso();
  if (state.lastActiveDate === today) return state;

  const prev = new Date(state.lastActiveDate);
  const curr = new Date(today);
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));

  return {
    ...state,
    lastActiveDate: today,
    streakDays: diffDays === 1 ? state.streakDays + 1 : 1
  };
}
