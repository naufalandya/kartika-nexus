import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Pencil, Radio, ShieldCheck } from 'lucide-react';
import { Card, CardBody, CardHead } from '../components/ui/Card';
import { Empty, Segmented, Spinner } from '../components/ui/Bits';
import { SourceForm, draftFrom, type SourceDraft } from '../components/SourceForm';
import { useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { categoryMeta, readCyberEvent, severityMeta, sourceContext } from '../lib/data';
import { timeWib } from '../lib/format';
import { api } from '../lib/api';
import { demoCyber } from '../lib/demo';
import type { CyberEvent } from '../lib/types';

type Tab = 'ringkasan' | 'penjelasan' | 'aliran';

const STATUS_CHIP: Record<string, string> = {
  AKTIF: 'chip-ok',
  PEMELIHARAAN: 'chip-warn',
  TERISOLASI: 'chip-danger',
};

export function SumberDetailPage({ id }: { id: string }) {
  const { sources, setSources, refresh, toast } = useStore();
  const source = useMemo(() => sources.find((s) => s.source_id === id), [sources, id]);

  const [tab, setTab] = useState<Tab>('ringkasan');
  const [events, setEvents] = useState<CyberEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    if (!source) return;
    let cancelled = false;
    setLoading(true);
    api.sourceStream(source.source_id, 12).then((data) => {
      if (cancelled) return;
      setEvents(data?.cyber_events?.length ? data.cyber_events.slice(0, 12) : demoCyber(source, 6));
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [source?.source_id]);

  if (!source) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <button type="button" onClick={() => navigate('sumber')} className="btn btn-sm btn-quiet">
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          Sumber Data
        </button>
        <Card>
          <Empty
            title="Sumber tidak ditemukan"
            hint={`Tidak ada alat dengan ID ${id} di registri.`}
            action={
              <button type="button" onClick={() => navigate('sumber')} className="btn btn-sm btn-primary">
                Kembali ke registri
              </button>
            }
          />
        </Card>
      </div>
    );
  }

  const cat = categoryMeta(source.category);
  const ctx = sourceContext(source);
  const pps = source.current_pps ?? source.throughput_pps ?? 85;
  const lat = source.current_latency_ms ?? source.latency_ms ?? 18;

  const save = async (draft: SourceDraft) => {
    const saved = await api.updateSource(source.source_id, draft);
    if (!saved) {
      setSources(sources.map((s) => (s.source_id === source.source_id ? { ...s, ...draft } : s)));
      toast('Disimpan lokal (backend offline).', 'info');
    } else {
      await refresh();
      toast(`${draft.name} diperbarui.`);
    }
    setEditOpen(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <button type="button" onClick={() => navigate('sumber')} className="btn btn-sm btn-quiet">
        <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
        Sumber Data
      </button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="chip font-mono">{source.source_id}</span>
            <span className={`chip ${cat.chip}`}>{cat.short}</span>
            <span className={`chip ${STATUS_CHIP[source.status] ?? 'chip'}`}>{source.status}</span>
          </div>
          <h1>{source.name}</h1>
          <p className="text-md text-ink-soft mt-1.5">
            {source.wilayah_kodam} &middot; {source.provinsi_kota}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button type="button" onClick={() => setEditOpen(true)} className="btn btn-sm btn-quiet">
            <Pencil className="w-4 h-4" strokeWidth={1.75} />
            Edit
          </button>
          <button type="button" onClick={() => navigate('aliran')} className="btn btn-sm btn-quiet">
            <Radio className="w-4 h-4" strokeWidth={1.75} />
            Pantau aliran
          </button>
          <button type="button" onClick={() => navigate('komando')} className="btn btn-sm btn-primary">
            <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
            Isolasi alat
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Kecepatan', value: pps, unit: 'log/detik' },
          { label: 'Latensi', value: lat, unit: 'ms' },
          { label: 'Log tertampung', value: source.live_packet_count ?? events.length, unit: 'paket' },
          { label: 'Protokol', value: source.protocol.split(' ')[0], unit: source.protocol.split(' ').slice(1).join(' ') || '—' },
        ].map((m) => (
          <div key={m.label} className="card px-4 py-4">
            <p className="eyebrow">{m.label}</p>
            <p className="text-2xl font-bold tabular-nums mt-1 truncate">{m.value}</p>
            <p className="text-xs text-ink-mute truncate">{m.unit}</p>
          </div>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-line">
          <Segmented<Tab>
            label="Bagian detail sumber"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'ringkasan', label: 'Ringkasan' },
              { value: 'penjelasan', label: 'Penjelasan' },
              { value: 'aliran', label: 'Log terakhir', count: events.length },
            ]}
          />
        </div>

        {tab === 'ringkasan' && (
          <CardBody>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              {[
                ['Metode kirim', source.acquisition_method || '—'],
                ['Protokol', source.protocol],
                ['Endpoint', source.ip_endpoint],
                ['Kategori', cat.label],
                ['Wilayah komando', source.wilayah_kodam],
                ['Lokasi fisik', source.provinsi_kota],
              ].map(([k, v]) => (
                <div key={k} className="pb-3 border-b border-line last:border-0">
                  <dt className="eyebrow mb-1">{k}</dt>
                  <dd className={`text-base text-ink ${k === 'Endpoint' || k === 'Protokol' ? 'font-mono break-all' : ''}`}>
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
            {source.description && (
              <p className="mt-5 text-md text-ink-soft border-l-2 border-line pl-4">{source.description}</p>
            )}
          </CardBody>
        )}

        {tab === 'penjelasan' && (
          <CardBody>
            <ol className="space-y-4">
              {[
                ['Alat fisik apa ini', ctx.alat],
                ['Dari mana alat dapat datanya', ctx.sumberData],
                ['Log apa yang dikirim ke Mabes', ctx.logKirim],
                ['Kenapa alat ini dijaga', ctx.risiko],
              ].map(([q, a], i) => (
                <li key={q} className="flex gap-3">
                  <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-canvas border border-line text-xs font-semibold text-ink-soft shrink-0 tabular-nums">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-base font-semibold">{q}</p>
                    <p className="text-base text-ink-soft mt-0.5">{a}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardBody>
        )}

        {tab === 'aliran' && (
          <>
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-14 text-base text-ink-mute">
                <Spinner />
                Memuat log terakhir…
              </div>
            ) : events.length === 0 ? (
              <Empty title="Belum ada log dari alat ini" hint="Buka halaman Aliran Real-Time untuk menarik paket baru." />
            ) : (
              <div className="overflow-x-auto">
                <table className="tbl">
                  <caption className="sr-only">Dua belas log terakhir dari {source.name}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Waktu</th>
                      <th scope="col">Tingkat</th>
                      <th scope="col">Peristiwa</th>
                      <th scope="col" className="hidden sm:table-cell">Asal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((ev) => {
                      const sev = severityMeta(ev.severity);
                      const read = readCyberEvent(ev, source);
                      return (
                        <tr key={ev.event_id}>
                          <td className="font-mono text-xs text-ink-soft whitespace-nowrap">{timeWib(ev.timestamp)}</td>
                          <td>
                            <span className={`chip ${sev.chip}`}>{sev.label}</span>
                          </td>
                          <td className="max-w-md truncate">{read.judul}</td>
                          <td className="hidden sm:table-cell font-mono text-xs text-ink-soft">{ev.source_ip}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <div className="px-5 sm:px-6 py-4 border-t border-line">
              <button type="button" onClick={() => navigate('aliran')} className="btn btn-sm btn-quiet">
                <Radio className="w-4 h-4" strokeWidth={1.75} />
                Buka aliran real-time
              </button>
            </div>
          </>
        )}
      </Card>

      <SourceForm open={editOpen} isEdit initial={draftFrom(source)} onClose={() => setEditOpen(false)} onSave={save} />
    </div>
  );
}
