import React, { useEffect, useId, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';

/**
 * The escape valve for long copy: the explanation exists, but it stays folded
 * until asked for. Keyboard reachable, Escape closes, labelled for AT.
 */
export function InfoDot({ title, body }: { title: string; body: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <span ref={wrap} className="relative inline-flex">
      <button
        type="button"
        aria-label={`Penjelasan: ${title}`}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center justify-center w-5 h-5 rounded-full text-ink-mute hover:text-ink hover:bg-canvas transition-colors duration-150"
      >
        <HelpCircle className="w-3.5 h-3.5" strokeWidth={2} />
      </button>

      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-40 w-64 p-3
                     rounded-xl bg-ink text-white shadow-pop animate-fadeIn text-left"
        >
          <span className="block text-xs font-semibold text-brand-100 mb-1">{title}</span>
          <span className="block text-xs leading-relaxed text-slate-200">{body}</span>
        </span>
      )}
    </span>
  );
}
