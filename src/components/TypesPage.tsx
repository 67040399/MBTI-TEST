import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Briefcase, Heart, Search, Users, X } from 'lucide-react';
import {
  ALL_PERSONALITY_CODES,
  GROUP_ORDER,
  MBTI_GROUPS,
  PERSONALITIES,
} from '@/src/data/personalities';
import { MBTICode, MBTIGroupId } from '@/src/types/mbti';
import { SafeImage } from './SafeImage';

interface TypesPageProps {
  selectedCode: MBTICode | null;
  initialGroupFilter: MBTIGroupId | 'all';
  latestUserCode: MBTICode | null;
  onSelectCode: (code: MBTICode | null) => void;
  onGroupFilterChange: (group: MBTIGroupId | 'all') => void;
  onStartTest: () => void;
}

export function TypesPage({
  selectedCode,
  initialGroupFilter,
  latestUserCode,
  onSelectCode,
  onGroupFilterChange,
  onStartTest,
}: TypesPageProps) {
  const [groupFilter, setGroupFilter] = useState<MBTIGroupId | 'all'>(initialGroupFilter);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setGroupFilter(initialGroupFilter);
  }, [initialGroupFilter]);

  const handleFilterClick = (filter: MBTIGroupId | 'all') => {
    setGroupFilter(filter);
    onGroupFilterChange(filter);
  };

  const filteredCodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_PERSONALITY_CODES.filter((code) => {
      const profile = PERSONALITIES[code];
      if (groupFilter !== 'all' && profile.group !== groupFilter) return false;
      if (!q) return true;
      return (
        profile.code.toLowerCase().includes(q) ||
        profile.titleEn.toLowerCase().includes(q) ||
        profile.titleTh.toLowerCase().includes(q) ||
        profile.shortSummary.toLowerCase().includes(q)
      );
    });
  }, [groupFilter, searchQuery]);

  // Detail View when a type is selected
  if (selectedCode) {
    const profile = PERSONALITIES[selectedCode];
    const group = MBTI_GROUPS[profile.group];
    const isMine = latestUserCode === selectedCode;

    return (
      <div className="max-w-4xl mx-auto py-4 md:py-8 pb-12 space-y-6 animate-fade-in">
        <button
          type="button"
          onClick={() => onSelectCode(null)}
          className="min-h-[42px] px-4 rounded-xl bg-white border border-[#E7DFF2] hover:bg-[#F5F0FC] text-sm font-medium text-[#463A5E] inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับไปดูทั้งหมด 16 ประเภท</span>
        </button>

        {/* Detail Hero */}
        <section className="bg-white rounded-3xl border border-[#E7DFF2] overflow-hidden shadow-sm shadow-[#3B2667]/6">
          <div className="grid md:grid-cols-12 items-stretch">
            <div className="md:col-span-7 p-6 sm:p-9 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm">
                <span className="font-semibold" style={{ color: group.textHex }}>
                  {group.nameEn} · {group.nameTh}
                </span>
                {isMine && (
                  <>
                    <span className="text-[#C6B9DC]" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-semibold text-[#6D4AFF]">ผลล่าสุดของคุณ</span>
                  </>
                )}
              </div>

              <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-[#231A35] tracking-tight">
                {profile.code}
              </h1>
              <p className="mt-1.5 font-display text-xl font-semibold" style={{ color: group.accentHex }}>
                {profile.titleEn}
              </p>
              <p className="text-base font-medium text-[#463A5E]">{profile.titleTh}</p>

              <p className="mt-4 text-sm sm:text-base text-[#5B4F70] leading-relaxed">
                “{profile.motto}”
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#6A5D82]">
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

            <div className="md:col-span-5 aspect-[4/3] md:aspect-auto" style={{ backgroundColor: group.softBg }}>
              <SafeImage
                src={group.image}
                alt={`ภาพประกอบกลุ่ม ${group.nameEn} สำหรับ ${profile.code}`}
                fallbackLabel={`${profile.code} · ${profile.titleEn}`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Description */}
        <section className="bg-white rounded-3xl border border-[#E7DFF2] p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-[#231A35]">ลักษณะบุคลิกภาพโดยรวม</h2>
          <p className="mt-3 text-sm sm:text-base text-[#463A5E] leading-[1.85]">
            {profile.description}
          </p>
        </section>

        {/* Strengths & Weaknesses */}
        <section className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-[#E7DFF2] p-6">
            <h3 className="font-display text-base font-bold text-[#231A35]">จุดแข็ง (Strengths)</h3>
            <ul className="mt-4 space-y-2.5">
              {profile.strengths.map((s) => (
                <li key={s} className="flex items-start gap-2.5 text-sm text-[#463A5E] leading-relaxed">
                  <span
                    className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: group.accentHex }}
                  />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-3xl border border-[#E7DFF2] p-6">
            <h3 className="font-display text-base font-bold text-[#231A35]">จุดอ่อน (Weaknesses)</h3>
            <ul className="mt-4 space-y-2.5">
              {profile.weaknesses.map((w) => (
                <li key={w} className="flex items-start gap-2.5 text-sm text-[#463A5E] leading-relaxed">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 bg-[#D45588]" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Styles */}
        <section className="grid md:grid-cols-3 gap-5">
          <div className="bg-white rounded-3xl border border-[#E7DFF2] p-6">
            <Users className="w-5 h-5 text-[#6D4AFF]" strokeWidth={1.75} />
            <h3 className="mt-3 font-display text-base font-bold text-[#231A35]">การเข้าสังคม</h3>
            <p className="mt-2 text-sm text-[#5B4F70] leading-relaxed">{profile.socialStyle}</p>
          </div>
          <div className="bg-white rounded-3xl border border-[#E7DFF2] p-6">
            <Briefcase className="w-5 h-5 text-[#6D4AFF]" strokeWidth={1.75} />
            <h3 className="mt-3 font-display text-base font-bold text-[#231A35]">การทำงาน</h3>
            <p className="mt-2 text-sm text-[#5B4F70] leading-relaxed">{profile.workStyle}</p>
          </div>
          <div className="bg-white rounded-3xl border border-[#E7DFF2] p-6">
            <Heart className="w-5 h-5 text-[#D45588]" strokeWidth={1.75} />
            <h3 className="mt-3 font-display text-base font-bold text-[#231A35]">ความสัมพันธ์</h3>
            <p className="mt-2 text-sm text-[#5B4F70] leading-relaxed">{profile.relationships}</p>
          </div>
        </section>

        {/* Careers & Growth */}
        <section className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-[#E7DFF2] p-6">
            <h3 className="font-display text-base font-bold text-[#231A35]">อาชีพที่อาจเหมาะสม</h3>
            <ul className="mt-3 divide-y divide-[#F2ECF8]">
              {profile.careers.map((career) => (
                <li key={career} className="py-2.5 text-sm text-[#463A5E]">
                  {career}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-white rounded-3xl border border-[#E7DFF2] p-6">
            <h3 className="font-display text-base font-bold text-[#231A35]">แนวทางการพัฒนาตนเอง</h3>
            <ol className="mt-3 space-y-3">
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

        {/* Compatible + CTA */}
        <section className="bg-[#F6F2FC] rounded-3xl border border-[#E7DFF2] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#231A35]">ประเภทที่มักเข้ากันได้ดีกับ {profile.code}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {profile.compatibleWith.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSelectCode(code)}
                  className="min-h-[38px] px-3.5 rounded-xl bg-white border border-[#E2D8F0] hover:border-[#6D4AFF] text-xs font-semibold text-[#231A35] hover:text-[#6D4AFF] transition-colors cursor-pointer"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={onStartTest}
            className="min-h-[46px] px-5 rounded-xl bg-[#6D4AFF] hover:bg-[#5935E8] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            ทำแบบทดสอบค้นหาตัวตน
          </button>
        </section>
      </div>
    );
  }

  // Directory Grid View
  return (
    <div className="py-4 md:py-8 pb-12 space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#231A35] tracking-tight">
            บุคลิกภาพ MBTI ทั้ง 16 ประเภท
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#615577] leading-relaxed">
            เลือกดูคำอธิบาย จุดแข็ง จุดอ่อน และแนวทางการทำงานของทุกประเภทได้ตามต้องการ
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#8F82A6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหา เช่น INFP, นักวางแผน..."
            className="w-full min-h-[44px] pl-10 pr-9 rounded-xl bg-white border border-[#E2D8F0] text-sm text-[#231A35] placeholder:text-[#9C90B2] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 focus:border-[#6D4AFF]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="ล้างคำค้นหา"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#8F82A6] hover:text-[#231A35] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Group Filter Segmented Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => handleFilterClick('all')}
          className={`min-h-[42px] px-4 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            groupFilter === 'all'
              ? 'bg-[#231A35] text-white'
              : 'bg-white text-[#5B4F70] border border-[#E7DFF2] hover:bg-[#F5F0FC]'
          }`}
        >
          ทั้งหมด (16)
        </button>
        {GROUP_ORDER.map((id) => {
          const g = MBTI_GROUPS[id];
          const active = groupFilter === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleFilterClick(id)}
              className={`min-h-[42px] px-4 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'text-white'
                  : 'bg-white text-[#5B4F70] border border-[#E7DFF2] hover:bg-[#F5F0FC]'
              }`}
              style={active ? { backgroundColor: g.accentHex } : undefined}
            >
              {g.nameEn} · {g.nameTh} (4)
            </button>
          );
        })}
      </div>

      {/* Empty Search State */}
      {filteredCodes.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E7DFF2] p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#231A35]">
            ไม่พบประเภทบุคลิกภาพที่ตรงกับ “{searchQuery}”
          </p>
          <p className="mt-1.5 text-sm text-[#6A5D82]">
            ลองค้นหาด้วยรหัส 4 ตัวอักษร เช่น ENFP, ISTJ หรือกดล้างตัวกรอง
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              handleFilterClick('all');
            }}
            className="mt-5 min-h-[44px] px-5 rounded-xl bg-[#F4EFFA] hover:bg-[#EAE1F5] text-sm font-medium text-[#463A5E] transition-colors cursor-pointer"
          >
            แสดงทั้งหมด 16 ประเภท
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredCodes.map((code) => {
            const p = PERSONALITIES[code];
            const g = MBTI_GROUPS[p.group];
            const isMine = latestUserCode === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onSelectCode(code)}
                className="group text-left bg-white rounded-3xl border border-[#E7DFF2] p-5 flex flex-col transition-all duration-200 hover:shadow-md hover:shadow-[#3B2667]/6 hover:-translate-y-0.5 hover:border-[#D4C4EC] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium" style={{ color: g.textHex }}>
                    {g.nameEn}
                  </span>
                  {isMine && <span className="font-semibold text-[#6D4AFF]">ผลของคุณ</span>}
                </div>

                <h2 className="mt-2 font-display text-2xl font-bold text-[#231A35] group-hover:text-[#6D4AFF] transition-colors">
                  {p.code}
                </h2>
                <p className="text-sm font-semibold mt-0.5" style={{ color: g.accentHex }}>
                  {p.titleEn}
                </p>
                <p className="text-xs font-medium text-[#5B4F70]">{p.titleTh}</p>

                <p className="mt-3 text-sm text-[#6E6285] leading-relaxed flex-1">
                  {p.shortSummary}
                </p>

                <div className="mt-4 pt-3 border-t border-[#F2ECF8] flex items-center justify-between text-xs text-[#6D4AFF] font-medium">
                  <span>อ่านรายละเอียด</span>
                  <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
