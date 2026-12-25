import React, { useEffect, useState } from 'react';
import { Cpu, Menu, PlayCircle } from 'lucide-react';
import { useStore } from '../../lib/store';
import { OriginBadge, Spinner } from '../ui/Bits';
import { titleFor } from './nav';

function Clock() {
  const [wib, setWib] = useState('');
  useEffect(() => {
    const tick = () =>
      setWib(new Date().toLocaleTimeString('id-ID', { hour12: false, timeZone: 'Asia/Jakarta' }));
    tick();
    const t = window.setInterval(tick, 1000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <span className="hidden xl:inline font-mono text-xs text-ink-soft tabular-nums">{wib} WIB</span>
  );
}

export function Topbar({ activePath, onOpenMenu }: { activePath: string; onOpenMenu: () => void }) {
  const { origin, sectors, decision, investigate, simulate, busy } = useStore();

  const critical = sectors.reduce((n, s) => n + (s.critical_threats || 0), 0);
  const posture: string = decision?.national_alert_posture ?? (critical > 0 ? 'SIAGA 1' : 'SIAGA 3');
  const alarmed = posture.includes('1');

  return (
    <header className="sticky top-0 z-30 h-16 bg-surface/95 backdrop-blur border-b border-line no-print">
      <div className="h-full px-4 sm:px-6 flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Buka menu"
          className="lg:hidden p-2 -ml-2 rounded-lg text-ink-soft hover:bg-canvas"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* On small screens the page title owns the row; status moves to the page. */}
        <h2 className="lg:hidden flex-1 min-w-0 text-base font-semibold truncate">{titleFor(activePath)}</h2>

        {/* Posture is the one thing that must be legible from across the room. */}
        <span
          className={`hidden sm:inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-xs font-semibold border shrink-0 ${
            alarmed
              ? 'bg-danger-50 text-danger-700 border-danger-100'
              : 'bg-brand-50 text-brand-800 border-brand-100'
          }`}
        >
          <span className={`dot ${alarmed ? 'bg-danger-600 animate-softPulse' : 'bg-brand-600'}`} />
          {posture}
        </span>

        <span className="shrink-0">
          <OriginBadge origin={origin} />
        </span>

        <div className="hidden lg:block flex-1" />

        <Clock />

        <button
          type="button"
          onClick={simulate}
          disabled={busy !== null}
          className="btn btn-sm btn-quiet hidden sm:inline-flex shrink-0"
          title="Injeksi data uji serangan hibrida"
        >
          {busy === 'simulate' ? <Spinner /> : <PlayCircle className="w-4 h-4" strokeWidth={1.75} />}
          <span className="hidden md:inline">Simulasi</span>
        </button>

        <button
          type="button"
          onClick={investigate}
          disabled={busy !== null}
          className="btn btn-sm btn-primary shrink-0 whitespace-nowrap"
        >
          {busy === 'investigate' ? <Spinner /> : <Cpu className="w-4 h-4" strokeWidth={1.75} />}
          <span>{busy === 'investigate' ? 'Menganalisis…' : 'Investigasi AI'}</span>
        </button>
      </div>
    </header>
  );
}
