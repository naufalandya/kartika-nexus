import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, type Link } from './api';
import { NATIONAL, SEED_SOURCES, KODAM_NODES } from './data';
import { DEMO_SITREP, demoSector } from './demo';
import { navigate } from './router';
import type {
  CognitivePost,
  CyberEvent,
  DataSource,
  DispatchRecord,
  FeedOrigin,
  GraphPayload,
  SectorThreat,
} from './types';

export interface Toast {
  id: number;
  text: string;
  tone: 'ok' | 'info' | 'danger';
}

interface Store {
  link: Link;
  origin: FeedOrigin;
  sources: DataSource[];
  sectors: SectorThreat[];
  cyber: CyberEvent[];
  cognitive: CognitivePost[];
  graph: GraphPayload | null;
  sitrep: string;
  decision: any;
  dispatchLogs: DispatchRecord[];
  selectedSector: string;
  busy: null | 'investigate' | 'simulate';
  toasts: Toast[];

  setSelectedSector: (s: string) => void;
  refresh: () => Promise<void>;
  investigate: () => Promise<void>;
  simulate: () => Promise<void>;
  addDispatch: (r: DispatchRecord) => void;
  reloadDispatch: () => Promise<void>;
  setSources: (s: DataSource[]) => void;
  toast: (text: string, tone?: Toast['tone']) => void;
  dismissToast: (id: number) => void;
}

const Ctx = createContext<Store | null>(null);

export const useStore = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside <StoreProvider>');
  return v;
};

const POLL_MS = 8000;

/*
 * Trust nothing the wire hands back. A half-populated row renders as a blank
 * line with an invalid timestamp, which on an operations screen reads as
 * "nothing happened" — the most expensive possible lie. Drop it instead.
 */
const usable = <T,>(v: unknown, ok: (row: any) => boolean): T[] =>
  Array.isArray(v) ? (v.filter((row) => row && typeof row === 'object' && ok(row)) as T[]) : [];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [link, setLink] = useState<Link>('checking');
  const [sources, setSources] = useState<DataSource[]>(SEED_SOURCES);
  const [sectors, setSectors] = useState<SectorThreat[]>([]);
  const [cyber, setCyber] = useState<CyberEvent[]>([]);
  const [cognitive, setCognitive] = useState<CognitivePost[]>([]);
  const [graph, setGraph] = useState<GraphPayload | null>(null);
  const [sitrep, setSitrep] = useState('');
  const [decision, setDecision] = useState<any>(null);
  const [dispatchLogs, setDispatchLogs] = useState<DispatchRecord[]>([]);
  const [selectedSector, setSelectedSector] = useState(NATIONAL);
  const [busy, setBusy] = useState<Store['busy']>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastSeq = useRef(0);

  const toast = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = ++toastSeq.current;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refresh = useCallback(async () => {
    const [health, s, src, cy, cg, gr, sr] = await Promise.all([
      api.health(),
      api.sectors(),
      api.sources(),
      api.cyberLatest(),
      api.cognitiveLatest(),
      api.graph(),
      api.sitrep(),
    ]);

    setLink(health ? 'online' : 'offline');

    const nextSectors = usable<SectorThreat>(s, (r) => typeof r.target_sector === 'string');
    const nextSources = usable<DataSource>(src, (r) => typeof r.source_id === 'string' && !!r.name);
    const nextCyber = usable<CyberEvent>(cy, (r) => !!r.event_id && !!r.timestamp && !!r.attack_type);
    const nextCognitive = usable<CognitivePost>(cg, (r) => !!r.post_id && !!r.timestamp);

    if (nextSectors.length) setSectors(nextSectors);
    if (nextSources.length) setSources(nextSources);
    if (cy) setCyber(nextCyber);
    if (cg) setCognitive(nextCognitive);
    if (gr?.nodes?.length) setGraph(gr);
    if (sr?.sitrep_text) setSitrep(sr.sitrep_text);
  }, []);

  const reloadDispatch = useCallback(async () => {
    const logs = usable<DispatchRecord>(await api.dispatchHistory(), (r) => !!r.receipt_id);
    if (logs.length) setDispatchLogs(logs);
  }, []);

  useEffect(() => {
    refresh();
    reloadDispatch();
  }, [refresh, reloadDispatch]);

  /** Poll only while the tab is visible — a hidden dashboard burns nothing. */
  useEffect(() => {
    let timer: number | undefined;

    const start = () => {
      stop();
      timer = window.setInterval(refresh, POLL_MS);
    };
    const stop = () => {
      if (timer) window.clearInterval(timer);
      timer = undefined;
    };
    const onVisibility = () => (document.hidden ? stop() : (refresh(), start()));

    if (!document.hidden) start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [refresh]);

  const investigate = useCallback(async () => {
    setBusy('investigate');
    const result = await api.investigate();
    if (result) {
      setDecision(result.commander_decision ?? null);
      if (result.sitrep_report) setSitrep(result.sitrep_report);
      await refresh();
      toast('Investigasi selesai. Membuka Meja Komando.');
      navigate('komando');
    } else {
      toast('Backend tidak merespons — menampilkan SITREP contoh.', 'info');
      setSitrep((prev) => prev || DEMO_SITREP);
      navigate('sitrep');
    }
    setBusy(null);
  }, [refresh, toast]);

  const simulate = useCallback(async () => {
    setBusy('simulate');
    const target = selectedSector === NATIONAL ? 'Kodam IV/Diponegoro' : selectedSector;
    const ok = await api.injectSimulation(target);
    if (ok) {
      await refresh();
      toast(`Simulasi serangan hibrida diinjeksi ke ${target}.`);
    } else {
      toast('Simulasi butuh backend aktif.', 'info');
    }
    setBusy(null);
  }, [selectedSector, refresh, toast]);

  const addDispatch = useCallback((r: DispatchRecord) => {
    setDispatchLogs((prev) => [r, ...prev]);
  }, []);

  /* Sectors always resolve to something, so the map is never blank. */
  const resolvedSectors = useMemo<SectorThreat[]>(() => {
    if (sectors.length) return sectors;
    return KODAM_NODES.map((k) => demoSector(k.name));
  }, [sectors]);

  const value: Store = {
    link,
    origin: link === 'online' ? 'live' : 'demo',
    sources,
    sectors: resolvedSectors,
    cyber,
    cognitive,
    graph,
    sitrep,
    decision,
    dispatchLogs,
    selectedSector,
    busy,
    toasts,
    setSelectedSector,
    refresh,
    investigate,
    simulate,
    addDispatch,
    reloadDispatch,
    setSources,
    toast,
    dismissToast,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
