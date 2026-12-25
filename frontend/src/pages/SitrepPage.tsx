import React from 'react';
import { Cpu, Download, Printer } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Empty, Spinner } from '../components/ui/Bits';
import { useStore } from '../lib/store';

export function SitrepPage() {
  const { sitrep, investigate, busy, origin } = useStore();

  const download = () => {
    const blob = new Blob([sitrep], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SITREP_PUSSIBERAD_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        eyebrow="Analisis"
        title="Laporan SITREP"
        lead="Dokumen situasi resmi yang disusun oleh agen AI dari telemetri dan graf korelasi."
        actions={
          sitrep && (
            <>
              <button type="button" onClick={download} className="btn btn-sm btn-quiet">
                <Download className="w-4 h-4" strokeWidth={1.75} />
                Unduh TXT
              </button>
              <button type="button" onClick={() => window.print()} className="btn btn-sm btn-neutral">
                <Printer className="w-4 h-4" strokeWidth={1.75} />
                Cetak
              </button>
            </>
          )
        }
      />

      {!sitrep ? (
        <Card>
          <Empty
            title="Belum ada laporan"
            hint="Jalankan Investigasi AI untuk menyusun SITREP dari data yang sedang masuk."
            action={
              <button type="button" onClick={investigate} disabled={busy !== null} className="btn btn-sm btn-primary">
                {busy === 'investigate' ? <Spinner /> : <Cpu className="w-4 h-4" strokeWidth={1.75} />}
                Jalankan Investigasi AI
              </button>
            }
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <header className="px-5 sm:px-6 py-4 border-b border-line flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold">Laporan Situasi Pussiberad</h2>
              <p className="text-xs text-ink-mute mt-0.5">Klasifikasi: Rahasia</p>
            </div>
            <span className={`chip ${origin === 'live' ? 'chip-ok' : 'chip-warn'}`}>
              {origin === 'live' ? 'Disusun dari data langsung' : 'Dokumen contoh'}
            </span>
          </header>
          <pre className="px-5 sm:px-8 py-6 font-mono text-sm leading-relaxed text-ink-soft whitespace-pre-wrap">
            {sitrep}
          </pre>
        </Card>
      )}
    </div>
  );
}
