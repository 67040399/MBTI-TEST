import { useState } from 'react';
import { ArrowRight, Clock, Copy, Trash2 } from 'lucide-react';
import { MBTI_GROUPS, PERSONALITIES } from '@/src/data/personalities';
import { DimensionKey, TestResultRecord } from '@/src/types/mbti';
import { buildResultShareText, copyTextToClipboard } from '@/src/utils/export';
import { formatThaiDateTime } from '@/src/utils/scoring';
import { ConfirmModal } from './ConfirmModal';

interface HistoryPageProps {
  history: TestResultRecord[];
  onViewResult: (record: TestResultRecord) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onStartTest: () => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const DIMENSION_ORDER: DimensionKey[] = ['EI', 'SN', 'TF', 'JP'];

export function HistoryPage({
  history,
  onViewResult,
  onDeleteItem,
  onClearAll,
  onStartTest,
  onNotify,
}: HistoryPageProps) {
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [showClearAll, setShowClearAll] = useState(false);

  const handleCopy = async (record: TestResultRecord) => {
    const ok = await copyTextToClipboard(buildResultShareText(record));
    onNotify(
      ok ? `คัดลอกผลลัพธ์ ${record.rawPattern} แล้ว` : 'ไม่สามารถคัดลอกข้อความได้',
      ok ? 'success' : 'error',
    );
  };

  return (
    <div className="max-w-4xl mx-auto py-4 md:py-8 pb-12 space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#231A35] tracking-tight">
            ประวัติผลการทดสอบ
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#615577]">
            บันทึกไว้เฉพาะในเบราว์เซอร์ของคุณ ({history.length} รายการ)
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setShowClearAll(true)}
            className="min-h-[42px] px-4 rounded-xl bg-white border border-[#E7DFF2] hover:bg-[#FCEEF4] hover:border-[#F4CFE0] hover:text-[#B84476] text-sm font-medium text-[#6A5D82] transition-colors inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" />
            <span>ล้างประวัติทั้งหมด</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E7DFF2] p-10 sm:p-14 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F2ECFA] text-[#6D4AFF] flex items-center justify-center mx-auto">
            <Clock className="w-6 h-6" strokeWidth={1.75} />
          </div>
          <h2 className="mt-5 font-display text-xl font-bold text-[#231A35]">
            ยังไม่มีประวัติการทดสอบ
          </h2>
          <p className="mt-2 text-sm text-[#615577] max-w-md mx-auto leading-relaxed">
            เมื่อคุณทำแบบทดสอบ MBTI ครบ 48 ข้อ ผลลัพธ์และคะแนนแต่ละมิติจะถูกบันทึกไว้ที่นี่โดยอัตโนมัติ
          </p>
          <button
            type="button"
            onClick={onStartTest}
            className="mt-6 min-h-[48px] px-7 rounded-xl bg-[#6D4AFF] hover:bg-[#5935E8] text-white text-sm font-medium transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <span>เริ่มทำแบบทดสอบครั้งแรก</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((record) => {
            const profile = PERSONALITIES[record.code];
            const group = MBTI_GROUPS[profile.group];

            return (
              <article
                key={record.id}
                className="bg-white rounded-3xl border border-[#E7DFF2] p-5 sm:p-6 transition-shadow hover:shadow-md hover:shadow-[#3B2667]/5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6E6285]">
                      <span className="font-medium" style={{ color: group.textHex }}>
                        {group.nameEn}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatThaiDateTime(record.createdAt)}</span>
                      {record.nickname && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#231A35] font-medium">{record.nickname}</span>
                        </>
                      )}
                      {record.uncertaintyLevel !== 'clear' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B84476] font-medium">
                            {record.hasTie ? 'พบคะแนนเท่ากัน' : 'คะแนนใกล้เคียง'}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#231A35]">
                        {record.hasTie ? record.rawPattern : record.code}
                      </h2>
                      <span className="font-display text-base font-semibold" style={{ color: group.accentHex }}>
                        {profile.titleEn}
                      </span>
                      <span className="text-sm text-[#5B4F70]">{profile.titleTh}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onViewResult(record)}
                      className="min-h-[42px] px-4 rounded-xl bg-[#6D4AFF] hover:bg-[#5935E8] text-white text-sm font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <span>ดูผลลัพธ์</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(record)}
                      aria-label="คัดลอกผลลัพธ์"
                      className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-[#F4EFFA] hover:bg-[#EAE1F5] text-[#463A5E] transition-colors cursor-pointer"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTargetId(record.id)}
                      aria-label="ลบรายการนี้"
                      className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-[#FAF8FC] hover:bg-[#FCEEF4] text-[#8F82A6] hover:text-[#B84476] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Compact 4-Dimension Summary Row */}
                <div className="mt-5 pt-4 border-t border-[#F2ECF8] grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {DIMENSION_ORDER.map((key) => {
                    const dim = record.dimensions[key];
                    const dominantLabel = dim.isTie
                      ? `${dim.poleA}/${dim.poleB} เท่ากัน`
                      : dim.dominant === dim.poleA
                        ? `${dim.poleA} ${dim.pctA}%`
                        : `${dim.poleB} ${dim.pctB}%`;
                    return (
                      <div key={key} className="text-xs">
                        <div className="flex items-center justify-between text-[#5B4F70] mb-1">
                          <span className="font-medium text-[#231A35] tabular-nums">
                            {dominantLabel}
                          </span>
                          <span className="text-[#9C90B2] tabular-nums">
                            {dim.poleA}/{dim.poleB}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#EFE9F7] overflow-hidden flex">
                          {dim.isTie ? (
                            <>
                              <div className="h-full bg-[#8F82A6]" style={{ width: '50%' }} />
                              <div className="h-full bg-[#D45588]" style={{ width: '50%' }} />
                            </>
                          ) : dim.dominant === dim.poleA ? (
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${dim.pctA}%`, backgroundColor: group.accentHex }}
                            />
                          ) : (
                            <>
                              <div style={{ width: `${100 - dim.pctB}%` }} />
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${dim.pctB}%`, backgroundColor: group.accentHex }}
                              />
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={deleteTargetId !== null}
        title="ต้องการลบผลลัพธ์นี้หรือไม่?"
        description="รายการนี้จะถูกลบออกจากประวัติในเบราว์เซอร์ของคุณอย่างถาวร"
        confirmLabel="ลบรายการ"
        destructive
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) onDeleteItem(deleteTargetId);
          setDeleteTargetId(null);
        }}
      />

      <ConfirmModal
        open={showClearAll}
        title="ต้องการล้างประวัติทั้งหมดหรือไม่?"
        description={`ประวัติการทดสอบทั้ง ${history.length} รายการจะถูกลบออกจากเบราว์เซอร์ของคุณอย่างถาวร`}
        confirmLabel="ล้างทั้งหมด"
        destructive
        onCancel={() => setShowClearAll(false)}
        onConfirm={() => {
          setShowClearAll(false);
          onClearAll();
        }}
      />
    </div>
  );
}
