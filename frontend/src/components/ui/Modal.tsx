import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function Modal({
  open,
  title,
  hint,
  onClose,
  children,
  width = 'max-w-xl',
}: {
  open: boolean;
  title: string;
  hint?: string;
  onClose: () => void;
  children: React.ReactNode;
  width?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto no-print">
      <button type="button" aria-label="Tutup" onClick={onClose} className="fixed inset-0 bg-ink/25 animate-fadeIn" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative w-full ${width} my-auto bg-surface rounded-2xl border border-line shadow-pop animate-riseIn focus:outline-none`}
      >
        <header className="flex items-start justify-between gap-3 px-5 sm:px-6 py-4 border-b border-line">
          <div className="min-w-0">
            <h2 className="text-base font-semibold">{title}</h2>
            {hint && <p className="text-xs text-ink-mute mt-0.5">{hint}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-1.5 -mr-1.5 rounded-lg text-ink-mute hover:text-ink hover:bg-canvas transition-colors duration-150"
          >
            <X className="w-5 h-5" />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
