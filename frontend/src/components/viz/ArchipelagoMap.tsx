import React from 'react';
import { KODAM_NODES, NATIONAL } from '../../lib/data';
import type { SectorThreat } from '../../lib/types';

/* Island silhouettes on a 1000 x 420 canvas. */
const ISLANDS = [
  'M45,55 L85,65 L135,115 L185,165 L225,220 L245,265 L215,280 L175,245 L125,185 L75,125 L40,75 Z',
  'M245,295 L295,292 L355,302 L415,308 L455,315 L450,332 L390,328 L330,322 L270,316 L240,308 Z',
  'M325,135 L385,120 L455,95 L505,125 L515,175 L490,225 L455,245 L395,242 L345,225 L320,185 Z',
  'M555,140 L635,125 L645,142 L585,158 L595,185 L635,182 L635,198 L595,205 L615,255 L598,268 L575,228 L555,268 L538,262 L552,195 Z',
  'M695,135 L725,125 L732,175 L705,185 Z',
  'M775,185 L825,172 L855,195 L955,205 L965,295 L915,305 L895,275 L835,255 L785,220 Z',
  'M575,332 L635,335 L630,344 L572,340 Z',
  'M620,355 L665,342 L670,352 L622,364 Z',
];

const ISLETS: [number, number, number, number][] = [
  [205, 175, 7, 7],
  [242, 235, 14, 8],
  [438, 303, 12, 4],
  [475, 326, 10, 6],
  [505, 330, 14, 6],
  [545, 334, 18, 6],
  [695, 235, 12, 7],
  [730, 242, 18, 8],
];

const MABES = { x: 280, y: 298 };

export type Level = 'calm' | 'watch' | 'attack';

export function levelFor(critical: number): Level {
  if (critical >= 10) return 'attack';
  if (critical > 0) return 'watch';
  return 'calm';
}

const PIN: Record<Level, { fill: string; ring: string; label: string }> = {
  calm: { fill: 'bg-brand-600', ring: 'ring-brand-600/20', label: 'Aman' },
  watch: { fill: 'bg-warn-600', ring: 'ring-warn-600/25', label: 'Waspada' },
  attack: { fill: 'bg-danger-600', ring: 'ring-danger-600/25', label: 'Serangan aktif' },
};

/**
 * The map's job is "where", nothing else. Java alone holds five markas, so
 * permanent name pills collide into mush: at most two labels are drawn (the
 * selected territory and the worst one) and the rest appear on hover/focus.
 * The names and counts live in the table underneath, where they can be read.
 */
export function ArchipelagoMap({
  sectors,
  selected,
  onSelect,
  height = 'h-[22rem]',
}: {
  sectors: SectorThreat[];
  selected: string;
  onSelect: (name: string) => void;
  height?: string;
}) {
  const threatOf = (name: string) =>
    Math.round(sectors.find((s) => s.target_sector === name)?.critical_threats ?? 0);

  const national = selected === NATIONAL;

  const worst = KODAM_NODES.reduce(
    (acc, n) => (threatOf(n.name) > acc.count ? { name: n.name, count: threatOf(n.name) } : acc),
    { name: '', count: 0 },
  ).name;

  return (
    <div>
      <div className={`relative w-full ${height} rounded-xl bg-[#EDF1F7] border border-line overflow-hidden`}>
        {/* Coordinate grid */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'linear-gradient(to right,#DCE3EC 1px,transparent 1px),linear-gradient(to bottom,#DCE3EC 1px,transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <svg
          viewBox="0 0 1000 420"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden
        >
          {ISLANDS.map((d, i) => (
            <path key={i} d={d} fill="#FFFFFF" stroke="#C6D0DD" strokeWidth="1.5" />
          ))}
          {ISLETS.map(([cx, cy, rx, ry], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFFFF" stroke="#C6D0DD" strokeWidth="1" />
          ))}

          {/* Telemetry links from Mabes. Only drawn where there is something to say. */}
          {KODAM_NODES.map((n) => {
            const crit = threatOf(n.name);
            const lvl = levelFor(crit);
            const active = national || selected === n.name;
            if (lvl === 'calm' && !active) return null;

            const tx = n.x * 10;
            const ty = n.y * 4.2;
            const mx = (MABES.x + tx) / 2;
            const my = Math.min(MABES.y, ty) - 38;

            return (
              <path
                key={n.name}
                d={`M ${MABES.x},${MABES.y} Q ${mx},${my} ${tx},${ty}`}
                fill="none"
                stroke={lvl === 'attack' ? '#DC2626' : lvl === 'watch' ? '#D97706' : '#15803D'}
                strokeWidth={selected === n.name ? 1.8 : 1.1}
                strokeDasharray="4 3"
                opacity={selected === n.name ? 0.8 : 0.4}
              />
            );
          })}
        </svg>

        {/* Pins */}
        {KODAM_NODES.map((n) => {
          const crit = threatOf(n.name);
          const lvl = levelFor(crit);
          const isSelected = selected === n.name;
          const showLabel = isSelected || n.name === worst;
          const pin = PIN[lvl];

          return (
            <button
              key={n.name}
              type="button"
              onClick={() => onSelect(n.name)}
              aria-label={`${n.name}, ${n.city} — ${pin.label}${crit ? `, ${crit} ancaman kritis` : ''}`}
              aria-pressed={isSelected}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 p-1.5 ${
                isSelected ? 'z-20' : 'z-10 hover:z-20'
              }`}
            >
              <span
                className={`dot ring-4 transition-transform duration-150 ${pin.fill} ${pin.ring} ${
                  lvl === 'attack' ? 'w-3 h-3' : 'w-2.5 h-2.5'
                } ${isSelected ? 'scale-125 ring-offset-1 ring-offset-white' : 'group-hover:scale-125'}`}
              />
              {/*
                The label sits outside the hit box and never takes a pointer: on Java
                five markas are a few percent apart, and a label wide enough to read
                would otherwise swallow the clicks meant for its neighbours.
              */}
              <span
                className={`pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-1
                            whitespace-nowrap px-1.5 py-0.5 rounded-md text-xs font-medium
                            bg-surface/95 border border-line shadow-card transition-opacity duration-150 ${
                              showLabel
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                            }`}
              >
                {n.shortName}
                {crit > 0 && <span className="ml-1 tabular-nums text-danger-700 font-semibold">{crit}</span>}
              </span>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-mute">
        {(['calm', 'watch', 'attack'] as Level[]).map((l) => (
          <span key={l} className="inline-flex items-center gap-1.5">
            <span className={`dot ${PIN[l].fill}`} />
            {PIN[l].label}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="inline-block w-5 border-t border-dashed border-ink-mute" />
          Jalur telemetri ke Mabes
        </span>
      </div>
    </div>
  );
}
