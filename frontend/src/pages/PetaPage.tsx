import React, { useMemo, useState } from 'react';
import { ArrowRight, Globe, Search } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardBody, CardHead } from '../components/ui/Card';
import { Empty } from '../components/ui/Bits';
import { ArchipelagoMap, levelFor } from '../components/viz/ArchipelagoMap';
import { useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { KODAM_NODES, NATIONAL, kodamByName } from '../lib/data';
import { matches } from '../lib/format';

const LEVEL_CHIP = {
  calm: { cls: 'chip-ok', label: 'Aman' },
  watch: { cls: 'chip-warn', label: 'Waspada' },
  attack: { cls: 'chip-danger', label: 'Serangan aktif' },
} as const;

export function PetaPage() {
  const { sectors, sources, selectedSector, setSelectedSector } = useStore();
  const [query, setQuery] = useState('');

  const national = selectedSector === NATIONAL;
  const node = kodamByName(selectedSector);

  const criticalOf = (name: string) =>
    Math.round(sectors.find((s) => s.target_sector === name)?.critical_threats ?? 0);
  const eventsOf = (name: string) =>
    sectors.find((s) => s.target_sector === name)?.total_events ?? 0;

  const totalCritical = Math.round(sectors.reduce((n, s) => n + (s.critical_threats || 0), 0));
  const currentCritical = national ? totalCritical : criticalOf(selectedSector);

  const sectorSources = useMemo(
    () => (national ? sources.slice(0, 5) : sources.filter((s) => s.wilayah_kodam === selectedSector)),
    [sources, selectedSector, national],
  );

  const rows = useMemo(
    () => KODAM_NODES.filter((k) => matches(query, k.name, k.shortName, k.city, k.region)),
    [query],
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        eyebrow="Situasi"
        title="Peta Komando"
        lead="Pilih satu wilayah untuk mempersempit seluruh halaman lain ke wilayah tersebut."
        actions={
          <button
            type="button"
            onClick={() => setSelectedSector(NATIONAL)}
            disabled={national}
            className={`btn btn-sm ${national ? 'btn-quiet' : 'btn-primary'}`}
          >
            <Globe className="w-4 h-4" strokeWidth={1.75} />
            Skala nasional
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHead title="Sebaran 15 Kodam + Mabes" hint="Arahkan kursor ke titik untuk melihat nama wilayahnya" />
          <CardBody>
            <ArchipelagoMap
              sectors={sectors}
              selected={selectedSector}
              onSelect={setSelectedSector}
              height="h-[24rem]"
            />
          </CardBody>
        </Card>

        {/* Inspector for the selected territory */}
        <Card className="overflow-hidden flex flex-col">
          <CardHead
            title={national ? 'Skala nasional' : (node?.shortName ?? selectedSector)}
            hint={national ? 'Agregat 15 Kodam + Mabes Pussiberad' : `${node?.city ?? '-'} · ${node?.region ?? '-'}`}
          />
          <CardBody className="flex-1 flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-line p-3">
                <p className="eyebrow">Ancaman kritis</p>
                <p
                  className={`text-2xl font-bold tabular-nums mt-1 ${
                    currentCritical > 0 ? 'text-danger-700' : 'text-ink'
                  }`}
                >
                  {currentCritical}
                </p>
              </div>
              <div className="rounded-xl border border-line p-3">
                <p className="eyebrow">Total peristiwa</p>
                <p className="text-2xl font-bold tabular-nums mt-1">
                  {national ? sectors.reduce((n, s) => n + (s.total_events || 0), 0) : eventsOf(selectedSector)}
                </p>
              </div>
            </div>

            <div className="flex-1">
              <p className="eyebrow mb-2">
                Sumber data di wilayah ini{sectorSources.length ? ` (${sectorSources.length})` : ''}
              </p>
              {sectorSources.length === 0 ? (
                <p className="text-base text-ink-mute">
                  Belum ada sumber terdaftar.{' '}
                  <button type="button" onClick={() => navigate('sumber')} className="text-brand-700 font-medium underline">
                    Tambahkan
                  </button>
                  .
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {sectorSources.map((s) => (
                    <li key={s.source_id}>
                      <button
                        type="button"
                        onClick={() => navigate(`sumber/${s.source_id}`)}
                        className="w-full text-left px-3 py-2 rounded-xl border border-line hover:border-line-strong hover:bg-canvas transition-colors duration-150 flex items-center gap-2"
                      >
                        <span className="dot bg-brand-600" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-medium truncate">{s.name}</span>
                          <span className="block text-xs text-ink-mute truncate">{s.provinsi_kota}</span>
                        </span>
                        <ArrowRight className="w-4 h-4 text-ink-mute shrink-0" strokeWidth={1.75} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="grid gap-2">
              <button type="button" onClick={() => navigate('ancaman')} className="btn btn-neutral">
                Lihat daftar ancaman
              </button>
              <button type="button" onClick={() => navigate('komando')} className="btn btn-quiet">
                Buka Meja Komando
              </button>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Territory table replaces the old 16-button matrix */}
      <Card className="overflow-hidden">
        <CardHead
          title="Daftar wilayah komando"
          hint="16 markas terhubung"
          actions={
            <label className="relative">
              <span className="sr-only">Cari wilayah</span>
              <Search className="w-4 h-4 text-ink-mute absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari Kodam, kota, provinsi…"
                className="field pl-9 w-full sm:w-72"
              />
            </label>
          }
        />
        {rows.length === 0 ? (
          <Empty title="Wilayah tidak ditemukan" hint="Coba kata kunci lain, misalnya “Papua” atau “Medan”." />
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl">
              <caption className="sr-only">Daftar wilayah komando dan status ancamannya</caption>
              <thead>
                <tr>
                  <th scope="col">Wilayah</th>
                  <th scope="col">Markas</th>
                  <th scope="col" className="text-right">Kritis</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((k) => {
                  const crit = criticalOf(k.name);
                  const lvl = LEVEL_CHIP[levelFor(crit)];
                  const active = selectedSector === k.name;
                  return (
                    <tr
                      key={k.name}
                      onClick={() => setSelectedSector(k.name)}
                      className={`cursor-pointer transition-colors duration-150 ${active ? 'bg-brand-50' : 'hover:bg-canvas'}`}
                    >
                      <td>
                        <span className="font-medium">{k.shortName}</span>
                        <span className="block text-xs text-ink-mute">{k.region}</span>
                      </td>
                      <td className="text-ink-soft">{k.city}</td>
                      <td className="text-right tabular-nums font-medium">{crit}</td>
                      <td>
                        <span className={`chip ${lvl.cls}`}>{lvl.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
