import React, { useMemo, useState } from 'react';
import { ChevronRight, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHead } from '../components/ui/Card';
import { Empty } from '../components/ui/Bits';
import { Modal } from '../components/ui/Modal';
import { SourceForm, draftFrom, emptyDraft, type SourceDraft } from '../components/SourceForm';
import { useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { ACQUISITION_PRESETS, CATEGORY_META, KODAM_NODES, categoryMeta } from '../lib/data';
import { matches } from '../lib/format';
import { api } from '../lib/api';
import type { DataSource } from '../lib/types';

const STATUS_CHIP: Record<string, string> = {
  AKTIF: 'chip-ok',
  PEMELIHARAAN: 'chip-warn',
  TERISOLASI: 'chip-danger',
};

export function SumberDataPage() {
  const { sources, setSources, refresh, toast } = useStore();

  const [query, setQuery] = useState('');
  const [wilayah, setWilayah] = useState('ALL');
  const [kategori, setKategori] = useState('ALL');
  const [metode, setMetode] = useState('ALL');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DataSource | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<DataSource | null>(null);

  const rows = useMemo(
    () =>
      sources.filter(
        (s) =>
          (wilayah === 'ALL' || s.wilayah_kodam === wilayah) &&
          (kategori === 'ALL' || s.category === kategori) &&
          (metode === 'ALL' || (s.acquisition_method || '').includes(metode)) &&
          matches(query, s.name, s.provinsi_kota, s.wilayah_kodam, s.source_id, s.protocol, s.acquisition_method, s.description),
      ),
    [sources, query, wilayah, kategori, metode],
  );

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (s: DataSource) => {
    setEditing(s);
    setFormOpen(true);
  };

  const save = async (draft: SourceDraft) => {
    const saved = editing
      ? await api.updateSource(editing.source_id, draft)
      : await api.createSource(draft);

    // Backend down? Keep the registry usable locally and say so.
    if (!saved) {
      setSources(
        editing
          ? sources.map((s) => (s.source_id === editing.source_id ? { ...s, ...draft } : s))
          : [...sources, { ...draft, latency_ms: 20, throughput_pps: 80, live_packet_count: 0 } as DataSource],
      );
      toast(editing ? 'Disimpan lokal (backend offline).' : 'Ditambahkan lokal (backend offline).', 'info');
    } else {
      await refresh();
      toast(editing ? `${draft.name} diperbarui.` : `${draft.name} ditambahkan dan aktif.`);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const remove = async (s: DataSource) => {
    const ok = await api.deleteSource(s.source_id);
    if (!ok) {
      setSources(sources.filter((x) => x.source_id !== s.source_id));
      toast('Dihapus lokal (backend offline).', 'info');
    } else {
      await refresh();
      toast(`${s.name} dihapus.`);
    }
    setConfirmDelete(null);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        eyebrow="Data"
        title="Sumber Data"
        lead="Registri alat fisik yang mengirim log ke Mabes. Klik satu baris untuk halaman detailnya."
        actions={
          <button type="button" onClick={openCreate} className="btn btn-sm btn-primary">
            <Plus className="w-4 h-4" strokeWidth={2} />
            Tambah sumber
          </button>
        }
      />

      <Card className="overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-line grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <label className="relative">
            <span className="sr-only">Cari sumber data</span>
            <Search className="w-4 h-4 text-ink-mute absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, kota, protokol…"
              className="field pl-9"
            />
          </label>

          <label>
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

          <label>
            <span className="sr-only">Filter kategori</span>
            <select value={kategori} onChange={(e) => setKategori(e.target.value)} className="field">
              <option value="ALL">Semua kategori</option>
              {Object.entries(CATEGORY_META).map(([id, m]) => (
                <option key={id} value={id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Filter metode akuisisi</span>
            <select value={metode} onChange={(e) => setMetode(e.target.value)} className="field">
              <option value="ALL">Semua metode</option>
              {ACQUISITION_PRESETS.map((p) => (
                <option key={p.method} value={p.method}>
                  {p.method}
                </option>
              ))}
            </select>
          </label>
        </div>

        {rows.length === 0 ? (
          <Empty
            title="Tidak ada sumber yang cocok"
            hint="Kosongkan filter, atau tambahkan sumber data baru."
            action={
              <button type="button" onClick={openCreate} className="btn btn-sm btn-primary">
                <Plus className="w-4 h-4" />
                Tambah sumber
              </button>
            }
          />
        ) : (
          <div className="overflow-auto max-h-[44rem]">
            <table className="tbl tbl-sticky">
              <caption className="sr-only">Registri sumber data telemetri</caption>
              <thead>
                <tr>
                  <th scope="col">Alat</th>
                  <th scope="col" className="hidden md:table-cell">Kategori</th>
                  <th scope="col" className="hidden lg:table-cell">Metode kirim</th>
                  <th scope="col">Status</th>
                  <th scope="col"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => {
                  const cat = categoryMeta(s.category);
                  return (
                    <tr
                      key={s.source_id}
                      tabIndex={0}
                      role="button"
                      onClick={() => navigate(`sumber/${s.source_id}`)}
                      onKeyDown={(e) =>
                        (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), navigate(`sumber/${s.source_id}`))
                      }
                      className="cursor-pointer hover:bg-canvas transition-colors duration-150"
                    >
                      <td className="max-w-sm">
                        <span className="font-medium block truncate">{s.name}</span>
                        <span className="text-xs text-ink-mute block truncate">
                          {s.wilayah_kodam} &middot; {s.provinsi_kota}
                        </span>
                      </td>
                      <td className="hidden md:table-cell">
                        <span className={`chip ${cat.chip}`}>{cat.short}</span>
                      </td>
                      <td className="hidden lg:table-cell text-ink-soft truncate max-w-[14rem]">
                        {s.acquisition_method || '—'}
                      </td>
                      <td>
                        <span className={`chip ${STATUS_CHIP[s.status] ?? 'chip'}`}>{s.status}</span>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => openEdit(s)}
                            aria-label={`Edit ${s.name}`}
                            title="Edit"
                            className="p-2 rounded-lg text-ink-mute hover:text-ink hover:bg-canvas transition-colors duration-150"
                          >
                            <Pencil className="w-4 h-4" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(s)}
                            aria-label={`Hapus ${s.name}`}
                            title="Hapus"
                            className="p-2 rounded-lg text-ink-mute hover:text-danger-700 hover:bg-danger-50 transition-colors duration-150"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                          </button>
                          <ChevronRight className="w-4 h-4 text-ink-mute ml-1" strokeWidth={1.75} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <p className="px-5 sm:px-6 py-3 text-xs text-ink-mute border-t border-line">
          {rows.length} dari {sources.length} sumber terdaftar.
        </p>
      </Card>

      <SourceForm
        open={formOpen}
        isEdit={editing !== null}
        initial={editing ? draftFrom(editing) : emptyDraft(wilayah === 'ALL' ? undefined : wilayah)}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSave={save}
      />

      <Modal
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        title="Hapus sumber data?"
        width="max-w-md"
      >
        <div className="px-5 sm:px-6 py-5 space-y-2">
          <p className="text-base text-ink-soft">
            <span className="font-medium text-ink">{confirmDelete?.name}</span> akan dilepas dari registri dan
            alirannya berhenti masuk. Tindakan ini tidak bisa dibatalkan.
          </p>
        </div>
        <footer className="flex justify-end gap-2 px-5 sm:px-6 py-4 border-t border-line bg-canvas rounded-b-2xl">
          <button type="button" onClick={() => setConfirmDelete(null)} className="btn btn-sm btn-quiet">
            Batal
          </button>
          <button type="button" onClick={() => confirmDelete && remove(confirmDelete)} className="btn btn-sm btn-danger">
            Hapus sumber
          </button>
        </footer>
      </Modal>
    </div>
  );
}
