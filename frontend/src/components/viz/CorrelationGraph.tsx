import React from 'react';
import { AlertTriangle, Building2, Shield, Users } from 'lucide-react';
import type { GraphNode } from '../../lib/types';

export const NODE_KINDS = {
  ThreatActor: { label: 'Dalang', icon: AlertTriangle, accent: 'danger', chip: 'chip-danger' },
  CyberEvent: { label: 'Serangan teknis', icon: Shield, accent: 'info', chip: 'chip-info' },
  SocialCluster: { label: 'Klaster botnet', icon: Users, accent: 'warn', chip: 'chip-warn' },
  CognitiveCampaign: { label: 'Narasi hoaks', icon: Users, accent: 'warn', chip: 'chip-warn' },
  TargetAsset: { label: 'Markas target', icon: Building2, accent: 'ok', chip: 'chip-ok' },
} as const;

export type NodeKind = keyof typeof NODE_KINDS;

export const kindOf = (type: string): NodeKind =>
  (type in NODE_KINDS ? type : 'CognitiveCampaign') as NodeKind;

const STROKE: Record<string, string> = {
  danger: '#DC2626',
  info: '#2563EB',
  warn: '#D97706',
  ok: '#15803D',
};

const BORDER: Record<string, string> = {
  danger: 'border-danger-600',
  info: 'border-info-600',
  warn: 'border-warn-600',
  ok: 'border-brand-600',
};

interface Slot {
  key: 'actor' | 'cyber' | 'social' | 'target';
  node: GraphNode;
  x: number;
  y: number;
}

/**
 * One claim, drawn once: a single actor drives two different attack domains
 * that converge on one target. A diamond says that; a 9-box chain did not.
 */
export function CorrelationGraph({
  actor,
  cyber,
  social,
  target,
  selectedId,
  onSelect,
}: {
  actor: GraphNode;
  cyber: GraphNode;
  social: GraphNode;
  target: GraphNode;
  selectedId: string;
  onSelect: (n: GraphNode) => void;
}) {
  const slots: Slot[] = [
    { key: 'actor', node: actor, x: 50, y: 12 },
    { key: 'cyber', node: cyber, x: 19, y: 50 },
    { key: 'social', node: social, x: 81, y: 50 },
    { key: 'target', node: target, x: 50, y: 88 },
  ];

  const edges: { from: Slot; to: Slot; dashed?: boolean; tone: string }[] = [
    { from: slots[0], to: slots[1], tone: 'danger' },
    { from: slots[0], to: slots[2], tone: 'danger' },
    { from: slots[1], to: slots[3], tone: 'info' },
    { from: slots[2], to: slots[3], tone: 'warn' },
    { from: slots[1], to: slots[2], tone: 'ok', dashed: true },
  ];

  return (
    <>
      {/* ---- Diagram (sm and up) ------------------------------------------ */}
      <div
        className="relative hidden sm:block w-full h-[27rem] rounded-xl bg-canvas border border-line overflow-hidden"
        style={{
          backgroundImage: 'radial-gradient(#D6DDE7 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden
        >
          {edges.map((e, i) => (
            <line
              key={i}
              x1={e.from.x}
              y1={e.from.y}
              x2={e.to.x}
              y2={e.to.y}
              stroke={STROKE[e.tone]}
              strokeWidth={1.4}
              strokeDasharray={e.dashed ? '5 4' : undefined}
              opacity={0.45}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>

        {/* Δt label sits on the dashed cyber↔social edge — the whole point. */}
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 chip chip-ok shadow-card">
          Selisih 12 detik
        </span>

        {slots.map((s) => (
          <GraphNodeCard
            key={s.key}
            node={s.node}
            x={s.x}
            y={s.y}
            selected={s.node.id === selectedId}
            onSelect={onSelect}
          />
        ))}
      </div>

      {/* ---- Vertical chain (mobile) -------------------------------------- */}
      <ol className="sm:hidden space-y-2">
        {slots.map((s, i) => (
          <li key={s.key}>
            <GraphNodeRow
              node={s.node}
              step={i + 1}
              selected={s.node.id === selectedId}
              onSelect={onSelect}
            />
          </li>
        ))}
      </ol>
    </>
  );
}

function GraphNodeCard({
  node,
  x,
  y,
  selected,
  onSelect,
}: {
  node: GraphNode;
  x: number;
  y: number;
  selected: boolean;
  onSelect: (n: GraphNode) => void;
}) {
  const kind = NODE_KINDS[kindOf(node.type)];
  const Icon = kind.icon;

  return (
    <button
      type="button"
      onClick={() => onSelect(node)}
      aria-pressed={selected}
      style={{ left: `${x}%`, top: `${y}%` }}
      className={`absolute -translate-x-1/2 -translate-y-1/2 w-[13.5rem] text-left rounded-xl bg-surface border-l-[3px] border-y border-r
                  px-3.5 py-3 transition-shadow duration-150 ${BORDER[kind.accent]} ${
                    selected ? 'border-y-line-strong border-r-line-strong shadow-raise' : 'border-y-line border-r-line shadow-card hover:shadow-raise'
                  }`}
    >
      <span className="flex items-center gap-1.5 mb-1">
        <Icon className="w-3.5 h-3.5 text-ink-mute shrink-0" strokeWidth={1.75} />
        <span className="eyebrow">{kind.label}</span>
      </span>
      <span className="block text-base font-semibold leading-snug line-clamp-2">{node.label}</span>
    </button>
  );
}

function GraphNodeRow({
  node,
  step,
  selected,
  onSelect,
}: {
  node: GraphNode;
  step: number;
  selected: boolean;
  onSelect: (n: GraphNode) => void;
}) {
  const kind = NODE_KINDS[kindOf(node.type)];
  const Icon = kind.icon;

  return (
    <button
      type="button"
      onClick={() => onSelect(node)}
      aria-pressed={selected}
      className={`w-full flex items-start gap-3 text-left rounded-xl bg-surface border-l-[3px] border-y border-r border-line px-3.5 py-3 ${
        BORDER[kind.accent]
      } ${selected ? 'shadow-raise' : 'shadow-card'}`}
    >
      <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-canvas text-ink-mute text-xs font-semibold shrink-0 tabular-nums">
        {step}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5">
          <Icon className="w-3.5 h-3.5 text-ink-mute" strokeWidth={1.75} />
          <span className="eyebrow">{kind.label}</span>
        </span>
        <span className="block text-base font-semibold leading-snug mt-0.5">{node.label}</span>
      </span>
    </button>
  );
}
