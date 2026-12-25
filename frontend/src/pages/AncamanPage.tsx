import React, { useMemo, useState } from 'react';
import { Radio, Search, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHead } from '../components/ui/Card';
import { Drawer, DrawerRow } from '../components/ui/Drawer';
import { Empty, Segmented } from '../components/ui/Bits';
import { useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { KODAM_NODES, NATIONAL, SEED_SOURCES, readCognitivePost, readCyberEvent, severityMeta } from '../lib/data';
import { matches, pct, timeWib } from '../lib/format';
import type { DataSource } from '../lib/types';

type Domain = 'all' | 'cyber' | 'cognitive';

interface Row {
  id: string;
  kind: 'cyber' | 'cognitive';
  timestamp: string;
  severity: string;
  title: string;
  why: string;
  sector: string;
  source: DataSource;
  raw: any;
}

export function AncamanPage() {
  const { cyber, cognitive, sources, selectedSector, setSelectedSector } = useStore();
  const [domain, setDomain] = useState<Domain>('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Row | null>(null);

  const sourceFor = (sector: string, id?: string): DataSource =>
    sources.find((s) => s.source_id === id) ||
    sources.find((s) => s.wilayah_kodam === sector) ||
    sources[0] ||
    SEED_SOURCES[0];

  const rows = useMemo<Row[]>(() => {
    const a: Row[] = cyber.map((ev) => {
      const src = sourceFor(ev.target_sector, ev.source_id);
      const read = readCyberEvent(ev, src);
      return {
        id: ev.event_id,
        kind: 'cyber',
        timestamp: ev.timestamp,
        severity: String(ev.severity).toUpperCase(),
        title: read.judul,
        why: read.sebab,
        sector: ev.target_sector,
        source: src,
        raw: ev,
      };
    });

    const b: Row[] = cognitive.map((p) => {
      const src = sourceFor(p.target_institution);
      const read = readCognitivePost(p, src);
      return {
        id: p.post_id,
        kind: 'cognitive',
        timestamp: p.timestamp,
        severity: p.bot_probability >= 0.9 ? 'CRITICAL' : 'HIGH',
        title: read.judul,
        why: read.sebab,
        sector: p.target_institution,
        source: src,
        raw: p,
      };
    });

    return [...a, ...b]
      .filter((r) => (domain === 'all' ? true : r.kind === domain))
      .filter((r) => selectedSector === NATIONAL || r.sector === selectedSector)
      .filter((r) => matches(query, r.title, r.why, r.sector, r.raw.source_ip, r.raw.author_masked))
      .sort(
        (x, y) =>
          severityMeta(y.severity).rank - severityMeta(x.severity).rank ||
          +new Date(y.timestamp) - +new Date(x.timestamp),
      );
  }, [cyber, cognitive, sources, domain, query, selectedSector]);

  const counts = {
    all: cyber.length + cognitive.length,
    cyber: cyber.length,
    cognitive: cognitive.length,
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        eyebrow="Situasi"
        title="Daftar Ancaman"
        lead="Satu baris per insiden. Klik baris untuk melihat bukti lengkapnya."
      />

      <Card className="overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-line flex flex-wrap items-center gap-3">
          <Segmented<Domain>
            label="Domain ancaman"
            value={domain}
            onChange={setDomain}
            options={[
              { value: 'all', label: 'Semua', count: counts.all },
              { value: 'cyber', label: 'Siber', count: counts.cyber },
              { value: 'cognitive', label: 'Medsos', count: counts.cognitive },
            ]}
          />

          <div className="flex-1" />

          <label className="relative">
            <span className="sr-only">Cari ancaman</span>
            <Search className="w-4 h-4 text-ink-mute absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari IP, jenis serangan, akun…"
              className="field pl-9 w-full sm:w-64"
            />
          </label>

          <label className="flex items-center gap-2">
            <span className="sr-only">Filter wilayah</span>
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="field w-full sm:w-56"
            >
              <option value={NATIONAL}>Semua wilayah</option>
              {KODAM_NODES.map((k) => (
                <option key={k.name} value={k.name}>
                  {k.shortName}
                </option>
              ))}
            </select>
          </label>
        </div>

        {rows.length === 0 ? (
          <Empty
            title="Tidak ada ancaman pada filter ini"
            hint="Lebarkan filter wilayah, atau jalankan Simulasi di bar atas untuk mengisi data uji."
          />
        ) : (
          <div className="overflow-auto max-h-[40rem]">
            <table className="tbl tbl-sticky">
              <caption className="sr-only">Daftar insiden siber dan kognitif</caption>
              <thead>
                <tr>
                  <th scope="col">Waktu</th>
                  <th scope="col">Tingkat</th>
                  <th scope="col">Peristiwa</th>
                  <th scope="col">Wilayah</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 60).map((r) => {
                  const sev = severityMeta(r.severity);
                  return (
                    <tr
                      key={`${r.kind}-${r.id}`}
                      tabIndex={0}
                      role="button"
                      onClick={() => setOpen(r)}
                      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(r))}
                      className="cursor-pointer hover:bg-canvas transition-colors duration-150"
                    >
                      <td className="font-mono text-xs text-ink-soft whitespace-nowrap">{timeWib(r.timestamp)}</td>
                      <td>
                        <span className={`chip ${sev.chip}`}>
                          <span className={`dot ${sev.dot}`} />
                          {sev.label}
                        </span>
                      </td>
                      <td className="max-w-md">
                        <span className="font-medium block truncate">{r.title}</span>
                        <span className="text-xs text-ink-mute block truncate">{r.source.name}</span>
                      </td>
                      <td className="text-ink-soft whitespace-nowrap">{r.sector}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {rows.length > 60 && (
          <p className="px-5 sm:px-6 py-3 text-xs text-ink-mute border-t border-line">
            Menampilkan 60 dari {rows.length} insiden. Persempit dengan filter wilayah atau pencarian.
          </p>
        )}
      </Card>

      <Drawer
        open={open !== null}
        onClose={() => setOpen(null)}
        title={open?.title ?? ''}
        subtitle={open ? `${open.sector} · ${timeWib(open.timestamp)} WIB` : undefined}
        footer={
          open && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  navigate(`sumber/${open.source.source_id}`);
                  setOpen(null);
                }}
                className="btn btn-sm btn-quiet"
              >
                <Radio className="w-4 h-4" strokeWidth={1.75} />
                Sumber data
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate('komando');
                  setOpen(null);
                }}
                className="btn btn-sm btn-primary"
              >
                <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                Tindak lanjuti
              </button>
            </div>
          )
        }
      >
        {open && (
          <dl className="space-y-5">
            <DrawerRow label="Mengapa ini penting">{open.why}</DrawerRow>

            {open.kind === 'cyber' ? (
              <>
                <DrawerRow label="Asal serangan">
                  <span className="font-mono">{open.raw.source_ip}</span> &rarr; port{' '}
                  <span className="font-mono">{open.raw.dest_port}</span>
                </DrawerRow>
                <DrawerRow label="Jenis">{open.raw.attack_type}</DrawerRow>
                <DrawerRow label="Jalur masuk">
                  {open.raw.acquisition_method || open.source.acquisition_method} &middot;{' '}
                  {open.raw.protocol || open.source.protocol}
                </DrawerRow>
                <DrawerRow label="Bukti mentah">
                  <code className="block p-3 rounded-lg bg-canvas border border-line font-mono text-xs break-all">
                    {open.raw.raw_payload || open.raw.signature || '—'}
                  </code>
                </DrawerRow>
              </>
            ) : (
              <>
                <DrawerRow label="Kanal & akun">
                  {open.raw.platform} &middot; <span className="font-mono">{open.raw.author_masked}</span>
                </DrawerRow>
                <DrawerRow label="Skor bot">{pct(open.raw.bot_probability ?? 0.9)}</DrawerRow>
                <DrawerRow label="Isi unggahan">
                  <span className="block p-3 rounded-lg bg-canvas border border-line italic">
                    “{open.raw.content}”
                  </span>
                </DrawerRow>
              </>
            )}

            <DrawerRow label="Alat pelapor">{open.source.name}</DrawerRow>
          </dl>
        )}
      </Drawer>
    </div>
  );
}
