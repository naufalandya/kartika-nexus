import React, { useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Drawer, DrawerRow } from '../components/ui/Drawer';
import { Empty } from '../components/ui/Bits';
import { useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { dateWib, timeWib } from '../lib/format';
import type { DispatchRecord } from '../lib/types';

export function RiwayatPage() {
  const { dispatchLogs, reloadDispatch } = useStore();
  const [open, setOpen] = useState<DispatchRecord | null>(null);
  const [loading, setLoading] = useState(false);

  const reload = async () => {
    setLoading(true);
    await reloadDispatch();
    setLoading(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        eyebrow="Tindakan"
        title="Riwayat Tindakan"
        lead="Berita acara setiap perintah yang sudah dieksekusi dari Meja Komando."
        actions={
          <button type="button" onClick={reload} disabled={loading} className="btn btn-sm btn-quiet">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.75} />
            Segarkan
          </button>
        }
      />

      <Card className="overflow-hidden">
        {dispatchLogs.length === 0 ? (
          <Empty
            title="Belum ada tindakan tercatat"
            hint="Setiap perintah yang dikirim dari Meja Komando akan muncul di sini beserta nomor resinya."
            action={
              <button type="button" onClick={() => navigate('komando')} className="btn btn-sm btn-primary">
                <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                Buka Meja Komando
              </button>
            }
          />
        ) : (
          <div className="overflow-auto max-h-[40rem]">
            <table className="tbl tbl-sticky">
              <caption className="sr-only">Riwayat tindakan komando</caption>
              <thead>
                <tr>
                  <th scope="col">Resi</th>
                  <th scope="col">Tindakan</th>
                  <th scope="col" className="hidden md:table-cell">Wilayah</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {dispatchLogs.map((log, i) => (
                  <tr
                    key={`${log.receipt_id}-${i}`}
                    tabIndex={0}
                    role="button"
                    onClick={() => setOpen(log)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(log))}
                    className="cursor-pointer hover:bg-canvas transition-colors duration-150"
                  >
                    <td className="whitespace-nowrap">
                      <span className="font-mono text-xs font-medium block">{log.receipt_id}</span>
                      <span className="text-xs text-ink-mute">{timeWib(log.timestamp)} WIB</span>
                    </td>
                    <td className="max-w-sm">
                      <span className="font-medium block truncate">{log.action_label}</span>
                      <span className="text-xs text-ink-mute block truncate">{log.recipient}</span>
                    </td>
                    <td className="hidden md:table-cell text-ink-soft whitespace-nowrap">{log.target_wilayah}</td>
                    <td>
                      <span className={`chip ${log.delivery_mode.includes('lokal') ? 'chip-warn' : 'chip-ok'}`}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Drawer
        open={open !== null}
        onClose={() => setOpen(null)}
        title={open?.action_label ?? ''}
        subtitle={open ? `Resi ${open.receipt_id}` : undefined}
      >
        {open && (
          <dl className="space-y-5">
            <DrawerRow label="Waktu">
              {dateWib(open.timestamp)} &middot; {timeWib(open.timestamp)} WIB
            </DrawerRow>
            <DrawerRow label="Wilayah sasaran">{open.target_wilayah}</DrawerRow>
            <DrawerRow label="Penerima">{open.recipient}</DrawerRow>
            {open.target_source_id && (
              <DrawerRow label="Alat">
                <button
                  type="button"
                  onClick={() => {
                    navigate(`sumber/${open.target_source_id}`);
                    setOpen(null);
                  }}
                  className="font-mono text-brand-700 underline"
                >
                  {open.target_source_id}
                </button>
              </DrawerRow>
            )}
            <DrawerRow label="Isi instruksi">
              <span className="block p-3 rounded-lg bg-canvas border border-line whitespace-pre-wrap">
                {open.detail}
              </span>
            </DrawerRow>
            <DrawerRow label="Jalur pengiriman">{open.delivery_mode}</DrawerRow>
            <DrawerRow label="Status">{open.status}</DrawerRow>
          </dl>
        )}
      </Drawer>
    </div>
  );
}
