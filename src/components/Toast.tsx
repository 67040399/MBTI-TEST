import { Check, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const toneClass =
    toast.tone === 'error'
      ? 'bg-[#3D1D2C] text-white'
      : toast.tone === 'info'
        ? 'bg-[#2E2444] text-white'
        : 'bg-[#231A35] text-white';

  return (
    <div
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 no-print animate-slide-up px-4 w-full max-w-md pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div
        className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl shadow-lg shadow-[#231A35]/15 ${toneClass}`}
      >
        <span className="shrink-0">
          {toast.tone === 'info' ? (
            <Info className="w-4 h-4 text-[#D9C7FF]" />
          ) : (
            <Check className="w-4 h-4 text-[#F3A8C8]" />
          )}
        </span>
        <span className="text-sm font-medium flex-1 leading-snug">{toast.text}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="ปิดการแจ้งเตือน"
          className="p-1 rounded-lg hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
