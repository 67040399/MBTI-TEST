import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Grid2x2,
  RotateCcw,
} from 'lucide-react';
import { LIKERT_OPTIONS, QUESTIONS, TOTAL_QUESTIONS } from '@/src/data/questions';
import { LikertValue } from '@/src/types/mbti';
import { getUnansweredQuestionIds } from '@/src/utils/scoring';
import { ConfirmModal } from './ConfirmModal';

interface QuizPageProps {
  answers: Record<number, LikertValue>;
  currentIndex: number;
  nickname: string;
  onNicknameChange: (name: string) => void;
  onSelectAnswer: (questionId: number, value: LikertValue) => void;
  onChangeIndex: (index: number) => void;
  onSubmit: () => void;
  onReset: () => void;
}

export function QuizPage({
  answers,
  currentIndex,
  nickname,
  onNicknameChange,
  onSelectAnswer,
  onChangeIndex,
  onSubmit,
  onReset,
}: QuizPageProps) {
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const [showNavigator, setShowNavigator] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const safeIndex = Math.min(Math.max(currentIndex, 0), TOTAL_QUESTIONS - 1);
  const question = QUESTIONS[safeIndex];
  const selectedValue = answers[question.id];
  const hasCurrentAnswer = typeof selectedValue === 'number';
  const answeredCount = QUESTIONS.filter((q) => typeof answers[q.id] === 'number').length;
  const progressPct = Math.round((answeredCount / TOTAL_QUESTIONS) * 100);
  const isLastQuestion = safeIndex === TOTAL_QUESTIONS - 1;

  // Determine the furthest contiguous index user can reach (prevents skipping unanswered questions)
  const firstUnansweredIndex = QUESTIONS.findIndex((q) => typeof answers[q.id] !== 'number');
  const maxReachableIndex =
    firstUnansweredIndex === -1 ? TOTAL_QUESTIONS - 1 : firstUnansweredIndex;

  const handleSelect = (val: LikertValue) => {
    setValidationMessage(null);
    onSelectAnswer(question.id, val);
  };

  const handlePrev = () => {
    setValidationMessage(null);
    if (safeIndex > 0) {
      onChangeIndex(safeIndex - 1);
    }
  };

  const handleNext = () => {
    if (!hasCurrentAnswer) {
      setValidationMessage('กรุณาเลือกระดับคำตอบก่อนไปยังข้อถัดไป');
      return;
    }

    setValidationMessage(null);

    if (isLastQuestion) {
      const missing = getUnansweredQuestionIds(answers);
      if (missing.length > 0) {
        const missingIdx = QUESTIONS.findIndex((q) => q.id === missing[0]);
        onChangeIndex(Math.max(0, missingIdx));
        setValidationMessage(
          `ยังมีคำถามที่ยังไม่ได้ตอบอีก ${missing.length} ข้อ ระบบพาคุณกลับไปยังข้อที่ยังว่างอยู่`,
        );
        return;
      }
      onSubmit();
      return;
    }

    onChangeIndex(safeIndex + 1);
  };

  const handleJumpTo = (idx: number) => {
    if (idx <= maxReachableIndex) {
      setValidationMessage(null);
      onChangeIndex(idx);
      setShowNavigator(false);
    } else {
      setValidationMessage('กรุณาตอบคำถามข้อก่อนหน้าให้ครบก่อนข้ามไปยังข้อที่ยังไม่ถึง');
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-4 md:py-8 pb-10 animate-fade-in">
      {/* Top Progress Header */}
      <div className="bg-white rounded-2xl border border-[#E7DFF2] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-sm font-semibold text-[#231A35] tabular-nums whitespace-nowrap">
              ข้อ {safeIndex + 1} / {TOTAL_QUESTIONS}
            </span>
            <span className="text-xs text-[#8F82A6]" aria-hidden="true">
              ·
            </span>
            <span className="text-xs sm:text-sm text-[#6A5D82] tabular-nums whitespace-nowrap">
              ตอบแล้ว {answeredCount} ข้อ ({progressPct}%)
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowNavigator((prev) => !prev)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#463A5E] bg-[#F4EFFA] hover:bg-[#EAE1F5] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Grid2x2 className="w-3.5 h-3.5" />
              <span>{showNavigator ? 'ซ่อนผังข้อ' : 'ย้อนดูข้อ'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#7D6F96] hover:text-[#B84476] hover:bg-[#FCEEF4] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>เริ่มใหม่</span>
            </button>
          </div>
        </div>

        {/* Smooth Progress Bar */}
        <div className="mt-4 h-2.5 w-full rounded-full bg-[#EFE9F7] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#D45588] transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="ความคืบหน้าแบบทดสอบ"
          />
        </div>

        {/* Collapsible Question Navigator */}
        {showNavigator && (
          <div className="mt-4 pt-4 border-t border-[#F0EAF7] animate-fade-in">
            <p className="text-xs text-[#6A5D82] mb-3">
              เลือกหมายเลขเพื่อย้อนกลับไปแก้ไขคำตอบที่เคยเลือกไว้ได้ (ไม่สามารถข้ามข้อที่ยังไม่ตอบ)
            </p>
            <div className="grid grid-cols-8 sm:grid-cols-12 gap-1.5">
              {QUESTIONS.map((q, idx) => {
                const answered = typeof answers[q.id] === 'number';
                const current = idx === safeIndex;
                const locked = idx > maxReachableIndex;

                return (
                  <button
                    key={q.id}
                    type="button"
                    disabled={locked}
                    onClick={() => handleJumpTo(idx)}
                    aria-label={`ไปยังข้อ ${idx + 1}${answered ? ' (ตอบแล้ว)' : locked ? ' (ยังไม่ถึง)' : ''}`}
                    className={`min-h-[34px] rounded-lg text-xs font-medium tabular-nums transition-colors ${
                      current
                        ? 'bg-[#6D4AFF] text-white shadow-xs cursor-pointer'
                        : answered
                          ? 'bg-[#EFE9FB] text-[#4E2FD1] hover:bg-[#E1D4F7] cursor-pointer'
                          : locked
                            ? 'bg-[#F8F6FB] text-[#C2B7D4] cursor-not-allowed'
                            : 'bg-[#FCEBF2] text-[#A63364] hover:bg-[#F8DAE8] cursor-pointer'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Optional compact nickname editor on question 1 */}
      {safeIndex === 0 && (
        <div className="mt-4 bg-[#F6F2FC] rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 border border-[#EAE1F5]">
          <label
            htmlFor="quiz-nickname"
            className="text-xs font-medium text-[#5B4F70] whitespace-nowrap shrink-0"
          >
            ชื่อเล่นในใบผลลัพธ์ (ไม่บังคับ)
          </label>
          <input
            id="quiz-nickname"
            type="text"
            maxLength={32}
            value={nickname}
            onChange={(e) => onNicknameChange(e.target.value)}
            placeholder="พิมพ์ชื่อเล่นของคุณ..."
            className="flex-1 min-w-0 min-h-[38px] px-3 rounded-xl bg-white border border-[#E2D8F0] text-sm text-[#231A35] placeholder:text-[#9C90B2] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
          />
        </div>
      )}

      {/* Main Question Card */}
      <article
        key={question.id}
        className="mt-5 bg-white rounded-3xl border border-[#E7DFF2] p-6 sm:p-10 shadow-sm shadow-[#3B2667]/5 animate-question-enter"
      >
        <p className="text-xs font-medium text-[#6D4AFF] tabular-nums">
          คำถามที่ {safeIndex + 1} จาก {TOTAL_QUESTIONS}
        </p>

        <h2
          className="mt-3 font-display text-xl sm:text-2xl font-semibold text-[#231A35] leading-[1.45]"
          style={{ textWrap: 'balance' }}
        >
          {question.text}
        </h2>

        <p className="mt-2.5 text-sm text-[#7A6D92]">
          เลือกคำตอบที่ตรงกับความเป็นตัวเองในชีวิตประจำวันมากที่สุด
        </p>

        {/* 5-Level Likert Options */}
        <div
          className="mt-8 space-y-3"
          role="radiogroup"
          aria-label={`ตัวเลือกสำหรับคำถามที่ ${safeIndex + 1}`}
        >
          {LIKERT_OPTIONS.map((opt) => {
            const isSelected = selectedValue === opt.value;
            const ringColor =
              opt.value > 0
                ? 'border-[#6D4AFF]'
                : opt.value < 0
                  ? 'border-[#D45588]'
                  : 'border-[#8F82A6]';
            const fillColor =
              opt.value > 0
                ? 'bg-[#6D4AFF]'
                : opt.value < 0
                  ? 'bg-[#D45588]'
                  : 'bg-[#8F82A6]';
            const selectedSurface =
              opt.value > 0
                ? 'bg-[#F3EEFF] border-[#6D4AFF] text-[#2B1B5E]'
                : opt.value < 0
                  ? 'bg-[#FDF0F6] border-[#D45588] text-[#5C1D3A]'
                  : 'bg-[#F4F1F8] border-[#8F82A6] text-[#2E2540]';

            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelect(opt.value)}
                className={`w-full min-h-[54px] px-4 sm:px-5 py-3 rounded-2xl border text-left transition-all duration-150 flex items-center gap-4 cursor-pointer active:scale-[0.99] ${
                  isSelected
                    ? `${selectedSurface} shadow-xs`
                    : 'bg-[#FAF8FC] border-[#E7DFF2] text-[#3B3052] hover:bg-[#F3EEFA] hover:border-[#D5C6EC]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    isSelected ? `${ringColor} ${fillColor}` : 'border-[#C6B9DC] bg-white'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                </span>
                <span className="text-sm sm:text-base font-medium flex-1">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Inline Validation Alert */}
        {validationMessage && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#FCEEF4] border border-[#F4CFE0] text-sm text-[#9B2E5D]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationMessage}</span>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 pt-6 border-t border-[#F0EAF7] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handlePrev}
            disabled={safeIndex === 0}
            className="min-h-[48px] px-5 rounded-xl bg-[#F4EFFA] text-[#463A5E] hover:bg-[#EAE1F5] disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ย้อนกลับ</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className={`min-h-[48px] px-6 sm:px-7 rounded-xl text-white text-sm font-medium transition-all inline-flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              hasCurrentAnswer
                ? 'bg-[#6D4AFF] hover:bg-[#5935E8] shadow-sm shadow-[#6D4AFF]/25 active:scale-[0.98]'
                : 'bg-[#B9ACE0] hover:bg-[#A697D4]'
            }`}
          >
            <span>{isLastQuestion ? 'คำนวณผลลัพธ์' : 'ถัดไป'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </article>

      <p className="mt-4 text-center text-xs text-[#8F82A6]">
        คำตอบทั้งหมดถูกบันทึกไว้อัตโนมัติในเบราว์เซอร์ของคุณ สามารถกลับมาทำต่อได้ทุกเมื่อ
      </p>

      <ConfirmModal
        open={showResetConfirm}
        title="ต้องการเริ่มแบบทดสอบใหม่หรือไม่?"
        description="คำตอบที่คุณเลือกไว้ในรอบนี้จะถูกล้างออกทั้งหมด แต่ประวัติผลลัพธ์เดิมที่คุณเคยทำเสร็จแล้วจะยังคงอยู่"
        confirmLabel="ล้างคำตอบและเริ่มใหม่"
        destructive
        onCancel={() => setShowResetConfirm(false)}
        onConfirm={() => {
          setShowResetConfirm(false);
          setValidationMessage(null);
          onReset();
        }}
      />
    </div>
  );
}
