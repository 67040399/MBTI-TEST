import { useEffect, useState } from 'react';
import { Check, Copy, Link2, Share2, X } from 'lucide-react';
import { copyTextToClipboard } from '@/src/utils/export';

interface ShareModalProps {
  open: boolean;
  shareText: string;
  shareUrl: string;
  title: string;
  onClose: () => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

export function ShareModal({
  open,
  shareText,
  shareUrl,
  title,
  onClose,
  onNotify,
}: ShareModalProps) {
  const [copiedText, setCopiedText] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!open) {
      setCopiedText(false);
      setCopiedLink(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopySummary = async () => {
    const ok = await copyTextToClipboard(shareText);
    if (ok) {
      setCopiedText(true);
      onNotify('คัดลอกข้อความสรุปผลแล้ว', 'success');
      setTimeout(() => setCopiedText(false), 2000);
    } else {
      onNotify('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาคัดลอกข้อความด้วยตนเอง', 'error');
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      setCopiedLink(true);
      onNotify('คัดลอกลิงก์หน้าบุคลิกภาพแล้ว', 'success');
      setTimeout(() => setCopiedLink(false), 2000);
    } else {
      onNotify('ไม่สามารถคัดลอกลิงก์ได้', 'error');
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title,
        text: shareText,
        url: shareUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#231A35]/40 backdrop-blur-xs animate-fade-in no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-xl shadow-[#231A35]/15 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3
              id="share-modal-title"
              className="font-display text-lg font-semibold text-[#231A35]"
            >
              แชร์ผลลัพธ์ของคุณ
            </h3>
            <p className="text-sm text-[#6A5D82] mt-1">
              ส่งต่อผลบุคลิกภาพให้เพื่อนหรือบันทึกเก็บไว้ดูภายหลัง
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างแชร์"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6A5D82] hover:bg-[#F4EFFA] hover:text-[#231A35] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5">
          <label className="block text-xs font-medium text-[#6A5D82] mb-2">
            ข้อความสรุปผล
          </label>
          <textarea
            readOnly
            value={shareText}
            rows={6}
            className="w-full rounded-2xl bg-[#F8F5FC] border border-[#E5DDF2] p-3.5 text-sm text-[#231A35] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 resize-none"
          />
        </div>

        <div className="mt-4">
          <label className="block text-xs font-medium text-[#6A5D82] mb-2">
            ลิงก์ดูรายละเอียดบุคลิกภาพนี้
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 min-w-0 rounded-xl bg-[#F8F5FC] border border-[#E5DDF2] px-3.5 py-2.5 text-xs text-[#463A5E] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-[44px] px-4 py-2 text-sm font-medium rounded-xl bg-[#F2ECFA] text-[#4E2FD1] hover:bg-[#E7DDF7] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedLink ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
              <span>{copiedLink ? 'คัดลอกแล้ว' : 'คัดลอกลิงก์'}</span>
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleCopySummary}
            className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#6D4AFF] hover:bg-[#5935E8] text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            {copiedText ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedText ? 'คัดลอกข้อความแล้ว' : 'คัดลอกผลลัพธ์'}</span>
          </button>
          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#FCEBF2] hover:bg-[#F8DAE8] text-[#A63364] text-sm font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>แชร์ผ่านอุปกรณ์</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
