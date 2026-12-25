import { ArrowRight, RotateCcw } from 'lucide-react';
import { GROUP_ORDER, MBTI_GROUPS } from '@/src/data/personalities';
import { DIMENSION_META, HERO_IMAGE, TOTAL_QUESTIONS } from '@/src/data/questions';
import { DimensionKey, MBTICode, MBTIGroupId, QuizProgress } from '@/src/types/mbti';
import { SafeImage } from './SafeImage';

interface HomePageProps {
  nickname: string;
  onNicknameChange: (name: string) => void;
  savedProgress: QuizProgress | null;
  historyCount: number;
  onStartNew: () => void;
  onContinue: () => void;
  onExploreGroup: (group: MBTIGroupId | 'all') => void;
  onSelectType: (code: MBTICode) => void;
  onOpenHistory: () => void;
}

const DIMENSION_ORDER: DimensionKey[] = ['EI', 'SN', 'TF', 'JP'];

export function HomePage({
  nickname,
  onNicknameChange,
  savedProgress,
  historyCount,
  onStartNew,
  onContinue,
  onExploreGroup,
  onSelectType,
  onOpenHistory,
}: HomePageProps) {
  const answeredCount = savedProgress ? Object.keys(savedProgress.answers).length : 0;
  const hasResume = savedProgress !== null && answeredCount > 0 && answeredCount < TOTAL_QUESTIONS;

  return (
    <div className="space-y-16 md:space-y-24 pb-12">
      {/* Hero Split Section */}
      <section className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch pt-4 md:pt-8 animate-fade-in">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-sm font-medium text-[#6D4AFF] tracking-normal">
            MyPersonality · แบบทดสอบบุคลิกภาพ MBTI
          </p>

          <h1
            className="mt-4 font-display text-[clamp(2.1rem,4.2vw,3.5rem)] font-bold leading-[1.18] tracking-tight text-[#231A35]"
            style={{ textWrap: 'balance' }}
          >
            ค้นพบตัวตนที่แท้จริงของคุณ
          </h1>

          <p className="mt-5 text-base md:text-[17px] leading-[1.75] text-[#5B4F70] max-w-xl">
            แบบทดสอบ MBTI (Myers-Briggs Type Indicator) ช่วยให้คุณเข้าใจรูปแบบการรับพลังงาน
            การมองโลก การตัดสินใจ และการใช้ชีวิต เพื่อรู้จักจุดแข็ง แนวทางการทำงาน
            และความสัมพันธ์ที่เหมาะกับตัวเองมากยิ่งขึ้น
          </p>

          {/* Optional Nickname Input + Start Test CTA */}
          <div className="mt-8 bg-white rounded-2xl p-4 sm:p-5 shadow-sm shadow-[#3B2667]/6 border border-[#E7DFF2]">
            <label
              htmlFor="home-nickname"
              className="block text-xs font-medium text-[#6A5D82] mb-2"
            >
              ชื่อเล่นของคุณ (ไม่บังคับ — ใช้แสดงในผลลัพธ์และการ์ดแชร์)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="home-nickname"
                type="text"
                maxLength={32}
                value={nickname}
                onChange={(e) => onNicknameChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (hasResume) onContinue();
                    else onStartNew();
                  }
                }}
                placeholder="เช่น มินต์, ภู, Alex"
                className="flex-1 min-w-0 min-h-[48px] px-4 rounded-xl bg-[#F8F5FC] border border-[#E2D8F0] text-sm text-[#231A35] placeholder:text-[#9C90B2] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 focus:border-[#6D4AFF] transition-colors"
              />
              <button
                type="button"
                onClick={hasResume ? onContinue : onStartNew}
                className="min-h-[48px] px-6 rounded-xl bg-[#6D4AFF] hover:bg-[#5935E8] active:scale-[0.98] text-white text-sm font-medium transition-all shadow-sm shadow-[#6D4AFF]/25 flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{hasResume ? `ทำต่อ (ข้อ ${answeredCount + 1})` : 'Start Test'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {hasResume && (
              <div className="mt-3 pt-3 border-t border-[#F0EAF7] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6A5D82]">
                <span>
                  คุณตอบไปแล้ว{' '}
                  <strong className="text-[#231A35] tabular-nums">
                    {answeredCount} / {TOTAL_QUESTIONS}
                  </strong>{' '}
                  ข้อ (บันทึกไว้ในเบราว์เซอร์)
                </span>
                <button
                  type="button"
                  onClick={onStartNew}
                  className="inline-flex items-center gap-1.5 font-medium text-[#6D4AFF] hover:text-[#5935E8] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>เริ่มทำใหม่ตั้งแต่ข้อ 1</span>
                </button>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6E6285]">
            <span>ประมวลผลบนเบราว์เซอร์ 100%</span>
            <span aria-hidden="true">·</span>
            <span>ไม่ต้องสมัครสมาชิก</span>
            {historyCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="text-[#6D4AFF] font-medium hover:underline cursor-pointer"
                >
                  ดูประวัติการทดสอบ ({historyCount})
                </button>
              </>
            )}
          </div>
        </div>

        {/* Hero Editorial Visual */}
        <div className="lg:col-span-6 flex">
          <div className="w-full rounded-3xl overflow-hidden bg-[#F2ECFA] shadow-md shadow-[#3B2667]/8 border border-[#E7DFF2] aspect-[16/10] lg:aspect-auto lg:min-h-[420px]">
            <SafeImage
              src={HERO_IMAGE}
              alt="ภาพประกอบศิลปะกระดาษโทนลาเวนเดอร์และชมพูอ่อนสื่อถึงการค้นพบตัวตน"
              fallbackLabel="MyPersonality — ค้นพบตัวตนของคุณ"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Full-width 4-column Quiet Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 border-y border-[#E7DFF2] py-7">
        <div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#231A35] tabular-nums">
            16
          </p>
          <p className="mt-1 text-sm text-[#615577]">ประเภทบุคลิกภาพทั้งหมด</p>
        </div>
        <div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#231A35] tabular-nums">
            {TOTAL_QUESTIONS}
          </p>
          <p className="mt-1 text-sm text-[#615577]">คำถามครบสมดุล 4 มิติ</p>
        </div>
        <div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#231A35] tabular-nums">
            5
          </p>
          <p className="mt-1 text-sm text-[#615577]">ระดับการประเมินที่ละเอียด</p>
        </div>
        <div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#231A35] tabular-nums">
            5–8 นาที
          </p>
          <p className="mt-1 text-sm text-[#615577]">บันทึกความคืบหน้าอัตโนมัติ</p>
        </div>
      </section>

      {/* 4 Dimensions Overview */}
      <section className="animate-slide-up">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#231A35] tracking-tight">
            4 มิติหลักที่ใช้ทำความเข้าใจตัวตน
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#615577] leading-relaxed">
            แบบทดสอบจะเปรียบเทียบแนวโน้มในแต่ละมิติอย่างเป็นกลาง (มิติละ 12 ข้อ)
            และแจ้งให้ทราบทันทีหากคะแนนของคุณใกล้เคียงหรือเท่ากัน
          </p>
        </div>

        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DIMENSION_ORDER.map((key, idx) => {
            const meta = DIMENSION_META[key];
            return (
              <div
                key={key}
                className="bg-white rounded-2xl p-6 border border-[#E7DFF2] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-xl font-bold text-[#6D4AFF] tabular-nums">
                    {meta.poleA} / {meta.poleB}
                  </span>
                  <span className="text-xs text-[#8F82A6] tabular-nums">0{idx + 1}</span>
                </div>
                <h3 className="mt-3 font-display text-base font-semibold text-[#231A35]">
                  {meta.titleTh}
                </h3>
                <p className="mt-1.5 text-xs text-[#7D6F96]">
                  {meta.labelEnA} · {meta.labelEnB}
                </p>
                <p className="mt-3 text-sm text-[#615577] leading-relaxed">{meta.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4 Groups / 16 Types Showcase */}
      <section className="animate-slide-up">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#231A35] tracking-tight">
              สำรวจบุคลิกภาพทั้ง 16 ประเภท
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#615577] leading-relaxed">
              แบ่งออกเป็น 4 กลุ่มหลักตามรูปแบบความคิดและการเชื่อมโยงกับโลก
              คลิกดูรายละเอียดของแต่ละประเภทได้ทันที
            </p>
          </div>
          <button
            type="button"
            onClick={() => onExploreGroup('all')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6D4AFF] hover:text-[#5935E8] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>ดูทั้งหมด 16 ประเภท</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {GROUP_ORDER.map((groupId) => {
            const group = MBTI_GROUPS[groupId];
            return (
              <article
                key={groupId}
                className="group bg-white rounded-3xl overflow-hidden border border-[#E7DFF2] flex flex-col transition-all duration-200 hover:shadow-md hover:shadow-[#3B2667]/6 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => onExploreGroup(groupId)}
                  className="block w-full aspect-[4/3] overflow-hidden bg-[#F4EFFA] cursor-pointer"
                >
                  <SafeImage
                    src={group.image}
                    alt={`ภาพประกอบกลุ่ม ${group.nameEn} (${group.nameTh})`}
                    fallbackLabel={`${group.nameEn} · ${group.nameTh}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
                <div className="p-5 flex-1 flex flex-col">
                  <button
                    type="button"
                    onClick={() => onExploreGroup(groupId)}
                    className="text-left cursor-pointer"
                  >
                    <h3 className="font-display text-lg font-semibold text-[#231A35] group-hover:text-[#6D4AFF] transition-colors">
                      {group.nameEn}
                    </h3>
                    <p className="text-xs font-medium mt-0.5" style={{ color: group.textHex }}>
                      {group.nameTh}
                    </p>
                  </button>
                  <p className="mt-2.5 text-sm text-[#615577] leading-relaxed flex-1">
                    {group.tagline}
                  </p>
                  <div className="mt-4 pt-4 border-t border-[#F0EAF7] grid grid-cols-2 gap-2">
                    {group.codes.map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onSelectType(code)}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                        style={{
                          backgroundColor: group.softBg,
                          color: group.textHex,
                        }}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Quiet Bottom CTA */}
      <section className="rounded-3xl bg-gradient-to-br from-[#F2ECFA] via-[#F9F5FD] to-[#FCECF3] border border-[#E7DFF2] p-8 sm:p-12 text-center">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#231A35]">
          พร้อมรู้จักตัวเองมากขึ้นแล้วหรือยัง?
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#5B4F70] max-w-xl mx-auto leading-relaxed">
          ใช้เวลาเพียงไม่กี่นาที ตอบตามความรู้สึกที่เกิดขึ้นจริงในชีวิตประจำวัน
          ไม่มีคำตอบที่ถูกหรือผิด
        </p>
        <button
          type="button"
          onClick={hasResume ? onContinue : onStartNew}
          className="mt-7 min-h-[50px] px-8 rounded-xl bg-[#6D4AFF] hover:bg-[#5935E8] active:scale-[0.98] text-white text-sm sm:text-base font-medium transition-all shadow-sm shadow-[#6D4AFF]/25 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <span>{hasResume ? 'ทำแบบทดสอบต่อ' : 'เริ่มทำแบบทดสอบเลย'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
}
