import { useCallback, useEffect, useRef, useState } from 'react';
import { HistoryPage } from '@/src/components/HistoryPage';
import { HomePage } from '@/src/components/HomePage';
import { Navbar } from '@/src/components/Navbar';
import { QuizPage } from '@/src/components/QuizPage';
import { ResultPage } from '@/src/components/ResultPage';
import { Toast, ToastMessage } from '@/src/components/Toast';
import { TypesPage } from '@/src/components/TypesPage';
import { isValidMBTICode } from '@/src/data/personalities';
import { QUESTIONS, TOTAL_QUESTIONS } from '@/src/data/questions';
import {
  AppPage,
  LikertValue,
  MBTICode,
  MBTIGroupId,
  QuizProgress,
  TestResultRecord,
} from '@/src/types/mbti';
import { calculateMBTIResult } from '@/src/utils/scoring';
import {
  clearAllHistory,
  clearQuizProgress,
  deleteHistoryItem,
  loadQuizProgress,
  loadTestHistory,
  saveQuizProgress,
  saveResultToHistory,
} from '@/src/utils/storage';

function parseHashRoute(): { page: AppPage; typeCode: MBTICode | null } {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!hash || hash === 'home') return { page: 'home', typeCode: null };
  if (hash === 'quiz') return { page: 'quiz', typeCode: null };
  if (hash === 'result') return { page: 'result', typeCode: null };
  if (hash === 'history') return { page: 'history', typeCode: null };
  if (hash === 'types') return { page: 'types', typeCode: null };
  if (hash.startsWith('types/')) {
    const rawCode = hash.slice('types/'.length).toUpperCase();
    if (isValidMBTICode(rawCode)) {
      return { page: 'types', typeCode: rawCode };
    }
    return { page: 'types', typeCode: null };
  }
  return { page: 'home', typeCode: null };
}

