import { BookOpen, ClipboardList, History, Home } from 'lucide-react';
import { AppPage } from '@/src/types/mbti';

interface NavbarProps {
  currentPage: AppPage;
  hasProgress: boolean;
  onNavigate: (page: AppPage) => void;
  onStartTest: () => void;
}

const NAV_ITEMS: { id: AppPage; label: string; shortLabel: string }[] = [
  { id: 'home', label: 'หน้าแรก', shortLabel: 'หน้าแรก' },
  { id: 'quiz', label: 'แบบทดสอบ', shortLabel: 'ทดสอบ' },
  { id: 'types', label: '16 ประเภท', shortLabel: '16 ประเภท' },
  { id: 'history', label: 'ประวัติ', shortLabel: 'ประวัติ' },
];

export function Navbar({ currentPage, hasProgress, onNavigate, onStartTest }: NavbarProps) {
  const isNavActive = (id: AppPage) => {
    if (id === 'quiz' && currentPage === 'result') return false;
    return currentPage === id;
  };

  return (
    <>
      {/* Top bar: strict 3-zone contract */}
      <header className="sticky top-0 z-40 h-[56px] md:h-[68px] bg-[#FAF8FC]/90 backdrop-blur-md border-b border-[#E8E0F2] no-print">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single clean wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-lg md:text-xl font-bold tracking-tight text-[#231A35] hover:text-[#6D4AFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            MyPersonality
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav
            aria-label="เมนูหลัก"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#615577]"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#6D4AFF] font-semibold' : 'hover:text-[#231A35]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[2px] h-[2px] rounded-full bg-[#6D4AFF]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={onStartTest}
            className="min-h-[38px] md:min-h-[42px] px-4 md:px-5 py-2 text-xs md:text-sm font-medium text-white bg-[#6D4AFF] hover:bg-[#5935E8] active:scale-[0.98] rounded-xl transition-all shadow-sm shadow-[#6D4AFF]/20 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasProgress ? 'ทำต่อจากเดิม' : 'เริ่มทำแบบทดสอบ'}
          </button>
        </div>
      </header>

      {/* Mobile bottom tab bar: 60px tall (combined with 56px top bar = 116px <= 15% of mobile viewport) */}
      <nav
        aria-label="เมนูด้านล่าง"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/92 backdrop-blur-md border-t border-[#E8E0F2] pb-safe no-print"
      >
        <div className="grid grid-cols-4 h-[60px] items-center">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            const Icon =
              item.id === 'home'
                ? Home
                : item.id === 'quiz'
                  ? ClipboardList
                  : item.id === 'types'
                    ? BookOpen
                    : History;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-[#6D4AFF]' : 'text-[#6E6285]'
                }`}
              >
                <Icon className="w-[20px] h-[20px]" strokeWidth={active ? 2.2 : 1.75} />
                <span className="text-[11px] font-medium whitespace-nowrap">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
