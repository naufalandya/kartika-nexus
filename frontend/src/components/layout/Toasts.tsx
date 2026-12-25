import React from 'react';
import { CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import { useStore } from '../../lib/store';

const ICON = {
  ok: CheckCircle2,
  info: Info,
  danger: AlertTriangle,
};

export function Toasts() {
  const { toasts, dismissToast } = useStore();
  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-[min(22rem,calc(100vw-2rem))] no-print"
    >
      {toasts.map((t) => {
        const Icon = ICON[t.tone];
        return (
          <div
            key={t.id}
            className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-ink text-white shadow-pop animate-riseIn"
          >
            <Icon
              className={`w-4 h-4 mt-0.5 shrink-0 ${
                t.tone === 'ok' ? 'text-brand-100' : t.tone === 'danger' ? 'text-danger-100' : 'text-info-100'
              }`}
            />
            <p className="flex-1 text-base leading-snug">{t.text}</p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Tutup notifikasi"
              className="p-0.5 -mr-1 rounded text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
