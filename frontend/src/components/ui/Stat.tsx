import React from 'react';
import { InfoDot } from './InfoDot';

type Tone = 'neutral' | 'ok' | 'warn' | 'danger' | 'info';

const RAIL: Record<Tone, string> = {
  neutral: 'bg-line-strong',
  ok: 'bg-brand-600',
  warn: 'bg-warn-600',
  danger: 'bg-danger-600',
  info: 'bg-info-600',
};

const NUMERAL: Record<Tone, string> = {
  neutral: 'text-ink',
  ok: 'text-ink',
  warn: 'text-ink',
  danger: 'text-danger-700',
  info: 'text-ink',
};

/**
 * One number, one unit, one optional footnote. A KPI tile that says three
 * things is no longer a KPI tile.
 */
export function Stat({
  label,
  value,
  unit,
  note,
  tone = 'neutral',
  help,
  onClick,
}: {
  label: string;
  value: string | number;
  unit?: string;
  note?: string;
  tone?: Tone;
  help?: { title: string; body: string };
  onClick?: () => void;
}) {
  /*
   * The whole tile is the click target, but the help popover has to stay
   * clickable too — so the navigation button stretches over the card with a
   * pseudo-element instead of wrapping it. Buttons never nest.
   */
  return (
    <div
      className={`card relative overflow-hidden pl-5 pr-4 py-4 ${
        onClick ? 'transition-shadow duration-150 hover:shadow-raise' : ''
      }`}
    >
      <span aria-hidden className={`absolute left-0 top-0 h-full w-[3px] rounded-l-2xl ${RAIL[tone]}`} />

      <div className="flex items-center gap-1">
        {onClick ? (
          <button
            type="button"
            onClick={onClick}
            className="eyebrow text-left before:absolute before:inset-0 before:content-['']"
          >
            {label}
          </button>
        ) : (
          <span className="eyebrow">{label}</span>
        )}
        {help && (
          <span className="relative z-10">
            <InfoDot title={help.title} body={help.body} />
          </span>
        )}
      </div>

      <div className="mt-2 flex items-baseline gap-1.5">
        <span className={`text-3xl font-bold tabular-nums tracking-[-0.02em] ${NUMERAL[tone]}`}>{value}</span>
        {unit && <span className="text-xs text-ink-mute font-medium">{unit}</span>}
      </div>
      {note && <p className="mt-1 text-xs text-ink-mute line-clamp-1">{note}</p>}
    </div>
  );
}
