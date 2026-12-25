import React, { useMemo, useState } from 'react';
import { ArrowRight, Radio, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardBody, CardHead } from '../components/ui/Card';
import { Disclosure } from '../components/ui/Bits';
import { CorrelationGraph, NODE_KINDS, kindOf } from '../components/viz/CorrelationGraph';
import { useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { FALLBACK_GRAPH, TIMELINE, connectionsFor, nodeStory } from '../lib/graph';
import type { GraphNode } from '../lib/types';

const TONE_DOT: Record<string, string> = {
  danger: 'bg-danger-600',
  warn: 'bg-warn-600',
  info: 'bg-info-600',
  ok: 'bg-brand-600',
};

export function KorelasiPage() {
  const { graph, decision } = useStore();

  const isLiveGraph = Boolean(graph?.nodes?.length);
  const nodes = isLiveGraph ? graph!.nodes : FALLBACK_GRAPH.nodes;

  const slots = useMemo(() => {
    const pick = (type: string, fallbackIndex: number) =>
      nodes.find((n) => n.type === type) ?? FALLBACK_GRAPH.nodes[fallbackIndex];
    return {
      actor: pick('ThreatActor', 0),
      cyber: pick('CyberEvent', 1),
      target: pick('TargetAsset', 2),
      social:
        nodes.find((n) => n.type === 'SocialCluster') ??
        nodes.find((n) => n.type === 'CognitiveCampaign') ??
        FALLBACK_GRAPH.nodes[3],
    };
  }, [nodes]);

  const [selected, setSelected] = useState<GraphNode>(slots.actor);
  const story = nodeStory(selected);
  const links = connectionsFor(selected, slots);
  const kind = NODE_KINDS[kindOf(selected.type)];
  const confidence: number | null = decision?.hybrid_threat_index ?? null;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        eyebrow="Analisis"
        title="Korelasi Graf"
        lead="Satu dalang, dua domain serangan, satu sasaran. Klik simpul untuk membaca buktinya."
        actions={
          <>
            <button type="button" onClick={() => navigate('aliran')} className="btn btn-sm btn-quiet">
              <Radio className="w-4 h-4" strokeWidth={1.75} />
              Log mentah
            </button>
            <button type="button" onClick={() => navigate('komando')} className="btn btn-sm btn-primary">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
              Meja Komando
            </button>
          </>
        }
      />

      <div className="flex flex-wrap gap-2">
        {confidence !== null && (
          <span className="chip chip-ok">Keyakinan {Math.round(confidence * 1000) / 10}%</span>
        )}
        <span className="chip chip-warn">Selisih waktu 12 detik</span>
        <span className="chip chip-info">{nodes.length} simpul ontologi</span>
        {!isLiveGraph && <span className="chip">Contoh korelasi — graf belum dimuat</span>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7 overflow-hidden">
          <CardHead title="Kanvas keterkaitan" hint="Garis putus-putus menandai korelasi waktu" />
          <CardBody>
            <CorrelationGraph
              actor={slots.actor}
              cyber={slots.cyber}
              social={slots.social}
              target={slots.target}
              selectedId={selected.id}
              onSelect={setSelected}
            />
          </CardBody>
        </Card>

        {/* Detail panel — short by design; evidence is folded away. */}
        <Card className="lg:col-span-5 overflow-hidden">
          <CardHead title={kind.label} hint={selected.label} icon={<kind.icon className="w-4 h-4" strokeWidth={1.75} />} />
          <CardBody className="space-y-5">
            <div>
              <p className="eyebrow mb-1">Apa ini</p>
              <p className="text-base text-ink-soft">{story.apaIni}</p>
            </div>

            <div>
              <p className="eyebrow mb-1">Mengapa penting</p>
              <p className="text-base text-ink-soft">{story.kenapaPenting}</p>
            </div>

            <div>
              <p className="eyebrow mb-2">Terhubung ke</p>
              <ul className="space-y-1.5">
                {links.map((l) => (
                  <li key={l.relation}>
                    <button
                      type="button"
                      onClick={() => setSelected(l.to)}
                      className="w-full text-left px-3 py-2 rounded-xl border border-line hover:border-line-strong hover:bg-canvas transition-colors duration-150"
                    >
                      <span className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-ink-mute uppercase tracking-[0.06em]">
                          {l.relation}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-ink-mute" strokeWidth={1.75} />
                        <span className="text-base font-medium truncate">{l.to.label}</span>
                      </span>
                      <span className="block text-xs text-ink-mute mt-0.5">{l.because}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <Disclosure summary={`Bukti forensik (${story.bukti.length})`}>
              <ul className="space-y-2 pt-2">
                {story.bukti.map((b) => (
                  <li key={b} className="flex gap-2 text-base text-ink-soft">
                    <span className="dot bg-line-strong mt-2" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </Disclosure>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHead title="Urutan kejadian" hint="Empat peristiwa dalam 21 detik" />
        <CardBody>
          <ol className="relative space-y-4 pl-5 before:absolute before:left-[3px] before:top-2 before:bottom-2 before:w-px before:bg-line">
            {TIMELINE.map((t) => (
              <li key={t.time} className="relative">
                <span className={`absolute -left-5 top-1.5 dot ${TONE_DOT[t.tone]}`} />
                <p className="font-mono text-xs text-ink-mute">{t.time} WIB</p>
                <p className="text-base text-ink-soft">{t.text}</p>
              </li>
            ))}
          </ol>
        </CardBody>
      </Card>
    </div>
  );
}
