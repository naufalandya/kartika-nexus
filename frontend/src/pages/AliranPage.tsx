import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Pause, Play, RefreshCw, Search } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHead } from '../components/ui/Card';
import { Drawer, DrawerRow } from '../components/ui/Drawer';
import { Empty, Segmented } from '../components/ui/Bits';
import { useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { KODAM_NODES, categoryMeta, readCognitivePost, readCyberEvent, severityMeta } from '../lib/data';
import { matches, pct, timeWib } from '../lib/format';
import { api } from '../lib/api';
import { demoCognitive, demoCyber } from '../lib/demo';
import type { CognitivePost, CyberEvent, DataSource } from '../lib/types';

const TICK_MS = 4000;

export function AliranPage() {
  const { sources, toast } = useStore();

  const [selectedId, setSelectedId] = useState(sources[0]?.source_id ?? '');
  const [sourceQuery, setSourceQuery] = useState('');
  const [wilayah, setWilayah] = useState('ALL');
  const [logQuery, setLogQuery] = useState('');
  const [domain, setDomain] = useState<'cyber' | 'cognitive'>('cyber');
  const [live, setLive] = useState(true);
  const [pulling, setPulling] = useState(false);
  const [lastTick, setLastTick] = useState('');
  const [open, setOpen] = useState<{ kind: 'cyber' | 'cognitive'; row: any } | null>(null);

  const [cyber, setCyber] = useState<CyberEvent[]>([]);
  const [cognitive, setCognitive] = useState<CognitivePost[]>([]);

  const source: DataSource | undefined = useMemo(
    () => sources.find((s) => s.source_id === selectedId) ?? sources[0],
    [sources, selectedId],
  );

  const load = useCallback(
    async (src: DataSource) => {
      const data = await api.sourceStream(src.source_id);
      setCyber(data?.cyber_events?.length ? data.cyber_events : demoCyber(src));
      setCognitive(data?.cognitive_events?.length ? data.cognitive_events : demoCognitive(src));
      setLastTick(new Date().toLocaleTimeString('id-ID', { hour12: false }));
    },
    [],
  );

  useEffect(() => {
    if (!source) return;
    setDomain(source.category === 'RADAR_MEDSOS' ? 'cognitive' : 'cyber');
    load(source);
  }, [source?.source_id, load]);

  /* Live tick — stops on pause and whenever the tab is hidden. */
  const timer = useRef<number>();
  useEffect(() => {
    const stop = () => {
      if (timer.current) window.clearInterval(timer.current);
      timer.current = undefined;
    };
    if (!live || !source) return stop;

    const start = () => {
      stop();
      timer.current = window.setInterval(() => source && load(source), TICK_MS);
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    if (!document.hidden) start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [live, source?.source_id, load]);

  const pullBurst = async () => {
    if (!source) return;
    setPulling(true);
    await api.pullSource(source.source_id);
    await load(source);
    setPulling(false);
    toast(`Paket baru ditarik dari ${source.name}.`);
  };

  const sourceList = useMemo(
    () =>
      sources.filter(
        (s) =>
          (wilayah === 'ALL' || s.wilayah_kodam === wilayah) &&
          matches(sourceQuery, s.name, s.provinsi_kota, s.wilayah_kodam, s.protocol, s.acquisition_method),
      ),
    [sources, wilayah, sourceQuery],
  );

  const cyberRows = useMemo(
    () => cyber.filter((c) => matches(logQuery, c.source_ip, c.attack_type, c.signature, c.raw_payload, c.protocol)),
    [cyber, logQuery],
  );
  const cognitiveRows = useMemo(
    () => cognitive.filter((p) => matches(logQuery, p.author_masked, p.content, p.platform)),
    [cognitive, logQuery],
  );

  if (!source) {
    return (
      <Card>
        <Empty title="Belum ada sumber data" hint="Tambahkan sumber di halaman Sumber Data terlebih dahulu." />
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        eyebrow="Data"
        title="Aliran Real-Time"
        lead="Pilih satu alat di kiri, lihat paket yang masuk dari alat itu di kanan."
        actions={
          <>
            <button
              type="button"
              onClick={() => setLive((v) => !v)}
              aria-pressed={live}
              className={`btn btn-sm ${live ? 'btn-quiet' : 'btn-primary'}`}
            >
              {live ? <Pause className="w-4 h-4" strokeWidth={1.75} /> : <Play className="w-4 h-4" strokeWidth={1.75} />}
              {live ? 'Jeda aliran' : 'Lanjutkan'}
            </button>
            <button type="button" onClick={pullBurst} disabled={pulling} className="btn btn-sm btn-neutral">
              <RefreshCw className={`w-4 h-4 ${pulling ? 'animate-spin' : ''}`} strokeWidth={1.75} />
              Tarik paket
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ---- Source picker -------------------------------------------- */}
        <Card className="lg:col-span-4 overflow-hidden">
          <CardHead title="Pilih alat" hint={`${sourceList.length} alat cocok`} />
          <div className="px-5 sm:px-6 py-4 space-y-3 border-b border-line">
            <label className="relative block">
              <span className="sr-only">Cari alat</span>
              <Search className="w-4 h-4 text-ink-mute absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={sourceQuery}
                onChange={(e) => setSourceQuery(e.target.value)}
                placeholder="Papua, IKN, MQTT…"
                className="field pl-9"
              />
            </label>
            <label className="block">
              <span className="sr-only">Filter wilayah</span>
              <select value={wilayah} onChange={(e) => setWilayah(e.target.value)} className="field">
                <option value="ALL">Semua wilayah</option>
                {KODAM_NODES.map((k) => (
                  <option key={k.name} value={k.name}>
                    {k.shortName}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {sourceList.length === 0 ? (
            <Empty title="Alat tidak ditemukan" hint="Coba kata kunci lain." />
          ) : (
            <ul className="max-h-[32rem] overflow-y-auto divide-y divide-line">
              {sourceList.map((s) => {
                const active = s.source_id === source.source_id;
                const cat = categoryMeta(s.category);
                return (
                  <li key={s.source_id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(s.source_id)}
                      aria-current={active ? 'true' : undefined}
                      className={`w-full text-left px-5 sm:px-6 py-3 transition-colors duration-150 ${
                        active ? 'bg-brand-50' : 'hover:bg-canvas'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className={`text-base truncate ${active ? 'font-semibold text-brand-800' : 'font-medium'}`}>
                          {s.name}
                        </span>
                        <span className={`chip ${cat.chip} shrink-0`}>{cat.short}</span>
                      </span>
                      <span className="block text-xs text-ink-mute truncate mt-0.5">{s.provinsi_kota}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* ---- Stream ---------------------------------------------------- */}
        <div className="lg:col-span-8 space-y-6">
          <Card>
            <CardHead
              title={source.name}
              hint={`${source.acquisition_method || 'Agent'} · ${source.protocol}`}
              actions={
                <button
                  type="button"
                  onClick={() => navigate(`sumber/${source.source_id}`)}
                  className="btn btn-sm btn-quiet"
                >
                  Halaman alat
                  <ExternalLink className="w-4 h-4" strokeWidth={1.75} />
                </button>
              }
            />
            <div className="px-5 sm:px-6 py-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-mute">
              <span className="inline-flex items-center gap-1.5">
                <span className={`dot ${live ? 'bg-brand-600 animate-softPulse' : 'bg-ink-mute'}`} />
                {live ? `Aliran aktif · pembaruan ${lastTick}` : 'Aliran dijeda'}
              </span>
              <span>{source.current_pps ?? source.throughput_pps ?? 85} log/detik</span>
              <span>{source.current_latency_ms ?? source.latency_ms ?? 18} ms</span>
              <span className="font-mono">{source.ip_endpoint}</span>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-line flex flex-wrap items-center gap-3">
              <Segmented<'cyber' | 'cognitive'>
                label="Jenis log"
                value={domain}
                onChange={setDomain}
                options={[
                  { value: 'cyber', label: 'Log teknis', count: cyberRows.length },
                  { value: 'cognitive', label: 'Log medsos', count: cognitiveRows.length },
                ]}
              />
              <div className="flex-1" />
              <label className="relative">
                <span className="sr-only">Cari di log</span>
                <Search className="w-4 h-4 text-ink-mute absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={logQuery}
                  onChange={(e) => setLogQuery(e.target.value)}
                  placeholder="Cari IP, jenis, akun…"
                  className="field pl-9 w-full sm:w-56"
                />
              </label>
            </div>

            {domain === 'cyber' ? (
              cyberRows.length === 0 ? (
                <Empty title="Tidak ada log teknis" hint="Kosongkan pencarian atau tarik paket baru." />
              ) : (
                <div className="overflow-auto max-h-[34rem]">
                  <table className="tbl tbl-sticky">
                    <caption className="sr-only">Log teknis dari {source.name}</caption>
                    <thead>
                      <tr>
                        <th scope="col">Waktu</th>
                        <th scope="col">Tingkat</th>
                        <th scope="col">Peristiwa</th>
                        <th scope="col" className="hidden sm:table-cell">Asal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cyberRows.map((ev, i) => {
                        const sev = severityMeta(ev.severity);
                        const read = readCyberEvent(ev, source);
                        return (
                          <tr
                            key={ev.event_id || i}
                            tabIndex={0}
                            role="button"
                            onClick={() => setOpen({ kind: 'cyber', row: ev })}
                            onKeyDown={(e) =>
                              (e.key === 'Enter' || e.key === ' ') &&
                              (e.preventDefault(), setOpen({ kind: 'cyber', row: ev }))
                            }
                            className={`cursor-pointer transition-colors duration-150 ${
                              i === 0 && live ? 'bg-brand-50/60' : 'hover:bg-canvas'
                            }`}
                          >
                            <td className="font-mono text-xs text-ink-soft whitespace-nowrap">{timeWib(ev.timestamp)}</td>
                            <td>
                              <span className={`chip ${sev.chip}`}>{sev.label}</span>
                            </td>
                            <td className="max-w-md truncate">{read.judul}</td>
                            <td className="hidden sm:table-cell font-mono text-xs text-ink-soft whitespace-nowrap">
                              {ev.source_ip}:{ev.dest_port}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )
            ) : cognitiveRows.length === 0 ? (
              <Empty title="Tidak ada log medsos" hint="Alat ini mungkin bukan radar OSINT." />
            ) : (
              <div className="overflow-auto max-h-[34rem]">
                <table className="tbl tbl-sticky">
                  <caption className="sr-only">Log media sosial untuk wilayah {source.wilayah_kodam}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Waktu</th>
                      <th scope="col">Kanal</th>
                      <th scope="col">Unggahan</th>
                      <th scope="col" className="text-right">Skor bot</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cognitiveRows.map((p, i) => (
                      <tr
                        key={p.post_id || i}
                        tabIndex={0}
                        role="button"
                        onClick={() => setOpen({ kind: 'cognitive', row: p })}
                        onKeyDown={(e) =>
                          (e.key === 'Enter' || e.key === ' ') &&
                          (e.preventDefault(), setOpen({ kind: 'cognitive', row: p }))
                        }
                        className="cursor-pointer hover:bg-canvas transition-colors duration-150"
                      >
                        <td className="font-mono text-xs text-ink-soft whitespace-nowrap">{timeWib(p.timestamp)}</td>
                        <td className="whitespace-nowrap">
                          <span className="block text-base">{p.platform}</span>
                          <span className="block text-xs font-mono text-ink-mute">{p.author_masked}</span>
                        </td>
                        <td className="max-w-md truncate">{p.content}</td>
                        <td className="text-right tabular-nums font-medium">{pct(p.bot_probability)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>

      <Drawer
        open={open !== null}
        onClose={() => setOpen(null)}
        title={
          open?.kind === 'cyber'
            ? readCyberEvent(open.row, source).judul
            : open
              ? readCognitivePost(open.row, source).judul
              : ''
        }
        subtitle={open ? `${source.name} · ${timeWib(open.row.timestamp)} WIB` : undefined}
      >
        {open?.kind === 'cyber' && (
          <dl className="space-y-5">
            <DrawerRow label="Mengapa ini penting">{readCyberEvent(open.row, source).sebab}</DrawerRow>
            <DrawerRow label="Tingkat">{severityMeta(open.row.severity).label}</DrawerRow>
            <DrawerRow label="Asal">
              <span className="font-mono">
                {open.row.source_ip} &rarr; port {open.row.dest_port}
              </span>
            </DrawerRow>
            <DrawerRow label="Jalur masuk">
              {open.row.acquisition_method || source.acquisition_method} &middot; {open.row.protocol || source.protocol}
            </DrawerRow>
            <DrawerRow label="Bukti mentah">
              <code className="block p-3 rounded-lg bg-canvas border border-line font-mono text-xs break-all">
                {open.row.raw_payload || open.row.signature || '—'}
              </code>
            </DrawerRow>
          </dl>
        )}

        {open?.kind === 'cognitive' && (
          <dl className="space-y-5">
            <DrawerRow label="Mengapa ini penting">{readCognitivePost(open.row, source).sebab}</DrawerRow>
            <DrawerRow label="Kanal & akun">
              {open.row.platform} &middot; <span className="font-mono">{open.row.author_masked}</span>
            </DrawerRow>
            <DrawerRow label="Skor bot">{pct(open.row.bot_probability)}</DrawerRow>
            <DrawerRow label="Isi unggahan">
              <span className="block p-3 rounded-lg bg-canvas border border-line italic">“{open.row.content}”</span>
            </DrawerRow>
          </dl>
        )}
      </Drawer>
    </div>
  );
}
