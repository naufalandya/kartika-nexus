import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Detail lives here, not on the card. Opening a drawer is how a dense page
 * stays readable: the list shows identity, the drawer shows everything else.
 */
export function Drawer({
  open,
  title,
  subtitle,
  onClose,
  footer,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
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
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <button
        type="button"
        aria-label="Tutup panel detail"
        onClick={onClose}
        className="absolute inset-0 bg-ink/25 animate-fadeIn"
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="relative w-full max-w-md bg-surface h-full shadow-pop flex flex-col animate-slideIn focus:outline-none"
      >
        <header className="flex items-start justify-between gap-3 px-5 py-4 border-b border-line">
          <div className="min-w-0">
            <h2 className="text-base font-semibold truncate">{title}</h2>
            {subtitle && <p className="text-xs text-ink-mute mt-0.5 truncate">{subtitle}</p>}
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

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">{children}</div>

        {footer && <footer className="px-5 py-4 border-t border-line bg-canvas">{footer}</footer>}
      </div>
    </div>
  );
}

/** Label + value row, the drawer's only layout primitive. */
export function DrawerRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="eyebrow mb-1">{label}</dt>
      <dd className="text-base text-ink-soft">{children}</dd>
    </div>
  );
}
