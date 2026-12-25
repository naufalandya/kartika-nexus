import type {
  CognitivePost,
  CounterContent,
  CyberEvent,
  DataSource,
  DispatchRecord,
  GraphPayload,
  SectorThreat,
  SentimentOverview,
  SentimentPost,
  WebServerItem,
  WebServerStats,
} from './types';

export const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://127.0.0.1:8088';

export type Link = 'checking' | 'online' | 'offline';

/*
 * Requests are serialised. The backend serves its endpoints from one shared
 * DuckDB connection, which throws `ResourceInUseException` the moment two
 * queries overlap — the browser then reports that 500 as a CORS failure and
 * the dashboard silently loses a panel. One at a time costs a few ms and
 * makes the data dependable.
 */
let queue: Promise<unknown> = Promise.resolve();

function serial<T>(job: () => Promise<T>): Promise<T> {
  const next = queue.then(job, job);
  queue = next.catch(() => undefined);
  return next;
}

/**
 * A single request. Returns `null` instead of throwing so a page can decide
 * what to show (fallback + honest "demo" label) rather than blanking out.
 */
function req<T>(path: string, init?: RequestInit): Promise<T | null> {
  return serial(async () => {
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        ...init,
        headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
      });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      return null;
    }
  });
}

export const api = {
  health: () => req<{ status?: string }>('/health'),

  sectors: () => req<SectorThreat[]>('/api/v1/telemetry/sectors'),
  sources: () => req<DataSource[]>('/api/v1/telemetry/sources'),
  cyberLatest: (limit = 60) => req<CyberEvent[]>(`/api/v1/telemetry/cyber/latest?limit=${limit}`),
  cognitiveLatest: (limit = 40) =>
    req<CognitivePost[]>(`/api/v1/telemetry/cognitive/latest?limit=${limit}`),

  sourceStream: (id: string, limit = 40) =>
    req<{ cyber_events?: CyberEvent[]; cognitive_events?: CognitivePost[] }>(
      `/api/v1/telemetry/sources/${id}/stream?limit=${limit}&live_tick=true`,
    ),
  pullSource: (id: string) =>
    req<unknown>(`/api/v1/telemetry/sources/${id}/pull`, { method: 'POST' }),

  createSource: (body: Partial<DataSource>) =>
    req<DataSource>('/api/v1/telemetry/sources', { method: 'POST', body: JSON.stringify(body) }),
  updateSource: (id: string, body: Partial<DataSource>) =>
    req<DataSource>(`/api/v1/telemetry/sources/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteSource: (id: string) =>
    req<unknown>(`/api/v1/telemetry/sources/${id}`, { method: 'DELETE' }),

  graph: () => req<GraphPayload>('/api/v1/graph/ontology'),

  sitrep: () => req<{ sitrep_text?: string }>('/api/v1/agents/sitrep/latest'),
  investigate: () =>
    req<{ commander_decision?: any; sitrep_report?: string }>('/api/v1/agents/investigate', {
      method: 'POST',
    }),
  dispatchHistory: () => req<DispatchRecord[]>('/api/v1/agents/dispatch-history'),
  dispatchAction: (body: Record<string, unknown>) =>
    req<DispatchRecord>('/api/v1/agents/dispatch-action', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  injectSimulation: (sector: string) =>
    req<unknown>('/api/v1/telemetry/simulation/inject', {
      method: 'POST',
      body: JSON.stringify({
        target_sector: sector,
        num_cyber_attacks: 6,
        num_cognitive_posts: 4,
      }),
    }),

  sentimentOverview: () => req<SentimentOverview>('/api/v1/sentiment/overview'),
  sentimentPosts: (params?: { hashtag?: string; platform?: string; sentiment?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.hashtag) q.set('hashtag', params.hashtag);
    if (params?.platform) q.set('platform', params.platform);
    if (params?.sentiment) q.set('sentiment', params.sentiment);
    if (params?.limit) q.set('limit', String(params.limit));
    return req<{ hashtag_filter: string; platform_filter: string; total_returned: number; posts: SentimentPost[] }>(
      `/api/v1/sentiment/posts?${q.toString()}`,
    );
  },
  debunkBroadcast: (body: { title: string; statement: string; target_hashtags: string[]; channels: string[] }) =>
    req<{ status: string; receipt_id: string; summary: string }>('/api/v1/sentiment/debunk', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  counterContent: (body: {
    wilayah: string;
    target_hashtags: string[];
    incident_summary?: string;
    use_ai?: boolean;
  }) =>
    req<CounterContent>('/api/v1/sentiment/counter-content', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  webserversList: () =>
    req<{ status: string; total_monitored: number; total_healthy: number; total_anomalies: number; servers: WebServerItem[] }>(
      '/api/v1/webservers/list',
    ),
  webserverStats: () => req<WebServerStats>('/api/v1/webservers/stats'),
  restoreWebserver: (domain: string) =>
    req<{ status: string; receipt_id: string; domain: string; waf_rules_applied: string[] }>(
      '/api/v1/webservers/restore',
      {
        method: 'POST',
        body: JSON.stringify({ domain }),
      },
    ),
};
