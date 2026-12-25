export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type SourceCategory =
  | 'JARINGAN_ROUTER'
  | 'SCADA_LISTRIK'
  | 'RADAR_MEDSOS'
  | 'SATELIT_RADAR'
  | 'SERVER_INTRANET';

export interface DataSource {
  source_id: string;
  name: string;
  category: SourceCategory | string;
  wilayah_kodam: string;
  provinsi_kota: string;
  ip_endpoint: string;
  acquisition_method?: string;
  protocol: string;
  status: string;
  latency_ms?: number;
  throughput_pps?: number;
  current_pps?: number;
  current_latency_ms?: number;
  description: string;
  live_packet_count?: number;
}

export interface CyberEvent {
  event_id: string;
  timestamp: string;
  source_ip: string;
  target_sector: string;
  dest_port: number;
  attack_type: string;
  severity: Severity | string;
  signature?: string;
  source_id?: string;
  protocol?: string;
  acquisition_method?: string;
  raw_payload?: string;
}

export interface CognitivePost {
  post_id: string;
  timestamp: string;
  platform: string;
  author_masked: string;
  content: string;
  bot_probability: number;
  target_institution: string;
}

export interface SectorThreat {
  target_sector: string;
  total_events: number;
  critical_threats: number;
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'ThreatActor' | 'CyberEvent' | 'TargetAsset' | 'SocialCluster' | 'CognitiveCampaign' | string;
  metadata?: Record<string, any>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relationship: string;
  score: number;
}

export interface GraphPayload {
  nodes: GraphNode[];
  edges: GraphEdge[];
  hybrid_correlation_detected?: boolean;
}

export interface DispatchRecord {
  receipt_id: string;
  timestamp: string;
  action_type: string;
  action_label: string;
  target_wilayah: string;
  target_source_id?: string;
  recipient: string;
  detail: string;
  delivery_mode: string;
  status: string;
}

/** Where the numbers on screen actually came from. Never guess this. */
export type FeedOrigin = 'live' | 'demo';

export interface TrendingHashtag {
  tag: string;
  count: number;
  spike: string;
  sentiment: 'POSITIF' | 'NETRAL' | 'WASPADA' | 'PROVOKASI' | string;
  category: string;
}

export interface SentimentPost {
  post_id: string;
  timestamp: string;
  platform: string;
  author_masked: string;
  author_type: 'BOTNET_SWARM' | 'WARGA_ASLI' | string;
  content: string;
  sentiment: 'POSITIF' | 'NETRAL' | 'WASPADA' | 'PROVOKASI' | string;
  bot_probability: number;
  hashtags: string[];
  target_institution: string;
  verified_debunked?: boolean;
}

export interface SentimentOverview {
  status: string;
  monitored_nodes: number;
  total_posts_analyzed: number;
  overall_sentiment: {
    positif_pct: number;
    netral_pct: number;
    waspada_pct: number;
    provokasi_pct: number;
  };
  bot_vs_organic: {
    bot_ratio_pct: number;
    organic_ratio_pct: number;
    detected_bot_clusters: number;
    primary_botnet_origin: string;
  };
  trending_hashtags: TrendingHashtag[];
  disinformation_alert: {
    active: boolean;
    topic: string;
    threat_level: string;
    recommendation: string;
  };
}

export interface WebServerItem {
  server_id: string;
  domain: string;
  agency_name: string;
  category: string;
  ip_address: string;
  status: 'AMAN' | 'ANOMALI_DEFACE' | 'RANSOMWARE_ATTEMPT' | 'MITIGASI_WAF' | string;
  http_code: number;
  latency_ms: number;
  integrity_checksum: string;
  last_checked: string;
  cms_stack: string;
  active_threat?: string | null;
}

export interface AttackVectorStat {
  vector: string;
  percentage: number;
  count: number;
}

export interface CountryBenchmark {
  country: string;
  monthly_attacks: number;
  risk: string;
}

export interface WebServerStats {
  national_monthly_defacements: number;
  avg_time_to_detect_min: number;
  avg_time_to_restore_sec: number;
  attack_vector_breakdown: AttackVectorStat[];
  global_comparative_benchmark: CountryBenchmark[];
}

/**
 * Bahan kontra-narasi yang disusun sistem untuk perwira penerangan.
 * Selalu berstatus draf: `requires_approval` tidak pernah dilewati di UI.
 */
export interface CounterContent {
  status: string;
  receipt_id: string;
  wilayah: string;
  target_hashtags: string[];
  generated_by: string;
  requires_approval: boolean;
  approver_role: string;
  timestamp: string;
  content: {
    kartu_siar: { judul: string; poin: string[] };
    poin_bicara: string[];
    imbauan: string;
  };
}
