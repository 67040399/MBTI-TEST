import { QuizProgress, TestResultRecord } from '@/src/types/mbti';

const PROGRESS_KEY = 'mypersonality_quiz_progress_v1';
const HISTORY_KEY = 'mypersonality_test_history_v1';
const MAX_HISTORY_ITEMS = 50;

function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__mp_storage_check__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function loadQuizProgress(): QuizProgress | null {
  if (!isLocalStorageAvailable()) return null;
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QuizProgress>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.answers !== 'object' || parsed.answers === null) {
      return null;
    }
    return {
      answers: parsed.answers,
      currentIndex: typeof parsed.currentIndex === 'number' && parsed.currentIndex >= 0 ? parsed.currentIndex : 0,
      nickname: typeof parsed.nickname === 'string' ? parsed.nickname : '',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveQuizProgress(progress: QuizProgress): void {
  if (!isLocalStorageAvailable()) return;
  try {
    window.localStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify({
        ...progress,
        updatedAt: new Date().toISOString(),
      }),
    );
  } catch {
    // Gracefully ignore storage quota issues
  }
}

export function clearQuizProgress(): void {
  if (!isLocalStorageAvailable()) return;
  try {
    window.localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // ignore
  }
}

export function loadTestHistory(): TestResultRecord[] {
  if (!isLocalStorageAvailable()) return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is TestResultRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.code === 'string' &&
        typeof item.dimensions === 'object',
    );
  } catch {
    return [];
  }
}

export function saveResultToHistory(record: TestResultRecord): TestResultRecord[] {
  const existing = loadTestHistory().filter((r) => r.id !== record.id);
  const next = [record, ...existing].slice(0, MAX_HISTORY_ITEMS);
  if (isLocalStorageAvailable()) {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export function deleteHistoryItem(id: string): TestResultRecord[] {
  const next = loadTestHistory().filter((r) => r.id !== id);
  if (isLocalStorageAvailable()) {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export function clearAllHistory(): void {
  if (!isLocalStorageAvailable()) return;
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
}
