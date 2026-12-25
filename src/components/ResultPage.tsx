import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  Copy,
  Download,
  Heart,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import { MBTI_GROUPS, PERSONALITIES } from '@/src/data/personalities';
import { DIMENSION_META } from '@/src/data/questions';
import { DimensionKey, MBTICode, TestResultRecord } from '@/src/types/mbti';
import {
  buildResultShareText,
  buildShareUrl,
  copyTextToClipboard,
  downloadResultAsPng,
} from '@/src/utils/export';
import { formatThaiDateTime, getUncertaintySummary } from '@/src/utils/scoring';
import { SafeImage } from './SafeImage';
import { ShareModal } from './ShareModal';

interface ResultPageProps {
  result: TestResultRecord;
  onRetake: () => void;
  onViewType: (code: MBTICode) => void;
  onViewAllTypes: () => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const DIMENSION_ORDER: DimensionKey[] = ['EI', 'SN', 'TF', 'JP'];

export function ResultPage({
  result,
  onRetake,
  onViewType,
  onViewAllTypes,
  onNotify,
}: ResultPageProps) {
  const [activeCode, setActiveCode] = useState<MBTICode>(result.code);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    setActiveCode(result.code);
  }, [result.id, result.code]);

  const profile = PERSONALITIES[activeCode];
  const group = MBTI_GROUPS[profile.group];
  const uncertainty = getUncertaintySummary(result);
  const shareText = buildResultShareText(result, activeCode);
  const shareUrl = buildShareUrl(activeCode);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(shareText);
    if (ok) {
      setCopied(true);
      onNotify('คัดลอกผลลัพธ์ไปยังคลิปบอร์ดแล้ว', 'success');
      setTimeout(() => setCopied(false), 2000);
    } else {
      onNotify('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาลองผ่านปุ่มแชร์', 'error');
    }
  };

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      await downloadResultAsPng(result, activeCode);
      onNotify(`บันทึกรูปภาพผลลัพธ์ ${activeCode} เรียบร้อยแล้ว`, 'success');
    } catch {
      onNotify('ไม่สามารถสร้างรูปภาพได้ กรุณาลองพิมพ์เป็น PDF แทน', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto py-4 md:py-8 pb-12 space-y-8 animate-fade-in">
      {/* Hero Result Card */}
      <section className="print-card bg-white rounded-3xl border border-[#E7DFF2] overflow-hidden shadow-sm shadow-[#3B2667]/6">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#6A5D82]">
                <span className="font-medium" style={{ color: group.textHex }}>
                  {group.nameEn} · {group.nameTh}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatThaiDateTime(result.createdAt)}</span>
                {result.nickname && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#231A35] font-medium">ของ {result.nickname}</span>
                  </>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-[#231A35]">
                  {result.hasTie ? result.rawPattern : activeCode}
                </h1>
                {result.hasTie && (
                  <span className="text-sm font-medium text-[#A63364]">
                    (กำลังดูประเภท {activeCode})
                  </span>
                )}
              </div>

              <p className="mt-2 font-display text-xl sm:text-2xl font-semibold" style={{ color: group.accentHex }}>
                {profile.titleEn}
              </p>
              <p className="text-base font-medium text-[#463A5E] mt-0.5">{profile.titleTh}</p>

              <p className="mt-5 text-sm sm:text-base text-[#5B4F70] leading-relaxed">
                “{profile.motto}”
              </p>

              <p className="mt-3 text-sm text-[#6E6285] leading-relaxed">
                {profile.shortSummary}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#615577]">
                {profile.traits.map((trait, idx) => (
                  <span key={trait} className="inline-flex items-center gap-3">
                    {idx > 0 && (
                      <span className="text-[#C6B9DC]" aria-hidden="true">
                        ·
                      </span>
                    )}
                    <span>{trait}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap gap-2.5 no-print">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={downloading}
                className="min-h-[44px] px-5 rounded-xl bg-[#6D4AFF] hover:bg-[#5935E8] disabled:opacity-60 text-white text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{downloading ? 'กำลังสร้างรูป...' : 'ดาวน์โหลด PNG'}</span>
              </button>

              <button
                type="button"
                onClick={handlePrintPdf}
                className="min-h-[44px] px-4 rounded-xl bg-[#F4EFFA] hover:bg-[#EAE1F5] text-[#3B3052] text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>บันทึก PDF</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[44px] px-4 rounded-xl bg-[#F4EFFA] hover:bg-[#EAE1F5] text-[#3B3052] text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-[#6D4AFF]" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอกผล'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="min-h-[44px] px-4 rounded-xl bg-[#FCEBF2] hover:bg-[#F8DAE8] text-[#A63364] text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>แชร์ผลลัพธ์</span>
              </button>
            </div>
          </div>

          <div
            className="lg:col-span-5 aspect-[4/3] lg:aspect-auto relative overflow-hidden"
            style={{ backgroundColor: group.softBg }}
          >
            <SafeImage
              src={group.image}
              alt={`ภาพประกอบกลุ่ม ${group.nameEn} (${group.nameTh}) สำหรับ ${activeCode}`}
              fallbackLabel={`${activeCode} · ${profile.titleEn}`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Uncertainty / Tie Explanation Banner (explicitly required by spec!) */}
      <section
        className={`print-card rounded-2xl p-5 sm:p-6 border ${
          result.uncertaintyLevel === 'clear'
            ? 'bg-[#F5F1FC] border-[#E2D8F2]'
            : 'bg-[#FDF1F6] border-[#F4CFE0]'
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div className="shrink-0 mt-0.5">
            {result.uncertaintyLevel === 'clear' ? (
              <Sparkles className="w-5 h-5 text-[#6D4AFF]" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-[#C4426D]" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2
              className={`font-display text-base font-semibold ${
                result.uncertaintyLevel === 'clear' ? 'text-[#2E2054]' : 'text-[#84244E]'
              }`}
            >
              ระดับความชัดเจนของผลลัพธ์: {uncertainty.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5B4F70]">
              {uncertainty.description}
            </p>

            {result.candidateCodes.length > 1 && (
              <div className="mt-4 pt-4 border-t border-[#F4CFE0] no-print">
                <p className="text-xs font-medium text-[#84244E] mb-2.5">
                  สลับเปรียบเทียบบุคลิกภาพที่มีคะแนนเท่ากัน:
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.candidateCodes.map((code) => {
                    const p = PERSONALITIES[code];
                    const selected = activeCode === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setActiveCode(code)}
                        className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#C4426D] text-white'
                            : 'bg-white text-[#84244E] border border-[#EFC2D6] hover:bg-[#FCE6F0]'
                        }`}
                      >
                        {code} · {p.titleTh}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4 Dimension Score Breakdown Bars */}
      <section className="print-card bg-white rounded-3xl border border-[#E7DFF2] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#231A35]">
            คะแนนรายละเอียดทั้ง 4 มิติ
          </h2>
          <span className="text-xs text-[#7A6D92] tabular-nums">
            คะแนนเต็มมิติละ 48 (จากทั้งหมด {result.totalQuestions} ข้อ)
          </span>
        </div>

        <div className="mt-6 space-y-6">
          {DIMENSION_ORDER.map((key) => {
            const dim = result.dimensions[key];
            const meta = DIMENSION_META[key];
            const leftWin = dim.dominant === dim.poleA;
            const rightWin = dim.dominant === dim.poleB;
            const uncertain = dim.isTie || dim.isBorderline;

            return (
              <div key={key}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-sm font-semibold text-[#231A35]">
                      {meta.titleTh}
                    </span>
                    <span className="text-xs text-[#8F82A6]">
                      {meta.poleA} / {meta.poleB}
                    </span>
                  </div>
                  {uncertain && (
                    <span className="text-xs font-medium text-[#B84476]">
                      {dim.isTie ? 'คะแนนเท่ากัน (50% / 50%)' : 'คะแนนใกล้เคียง — ไม่แน่นอนสูง'}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5 gap-3">
                  <span className={`${leftWin ? 'font-semibold text-[#231A35]' : 'text-[#7A6D92]'}`}>
                    {meta.labelA} · <span className="tabular-nums">{dim.pctA}%</span>{' '}
                    <span className="text-xs text-[#9C90B2] tabular-nums">
                      ({dim.scoreA}/{dim.maxScore})
                    </span>
                  </span>
                  <span
                    className={`text-right ${rightWin ? 'font-semibold text-[#231A35]' : 'text-[#7A6D92]'}`}
                  >
                    <span className="text-xs text-[#9C90B2] tabular-nums">
                      ({dim.scoreB}/{dim.maxScore})
                    </span>{' '}
                    <span className="tabular-nums">{dim.pctB}%</span> · {meta.labelB}
                  </span>
                </div>

                {/* Diverging Bar */}
                <div className="relative h-3.5 w-full rounded-full bg-[#EFE9F7] overflow-hidden flex">
                  {dim.isTie ? (
                    <>
                      <div className="h-full bg-[#8F82A6]" style={{ width: '49.5%' }} />
                      <div className="h-full bg-white" style={{ width: '1%' }} />
                      <div className="h-full bg-[#D45588]" style={{ width: '49.5%' }} />
                    </>
                  ) : leftWin ? (
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${dim.pctA}%`,
                        backgroundColor: group.accentHex,
                      }}
                    />
                  ) : (
                    <>
                      <div style={{ width: `${100 - dim.pctB}%` }} />
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${dim.pctB}%`,
                          backgroundColor: group.accentHex,
                        }}
                      />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Detailed Description */}
      <section className="print-card bg-white rounded-3xl border border-[#E7DFF2] p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-[#231A35]">
          คำอธิบายบุคลิกภาพโดยละเอียด
        </h2>
        <p className="mt-4 text-sm sm:text-base text-[#463A5E] leading-[1.85]">
          {profile.description}
        </p>
      </section>

      {/* Strengths & Weaknesses */}
      <section className="grid md:grid-cols-2 gap-6">
        <div className="print-card bg-white rounded-3xl border border-[#E7DFF2] p-6 sm:p-7">
          <h3 className="font-display text-lg font-bold text-[#231A35]">จุดแข็ง (Strengths)</h3>
          <ul className="mt-4 space-y-3">
            {profile.strengths.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-[#463A5E] leading-relaxed">
                <span
                  className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: group.accentHex }}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="print-card bg-white rounded-3xl border border-[#E7DFF2] p-6 sm:p-7">
          <h3 className="font-display text-lg font-bold text-[#231A35]">
            จุดอ่อนที่ควรระวัง (Weaknesses)
          </h3>
          <ul className="mt-4 space-y-3">
            {profile.weaknesses.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-[#463A5E] leading-relaxed">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 bg-[#D45588]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Social, Work, Relationships */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="print-card bg-white rounded-3xl border border-[#E7DFF2] p-6">
          <Users className="w-5 h-5 text-[#6D4AFF]" strokeWidth={1.75} />
          <h3 className="mt-3 font-display text-base font-bold text-[#231A35]">รูปแบบการเข้าสังคม</h3>
          <p className="mt-2.5 text-sm text-[#5B4F70] leading-relaxed">{profile.socialStyle}</p>
        </div>

        <div className="print-card bg-white rounded-3xl border border-[#E7DFF2] p-6">
          <Briefcase className="w-5 h-5 text-[#6D4AFF]" strokeWidth={1.75} />
          <h3 className="mt-3 font-display text-base font-bold text-[#231A35]">รูปแบบการทำงาน</h3>
          <p className="mt-2.5 text-sm text-[#5B4F70] leading-relaxed">{profile.workStyle}</p>
        </div>

        <div className="print-card bg-white rounded-3xl border border-[#E7DFF2] p-6">
          <Heart className="w-5 h-5 text-[#D45588]" strokeWidth={1.75} />
          <h3 className="mt-3 font-display text-base font-bold text-[#231A35]">ความสัมพันธ์กับผู้อื่น</h3>
          <p className="mt-2.5 text-sm text-[#5B4F70] leading-relaxed">{profile.relationships}</p>
        </div>
      </section>

      {/* Careers & Growth Tips */}
      <section className="grid md:grid-cols-2 gap-6">
        <div className="print-card bg-white rounded-3xl border border-[#E7DFF2] p-6 sm:p-7">
          <h3 className="font-display text-lg font-bold text-[#231A35]">อาชีพที่อาจเหมาะสม</h3>
          <ul className="mt-4 divide-y divide-[#F2ECF8]">
            {profile.careers.map((career) => (
              <li key={career} className="py-2.5 text-sm text-[#463A5E]">
                {career}
              </li>
            ))}
          </ul>
        </div>

        <div className="print-card bg-white rounded-3xl border border-[#E7DFF2] p-6 sm:p-7">
          <h3 className="font-display text-lg font-bold text-[#231A35]">คำแนะนำในการพัฒนาตนเอง</h3>
          <ol className="mt-4 space-y-3.5">
            {profile.growthTips.map((tip, idx) => (
              <li key={tip} className="flex items-start gap-3 text-sm text-[#463A5E] leading-relaxed">
                <span className="font-display text-xs font-bold text-[#6D4AFF] tabular-nums mt-0.5 shrink-0">
                  0{idx + 1}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Compatible Types */}
      <section className="print-card bg-[#F7F3FC] rounded-3xl border border-[#E7DFF2] p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#231A35]">
              บุคลิกภาพที่มักเข้ากันได้ดี
            </h3>
            <p className="text-xs text-[#6A5D82] mt-1">
              คลิกเพื่อดูรายละเอียดและเปรียบเทียบกับประเภทของคุณ
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.compatibleWith.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onViewType(code)}
                className="min-h-[40px] px-4 rounded-xl bg-white border border-[#E2D8F0] hover:border-[#6D4AFF] text-sm font-semibold text-[#231A35] hover:text-[#6D4AFF] transition-colors cursor-pointer"
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 no-print">
        <button
          type="button"
          onClick={onRetake}
          className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-white border border-[#E2D8F0] hover:bg-[#F6F2FC] text-[#231A35] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Retake Test (ทำแบบทดสอบใหม่)</span>
        </button>

        <button
          type="button"
          onClick={onViewAllTypes}
          className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-[#6D4AFF] hover:bg-[#5935E8] text-white text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <BookOpen className="w-4 h-4" />
          <span>สำรวจ MBTI ทั้ง 16 ประเภท</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Share Modal */}
      <ShareModal
        open={shareOpen}
        shareText={shareText}
        shareUrl={shareUrl}
        title={`ผลทดสอบ MyPersonality: ${activeCode} (${profile.titleEn})`}
        onClose={() => setShareOpen(false)}
        onNotify={onNotify}
      />
    </div>
  );
}