export default function App() {
  const initialProgress = loadQuizProgress();
  const initialHistory = loadTestHistory();

  const [page, setPage] = useState<AppPage>(() => parseHashRoute().page);
  const [answers, setAnswers] = useState<Record<number, LikertValue>>(
    () => initialProgress?.answers ?? {},
  );
  const [currentIndex, setCurrentIndex] = useState<number>(
    () => initialProgress?.currentIndex ?? 0,
  );
  const [nickname, setNickname] = useState<string>(() => initialProgress?.nickname ?? '');
  const [history, setHistory] = useState<TestResultRecord[]>(() => initialHistory);
  const [activeResult, setActiveResult] = useState<TestResultRecord | null>(
    () => initialHistory[0] ?? null,
  );
  const [selectedTypeCode, setSelectedTypeCode] = useState<MBTICode | null>(
    () => parseHashRoute().typeCode,
  );
  const [typeGroupFilter, setTypeGroupFilter] = useState<MBTIGroupId | 'all'>('all');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  // Sync URL hash for shareable links (#/types/INFP) and browser back/forward
  const syncHash = useCallback((targetPage: AppPage, code?: MBTICode | null) => {
    const nextHash =
      targetPage === 'types' && code ? `#/types/${code}` : `#/${targetPage}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setPage(parsed.page);
      if (parsed.page === 'types') {
        setSelectedTypeCode(parsed.typeCode);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Clean up toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Persist quiz progress to localStorage whenever answers/index/nickname change
  useEffect(() => {
    const hasAnyData = Object.keys(answers).length > 0 || nickname.trim().length > 0;
    if (hasAnyData) {
      saveQuizProgress({
        answers,
        currentIndex,
        nickname,
        updatedAt: new Date().toISOString(),
      });
    }
  }, [answers, currentIndex, nickname]);

  const navigate = useCallback(
    (targetPage: AppPage, options?: { typeCode?: MBTICode | null; group?: MBTIGroupId | 'all' }) => {
      if (targetPage === 'result' && !activeResult) {
        if (history.length > 0) {
          setActiveResult(history[0]);
        } else {
          setPage('quiz');
          syncHash('quiz');
          notify('กรุณาทำแบบทดสอบก่อนดูผลลัพธ์', 'info');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      }

      if (targetPage === 'types') {
        setSelectedTypeCode(options?.typeCode ?? null);
        if (options?.group) setTypeGroupFilter(options.group);
      }

      setPage(targetPage);
      syncHash(targetPage, targetPage === 'types' ? (options?.typeCode ?? null) : null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeResult, history, notify, syncHash],
  );

  const answeredCount = QUESTIONS.filter((q) => typeof answers[q.id] === 'number').length;
  const hasResumeProgress = answeredCount > 0 && answeredCount < TOTAL_QUESTIONS;

  const savedProgressSnapshot: QuizProgress | null = hasResumeProgress
    ? {
        answers,
        currentIndex,
        nickname,
        updatedAt: new Date().toISOString(),
      }
    : null;

  const handleStartNewTest = () => {
    setAnswers({});
    setCurrentIndex(0);
    clearQuizProgress();
    if (nickname.trim()) {
      saveQuizProgress({
        answers: {},
        currentIndex: 0,
        nickname,
        updatedAt: new Date().toISOString(),
      });
    }
    navigate('quiz');
  };

  const handleContinueTest = () => {
    const firstUnanswered = QUESTIONS.findIndex((q) => typeof answers[q.id] !== 'number');
    if (firstUnanswered >= 0) {
      setCurrentIndex(firstUnanswered);
    }
    navigate('quiz');
  };

  const handleSelectAnswer = (questionId: number, value: LikertValue) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleSubmitQuiz = () => {
    try {
      const result = calculateMBTIResult(answers, nickname);
      const updatedHistory = saveResultToHistory(result);
      setHistory(updatedHistory);
      setActiveResult(result);
      clearQuizProgress();
      setAnswers({});
      setCurrentIndex(0);
      setPage('result');
      syncHash('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify('วิเคราะห์ผลบุคลิกภาพเสร็จสมบูรณ์แล้ว', 'success');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการคำนวณผลลัพธ์ กรุณาลองอีกครั้ง';
      notify(message, 'error');
    }
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    clearQuizProgress();
    notify('ล้างคำตอบเรียบร้อยแล้ว เริ่มใหม่ตั้งแต่ข้อ 1 ได้เลย', 'info');
  };

  const handleDeleteHistory = (id: string) => {
    const updated = deleteHistoryItem(id);
    setHistory(updated);
    if (activeResult?.id === id) {
      setActiveResult(updated[0] ?? null);
    }
    notify('ลบประวัติรายการที่เลือกแล้ว', 'info');
  };

  const handleClearAllHistory = () => {
    clearAllHistory();
    setHistory([]);
    setActiveResult(null);
    notify('ล้างประวัติการทดสอบทั้งหมดแล้ว', 'info');
  };

  const handleNavbarStart = () => {
    if (hasResumeProgress) {
      handleContinueTest();
    } else {
      navigate('quiz');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8FC] text-[#231A35]">
      <Navbar
        currentPage={page}
        hasProgress={hasResumeProgress}
        onNavigate={(target) => navigate(target)}
        onStartTest={handleNavbarStart}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 md:pb-12">
        {page === 'home' && (
          <HomePage
            nickname={nickname}
            onNicknameChange={setNickname}
            savedProgress={savedProgressSnapshot}
            historyCount={history.length}
            onStartNew={handleStartNewTest}
            onContinue={handleContinueTest}
            onExploreGroup={(group) => navigate('types', { group, typeCode: null })}
            onSelectType={(code) => navigate('types', { typeCode: code })}
            onOpenHistory={() => navigate('history')}
          />
        )}

        {page === 'quiz' && (
          <QuizPage
            answers={answers}
            currentIndex={currentIndex}
            nickname={nickname}
            onNicknameChange={setNickname}
            onSelectAnswer={handleSelectAnswer}
            onChangeIndex={setCurrentIndex}
            onSubmit={handleSubmitQuiz}
            onReset={handleResetQuiz}
          />
        )}

        {page === 'result' && activeResult && (
          <ResultPage
            result={activeResult}
            onRetake={handleStartNewTest}
            onViewType={(code) => navigate('types', { typeCode: code })}
            onViewAllTypes={() => navigate('types', { typeCode: null, group: 'all' })}
            onNotify={notify}
          />
        )}

        {page === 'result' && !activeResult && (
          <HomePage
            nickname={nickname}
            onNicknameChange={setNickname}
            savedProgress={savedProgressSnapshot}
            historyCount={history.length}
            onStartNew={handleStartNewTest}
            onContinue={handleContinueTest}
            onExploreGroup={(group) => navigate('types', { group, typeCode: null })}
            onSelectType={(code) => navigate('types', { typeCode: code })}
            onOpenHistory={() => navigate('history')}
          />
        )}

        {page === 'types' && (
          <TypesPage
            selectedCode={selectedTypeCode}
            initialGroupFilter={typeGroupFilter}
            latestUserCode={history[0]?.code ?? null}
            onSelectCode={(code) => {
              setSelectedTypeCode(code);
              syncHash('types', code);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onGroupFilterChange={setTypeGroupFilter}
            onStartTest={handleStartNewTest}
          />
        )}

        {page === 'history' && (
          <HistoryPage
            history={history}
            onViewResult={(record) => {
              setActiveResult(record);
              setPage('result');
              syncHash('result');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDeleteItem={handleDeleteHistory}
            onClearAll={handleClearAllHistory}
            onStartTest={handleStartNewTest}
            onNotify={notify}
          />
        )}
      </main>

      <footer className="border-t border-[#E8E0F2] bg-white/70 no-print pb-20 md:pb-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6E6285]">
          <div className="flex items-center gap-2">
            <span className="font-display font-semibold text-[#231A35]">MyPersonality</span>
            <span aria-hidden="true">·</span>
            <span>แบบทดสอบบุคลิกภาพ MBTI ภาษาไทย</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('types', { typeCode: null, group: 'all' })}
              className="hover:text-[#6D4AFF] transition-colors cursor-pointer"
            >
              16 ประเภท
            </button>
            <button
              type="button"
              onClick={() => navigate('history')}
              className="hover:text-[#6D4AFF] transition-colors cursor-pointer"
            >
              ประวัติ
            </button>
            <span className="text-[#9C90B2]">ข้อมูลจัดเก็บในเบราว์เซอร์เท่านั้น</span>
          </div>
        </div>
      </footer>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
