import React, { useState } from 'react';
import { Modal } from './ui/Modal';
import { ACQUISITION_PRESETS, CATEGORY_META, KODAM_NODES, SOURCE_STATUSES, kodamByName } from '../lib/data';
import type { DataSource } from '../lib/types';

export interface SourceDraft {
  source_id: string;
  name: string;
  category: string;
  wilayah_kodam: string;
  provinsi_kota: string;
  ip_endpoint: string;
  acquisition_method: string;
  protocol: string;
  status: string;
  description: string;
}

export const emptyDraft = (wilayah?: string): SourceDraft => {
  const node = kodamByName(wilayah || '') ?? KODAM_NODES[6];
  return {
    source_id: `SRC-ID-${Math.floor(100 + Math.random() * 900)}`,
    name: '',
    category: 'JARINGAN_ROUTER',
    wilayah_kodam: node.name,
    provinsi_kota: `${node.city}, ${node.region}`,
    ip_endpoint: '10.88.1.1:8883',
    acquisition_method: 'MQTT IoT Edge Broker',
    protocol: 'MQTT over TLS 1.3 (8883)',
    status: 'AKTIF',
    description: '',
  };
};

export const draftFrom = (s: DataSource): SourceDraft => ({
  source_id: s.source_id,
  name: s.name,
  category: s.category,
  wilayah_kodam: s.wilayah_kodam,
  provinsi_kota: s.provinsi_kota,
  ip_endpoint: s.ip_endpoint,
  acquisition_method: s.acquisition_method || ACQUISITION_PRESETS[0].method,
  protocol: s.protocol,
  status: s.status,
  description: s.description,
});

/**
 * Three fieldsets, in the order a question gets asked: what is it, where is
 * it, how does it reach us. Nothing is required except the name.
 */
export function SourceForm({
  open,
  initial,
  isEdit,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: SourceDraft;
  isEdit: boolean;
  onClose: () => void;
  onSave: (draft: SourceDraft) => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState('');

  // Reset whenever the dialog is (re)opened with a different record.
  React.useEffect(() => {
    setDraft(initial);
    setError('');
  }, [initial, open]);

  const set = (patch: Partial<SourceDraft>) => setDraft((d) => ({ ...d, ...patch }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError('Nama perangkat wajib diisi.');
      return;
    }
    onSave(draft);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit ${initial.source_id}` : 'Tambah sumber data'}
      hint={isEdit ? 'Perubahan langsung berlaku pada registri' : 'Alat baru langsung aktif setelah disimpan'}
    >
      <form onSubmit={submit} noValidate>
        <div className="px-5 sm:px-6 py-5 space-y-6 max-h-[65vh] overflow-y-auto">
          <fieldset>
            <legend className="eyebrow mb-3">1. Identitas alat</legend>
            <div className="space-y-3">
              <div>
                <label htmlFor="sf-name" className="field-label">
                  Nama perangkat <span className="text-danger-600">*</span>
                </label>
                <input
                  id="sf-name"
                  value={draft.name}
                  onChange={(e) => set({ name: e.target.value })}
                  placeholder="Broker IoT Perbatasan Skouw"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'sf-error' : undefined}
                  className="field"
                />
                {error && (
                  <p id="sf-error" className="text-xs text-danger-700 mt-1.5">
                    {error}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sf-cat" className="field-label">Kategori</label>
                  <select id="sf-cat" value={draft.category} onChange={(e) => set({ category: e.target.value })} className="field">
                    {Object.entries(CATEGORY_META).map(([id, m]) => (
                      <option key={id} value={id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sf-status" className="field-label">Status koneksi</label>
                  <select id="sf-status" value={draft.status} onChange={(e) => set({ status: e.target.value })} className="field">
                    {SOURCE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend className="eyebrow mb-3">2. Lokasi fisik</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="sf-wil" className="field-label">Wilayah komando</label>
                <select
                  id="sf-wil"
                  value={draft.wilayah_kodam}
                  onChange={(e) => {
                    const node = kodamByName(e.target.value);
                    set({
                      wilayah_kodam: e.target.value,
                      provinsi_kota: node ? `${node.city}, ${node.region}` : draft.provinsi_kota,
                    });
                  }}
                  className="field"
                >
                  {KODAM_NODES.map((k) => (
                    <option key={k.name} value={k.name}>
                      {k.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="sf-kota" className="field-label">Kota / provinsi</label>
                <input id="sf-kota" value={draft.provinsi_kota} onChange={(e) => set({ provinsi_kota: e.target.value })} className="field" />
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend className="eyebrow mb-3">3. Cara data dikirim</legend>
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sf-method" className="field-label">Metode akuisisi</label>
                  <select
                    id="sf-method"
                    value={draft.acquisition_method}
                    onChange={(e) => {
                      const preset = ACQUISITION_PRESETS.find((p) => p.method === e.target.value);
                      set({ acquisition_method: e.target.value, protocol: preset?.protocol ?? draft.protocol });
                    }}
                    className="field"
                  >
                    {ACQUISITION_PRESETS.map((p) => (
                      <option key={p.method} value={p.method}>
                        {p.method}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sf-proto" className="field-label">Protokol</label>
                  <input id="sf-proto" value={draft.protocol} onChange={(e) => set({ protocol: e.target.value })} className="field font-mono" />
                </div>
              </div>

              <div>
                <label htmlFor="sf-ep" className="field-label">Endpoint / broker</label>
                <input
                  id="sf-ep"
                  value={draft.ip_endpoint}
                  onChange={(e) => set({ ip_endpoint: e.target.value })}
                  placeholder="mqtts://10.70.1.5:8883"
                  className="field font-mono"
                />
              </div>

              <div>
                <label htmlFor="sf-desc" className="field-label">Keterangan singkat</label>
                <textarea
                  id="sf-desc"
                  rows={2}
                  value={draft.description}
                  onChange={(e) => set({ description: e.target.value })}
                  placeholder="Satu kalimat: data apa yang dikumpulkan alat ini."
                  className="field"
                />
              </div>
            </div>
          </fieldset>
        </div>

        <footer className="flex items-center justify-end gap-2 px-5 sm:px-6 py-4 border-t border-line bg-canvas rounded-b-2xl">
          <button type="button" onClick={onClose} className="btn btn-sm btn-quiet">
            Batal
          </button>
          <button type="submit" className="btn btn-sm btn-primary">
            {isEdit ? 'Simpan perubahan' : 'Tambahkan'}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
