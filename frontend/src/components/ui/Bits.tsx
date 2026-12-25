import React, { useId, useState } from 'react';
import { ChevronDown, Inbox, Loader2 } from 'lucide-react';

/* --- Segmented control: 2–4 mutually exclusive views ---------------------- */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex p-1 rounded-xl bg-canvas border border-line">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`px-3 min-h-[2rem] rounded-lg text-base font-medium transition-colors duration-150 ${
              active ? 'bg-surface text-ink shadow-card' : 'text-ink-mute hover:text-ink'
            }`}
          >
            {o.label}
            {typeof o.count === 'number' && (
              <span className={`ml-1.5 tabular-nums text-xs ${active ? 'text-ink-mute' : 'text-ink-mute'}`}>
                {o.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* --- Disclosure: everything long and optional ----------------------------- */
export function Disclosure({
  summary,
  children,
  defaultOpen = false,
}: {
  summary: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <div className="rounded-xl border border-line overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-base font-medium text-ink-soft hover:text-ink hover:bg-canvas transition-colors duration-150"
      >
        <span className="text-left">{summary}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-ink-mute transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div id={id} className="px-4 pb-4 pt-1 border-t border-line animate-fadeIn">
          {children}
        </div>
      )}
    </div>
  );
}

/* --- Empty state ---------------------------------------------------------- */
export function Empty({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-canvas border border-line text-ink-mute mb-3">
        <Inbox className="w-5 h-5" />
      </span>
      <p className="text-base font-semibold text-ink">{title}</p>
      {hint && <p className="text-base text-ink-mute mt-1 max-w-sm">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* --- Inline spinner ------------------------------------------------------- */
export function Spinner({ className = 'w-4 h-4' }: { className?: string }) {
  return <Loader2 className={`${className} animate-spin`} aria-hidden />;
}

/* --- Live / demo origin badge -------------------------------------------- */
export function OriginBadge({ origin }: { origin: 'live' | 'demo' }) {
  const live = origin === 'live';
  const text = live ? 'Data langsung' : 'Mode contoh — backend tidak merespons';

  return (
    // Narrow screens keep the dot and drop the words; the title still reads it out.
    <span className={`chip ${live ? 'chip-ok' : 'chip-warn'}`} title={text}>
      <span className={`dot ${live ? 'bg-brand-600 animate-softPulse' : 'bg-warn-600'}`} />
      <span className="hidden sm:inline">{live ? 'Data langsung' : 'Mode contoh'}</span>
      <span className="sr-only sm:hidden">{text}</span>
    </span>
  );
}

/* --- Severity / status chip ---------------------------------------------- */
export function StatusChip({ tone, children }: { tone: string; children: React.ReactNode }) {
  return <span className={`chip ${tone}`}>{children}</span>;
}
