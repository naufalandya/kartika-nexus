import type { CognitivePost, CyberEvent, DataSource, SectorThreat } from './types';

/**
 * Offline sample data. Everything produced here is surfaced to the operator
 * with a visible "Mode contoh" label — synthetic numbers must never be able
 * to pass themselves off as live telemetry.
 */

const IPS = ['185.220.101.45', '194.26.29.112', '45.142.212.10', '103.216.220.14', '91.240.118.172'];

const VECTORS: { type: string; sev: CyberEvent['severity']; note: string }[] = [
  { type: 'AuthorizedTelemetry', sev: 'LOW', note: 'Heartbeat & integrity frame terverifikasi' },
  { type: 'BruteForceSSH', sev: 'HIGH', note: 'Percobaan autentikasi anomali' },
  { type: 'ModbusCoilWrite', sev: 'CRITICAL', note: 'Penulisan register tanpa otorisasi' },
  { type: 'C2Beaconing', sev: 'CRITICAL', note: 'Beacon terenkripsi APT-STORM-0492' },
  { type: 'PortScan', sev: 'MEDIUM', note: 'Sapuan pengintaian perimeter diblokir' },
];

const portFor = (proto: string) =>
  proto.includes('502') ? 502 : proto.includes('8883') ? 8883 : proto.includes('9092') ? 9092 : 443;

export function demoCyber(src: DataSource, count = 8): CyberEvent[] {
  const now = Date.now();
  const proto = src.protocol || 'gRPC HTTP/2';
  const method = src.acquisition_method || 'Agent Rust gRPC Stream';

  return Array.from({ length: count }).map((_, i) => {
    const v = VECTORS[i % VECTORS.length];
    const ip = IPS[i % IPS.length];
    return {
      event_id: `PKT-${src.source_id.slice(-4)}-${1000 + i}`,
      timestamp: new Date(now - i * 3000).toISOString(),
      source_ip: ip,
      target_sector: src.wilayah_kodam,
      dest_port: portFor(proto),
      attack_type: v.type,
      severity: v.sev,
      signature: `[${proto}] ${v.note}`,
      source_id: src.source_id,
      protocol: proto,
      acquisition_method: method,
      raw_payload: `proto="${proto}" src=${ip} dst=${src.ip_endpoint} wilayah="${src.wilayah_kodam}" status=CAPTURED`,
    };
  });
}

export function demoCognitive(src: DataSource): CognitivePost[] {
  const now = Date.now();
  return [
    {
      post_id: `OSINT-${src.source_id}-01`,
      timestamp: new Date(now - 5000).toISOString(),
      platform: 'X / Twitter',
      author_masked: '@oposisi_garis_depan',
      content: `Sistem gardu dan komunikasi di ${src.wilayah_kodam} dikabarkan mengalami gangguan siber. #ServerMiliterBobol`,
      bot_probability: 0.94,
      target_institution: src.wilayah_kodam,
    },
    {
      post_id: `OSINT-${src.source_id}-02`,
      timestamp: new Date(now - 19000).toISOString(),
      platform: 'Telegram',
      author_masked: '@anon_nusantara_01',
      content: `Beredar klaim kelompok peretas asing menargetkan simpul ${src.name}.`,
      bot_probability: 0.91,
      target_institution: src.wilayah_kodam,
    },
    {
      post_id: `OSINT-${src.source_id}-03`,
      timestamp: new Date(now - 42000).toISOString(),
      platform: 'X / Twitter',
      author_masked: '@rakyat_kritis_88',
      content: `Warga ${src.provinsi_kota} melaporkan pemadaman mendadak bersamaan dengan tagar provokasi.`,
      bot_probability: 0.88,
      target_institution: src.wilayah_kodam,
    },
  ];
}

/** Baseline posture per territory so the map is never an empty grey field. */
const BASELINE: Record<string, [number, number]> = {
  'Kodam IV/Diponegoro': [50, 49],
  'Kodam VI/Mulawarman': [14, 4],
  'Kodam Jaya': [19, 6],
  'Mabes Pussiberad': [19, 6],
  'Kodam XVII/Cenderawasih': [11, 3],
};

export function demoSector(name: string): SectorThreat {
  const [total, critical] = BASELINE[name] ?? [4, 0];
  return { target_sector: name, total_events: total, critical_threats: critical };
}

export const DEMO_SITREP = `SITREP PUSSIBERAD TNI AD
Klasifikasi: RAHASIA
Status: DOKUMEN CONTOH (backend belum terhubung)

1. SITUASI
   Terdeteksi operasi hibrida di Kodam IV/Diponegoro: penulisan register Modbus
   tanpa otorisasi pada gardu pangkalan (18:02:10 WIB) diikuti 84 akun bot
   menyebarkan narasi kelumpuhan markas (18:02:22 WIB). Selisih 12 detik.

2. PENILAIAN
   Indeks ancaman hibrida 0,94. Dua domain serangan dinilai berasal dari satu
   pengendali yang sama (APT-STORM-0492).

3. TINDAKAN
   a. Isolasi jalur eksternal pada panel SCADA pangkalan.
   b. Blokir 2 alamat IP penyerang pada router gerbang.
   c. Rilis klarifikasi resmi melalui Penerangan Kodam.

4. PERMINTAAN
   Persetujuan Komandan untuk eskalasi postur ke SIAGA 1.

-- Jalankan Investigasi AI dengan backend aktif untuk laporan sebenarnya.`;

import type { SentimentOverview, SentimentPost, TrendingHashtag, WebServerItem, WebServerStats } from './types';

export const DEMO_TRENDING_HASHTAGS: TrendingHashtag[] = [
  { tag: '#DaruratMiliter', count: 14280, spike: '+340%', sentiment: 'PROVOKASI', category: 'HOAKS_VIRAL' },
  { tag: '#ServerMiliterBobol', count: 11200, spike: '+210%', sentiment: 'PROVOKASI', category: 'HOAKS_VIRAL' },
  { tag: '#WebGovDown', count: 8650, spike: '+85%', sentiment: 'WASPADA', category: 'ISU_TEKNIS' },
  { tag: '#PusatKomando', count: 7430, spike: '+62%', sentiment: 'WASPADA', category: 'ISU_PUBLIK' },
  { tag: '#TNIAD', count: 18920, spike: '+45%', sentiment: 'POSITIF', category: 'INSTITUSI' },
  { tag: '#KedaulatanDigital', count: 6540, spike: '+115%', sentiment: 'POSITIF', category: 'DUKUNGAN' },
  { tag: '#BongkarHoaks', count: 9410, spike: '+180%', sentiment: 'POSITIF', category: 'KLARIFIKASI' },
  { tag: '#ListrikPadam', count: 4320, spike: '+20%', sentiment: 'NETRAL', category: 'LAPORAN_WARGA' },
  { tag: '#JatengDaruratSiber', count: 3890, spike: '+140%', sentiment: 'PROVOKASI', category: 'BOTNET_CAMPAIGN' },
  { tag: '#IKNSiberDown', count: 2980, spike: '+95%', sentiment: 'PROVOKASI', category: 'BOTNET_CAMPAIGN' },
];

export function demoSentimentOverview(): SentimentOverview {
  return {
    status: 'MONITORING_ACTIVE',
    monitored_nodes: 15,
    total_posts_analyzed: 142580,
    overall_sentiment: {
      positif_pct: 52.4,
      netral_pct: 21.8,
      waspada_pct: 11.6,
      provokasi_pct: 14.2,
    },
    bot_vs_organic: {
      bot_ratio_pct: 76.5,
      organic_ratio_pct: 23.5,
      detected_bot_clusters: 4,
      primary_botnet_origin: 'VPN Tor Exit Nodes & Coordinated Proxy Swarm',
    },
    trending_hashtags: DEMO_TRENDING_HASHTAGS,
    disinformation_alert: {
      active: true,
      topic: 'Hoaks Kelumpuhan Server Komando & Isu Darurat Militer',
      threat_level: 'TINGGI',
      recommendation: 'Sebarkan himbauan resmi sebelum narasi mencapai engagement 50k.',
    },
  };
}

export function demoSentimentPosts(hashtag?: string, platform?: string, sentiment?: string): SentimentPost[] {
  const base: SentimentPost[] = [
    {
      post_id: 'SOC-DEMO-01',
      timestamp: new Date(Date.now() - 4000).toISOString(),
      platform: 'X / Twitter',
      author_masked: '@oposisi_garis_depan',
      author_type: 'BOTNET_SWARM',
      content:
        'Gawat! Dikabarkan pusat data komando militer lumpuh total diretas kelompok teroris asing. Bersiap darurat militer! #DaruratMiliter #ServerMiliterBobol',
      sentiment: 'PROVOKASI',
      bot_probability: 0.96,
      hashtags: ['#DaruratMiliter', '#ServerMiliterBobol'],
      target_institution: 'Mabes Pussiberad',
      verified_debunked: true,
    },
    {
      post_id: 'SOC-DEMO-02',
      timestamp: new Date(Date.now() - 15000).toISOString(),
      platform: 'Telegram',
      author_masked: '@intel_rakyat_bocor',
      author_type: 'BOTNET_SWARM',
      content:
        'Peringatan darurat: seluruh gardu SCADA dan portal resmi pertahanan tidak bisa diakses sejak 18.00 WIB. Negara diserang! #WebGovDown #ServerMiliterBobol',
      sentiment: 'PROVOKASI',
      bot_probability: 0.94,
      hashtags: ['#WebGovDown', '#ServerMiliterBobol'],
      target_institution: 'Kodam IV/Diponegoro',
      verified_debunked: true,
    },
    {
      post_id: 'SOC-DEMO-03',
      timestamp: new Date(Date.now() - 29000).toISOString(),
      platform: 'TikTok',
      author_masked: '@suaranetizen.tiktoker',
      author_type: 'WARGA_ASLI',
      content:
        'Halo min @TNIAD beneran ga sih rumor darurat militer di medsos? Tolong klarifikasi biar warga ga panik #TNIAD #BongkarHoaks #PusatKomando',
      sentiment: 'WASPADA',
      bot_probability: 0.12,
      hashtags: ['#TNIAD', '#BongkarHoaks', '#PusatKomando'],
      target_institution: 'TNI AD',
      verified_debunked: false,
    },
    {
      post_id: 'SOC-DEMO-04',
      timestamp: new Date(Date.now() - 44000).toISOString(),
      platform: 'Instagram',
      author_masked: '@fakta_pertahanan.id',
      author_type: 'WARGA_ASLI',
      content:
        'Masyarakat diimbau tetap tenang dan tidak termakan hoaks serangan teroris luar negeri. Sistem pertahanan siber kita siaga 24/7! #KedaulatanDigital #BongkarHoaks #TNIAD',
      sentiment: 'POSITIF',
      bot_probability: 0.08,
      hashtags: ['#KedaulatanDigital', '#BongkarHoaks', '#TNIAD'],
      target_institution: 'Masyarakat Luas',
      verified_debunked: false,
    },
    {
      post_id: 'SOC-DEMO-05',
      timestamp: new Date(Date.now() - 62000).toISOString(),
      platform: 'Facebook',
      author_masked: 'Komunitas Tanggap Siber',
      author_type: 'WARGA_ASLI',
      content:
        'Cek fakta kawan-kawan, situs Kemhan dan TNI beroperasi normal. Isu kelumpuhan massal disebarkan ribuan akun bot baru dibuat. #BongkarHoaks #TNIAD',
      sentiment: 'POSITIF',
      bot_probability: 0.05,
      hashtags: ['#BongkarHoaks', '#TNIAD'],
      target_institution: 'Publik',
      verified_debunked: false,
    },
    {
      post_id: 'SOC-DEMO-06',
      timestamp: new Date(Date.now() - 78000).toISOString(),
      platform: 'X / Twitter',
      author_masked: '@anon_cyber_ri',
      author_type: 'BOTNET_SWARM',
      content:
        'Operasi gabungan menembus firewall pertahanan nasional. Bocoran log segera dirilis di darkweb! #ServerMiliterBobol #JatengDaruratSiber',
      sentiment: 'PROVOKASI',
      bot_probability: 0.91,
      hashtags: ['#ServerMiliterBobol', '#JatengDaruratSiber'],
      target_institution: 'Kodam IV/Diponegoro',
      verified_debunked: true,
    },
    {
      post_id: 'SOC-DEMO-07',
      timestamp: new Date(Date.now() - 95000).toISOString(),
      platform: 'Telegram',
      author_masked: '@warga_semarang_update',
      author_type: 'WARGA_ASLI',
      content:
        'Info di Semarang listrik aman lancar jaya, ga ada yang padam seperti narasi viral di X. Hoaks jangan dipercaya ya lur! #BongkarHoaks #ListrikPadam',
      sentiment: 'POSITIF',
      bot_probability: 0.15,
      hashtags: ['#BongkarHoaks', '#ListrikPadam'],
      target_institution: 'Semarang, Jateng',
      verified_debunked: false,
    },
    {
      post_id: 'SOC-DEMO-08',
      timestamp: new Date(Date.now() - 110000).toISOString(),
      platform: 'TikTok',
      author_masked: '@pemuda_patriot26',
      author_type: 'WARGA_ASLI',
      content:
        'Prajurit Pussiberad bergerak cepat tangkal anomali siber tanpa internet luar. Mantap TNI AD terus jaga NKRI! #TNIAD #KedaulatanDigital',
      sentiment: 'POSITIF',
      bot_probability: 0.06,
      hashtags: ['#TNIAD', '#KedaulatanDigital'],
      target_institution: 'Mabes Pussiberad',
      verified_debunked: false,
    },
  ];

  let res = base;
  if (hashtag && hashtag !== 'ALL') {
    const h = hashtag.toLowerCase();
    res = res.filter((p) => p.hashtags.some((t) => t.toLowerCase() === h) || p.content.toLowerCase().includes(h));
  }
  if (platform && platform.toLowerCase() !== 'all') {
    const pf = platform.toLowerCase();
    res = res.filter((p) => p.platform.toLowerCase().includes(pf));
  }
  if (sentiment && sentiment.toLowerCase() !== 'all') {
    const s = sentiment.toUpperCase();
    res = res.filter((p) => p.sentiment.toUpperCase() === s);
  }
  return res;
}

export function demoWebServers(): WebServerItem[] {
  return [
    {
      server_id: 'SRV-MIL-01',
      domain: 'pussiberad.mil.id',
      agency_name: 'Pusat Siber TNI Angkatan Darat',
      category: 'MILITER',
      ip_address: '103.14.88.2',
      status: 'AMAN',
      http_code: 200,
      latency_ms: 12,
      integrity_checksum: '9f83a21b44c8... [VALID]',
      last_checked: 'Baru saja',
      cms_stack: 'Alpine Linux + Hardened Nginx + Rust WAF',
      active_threat: null,
    },
    {
      server_id: 'SRV-MIL-02',
      domain: 'tniad.mil.id',
      agency_name: 'Markas Besar TNI Angkatan Darat',
      category: 'MILITER',
      ip_address: '103.14.88.10',
      status: 'AMAN',
      http_code: 200,
      latency_ms: 18,
      integrity_checksum: '7c12d890fa33... [VALID]',
      last_checked: 'Baru saja',
      cms_stack: 'Enterprise Nginx + TLS 1.3 Strict',
      active_threat: null,
    },
    {
      server_id: 'SRV-MIL-03',
      domain: 'kodam4.mil.id',
      agency_name: 'Komando Daerah Militer IV/Diponegoro',
      category: 'MILITER',
      ip_address: '103.14.92.45',
      status: 'ANOMALI_DEFACE',
      http_code: 403,
      latency_ms: 34,
      integrity_checksum: 'e3b0c44298fc... [MISMATCH_INTERCEPTED]',
      last_checked: '12 detik lalu',
      cms_stack: 'Apache 2.4 + Custom Portal',
      active_threat: 'Percobaan injeksi web deface & file upload arbitrary (dicegah WAF lokal)',
    },
    {
      server_id: 'SRV-GOV-01',
      domain: 'kemhan.go.id',
      agency_name: 'Kementerian Pertahanan RI',
      category: 'KEMENTERIAN',
      ip_address: '103.28.114.5',
      status: 'AMAN',
      http_code: 200,
      latency_ms: 28,
      integrity_checksum: '4d99c7162b88... [VALID]',
      last_checked: 'Baru saja',
      cms_stack: 'Hardened Linux Web Core',
      active_threat: null,
    },
    {
      server_id: 'SRV-GOV-02',
      domain: 'kemenkeu.go.id',
      agency_name: 'Kementerian Keuangan RI',
      category: 'KEMENTERIAN',
      ip_address: '103.12.180.22',
      status: 'MITIGASI_WAF',
      http_code: 200,
      latency_ms: 25,
      integrity_checksum: '21bb990c74de... [VALID]',
      last_checked: '1 menit lalu',
      cms_stack: 'Cloudflare Gov Defense + Nginx Reverse Proxy',
      active_threat: 'Upaya SQL Injection terblokir di lapisan filtering',
    },
    {
      server_id: 'SRV-GOV-03',
      domain: 'bkn.go.id',
      agency_name: 'Badan Kepegawaian Negara',
      category: 'LEMBAGA',
      ip_address: '103.55.37.19',
      status: 'AMAN',
      http_code: 200,
      latency_ms: 42,
      integrity_checksum: 'ab65c4019283... [VALID]',
      last_checked: 'Baru saja',
      cms_stack: 'Kubernetes Microservices Gateway',
      active_threat: null,
    },
    {
      server_id: 'SRV-GOV-04',
      domain: 'polri.go.id',
      agency_name: 'Kepolisian Negara Republik Indonesia',
      category: 'LEMBAGA',
      ip_address: '103.111.20.1',
      status: 'AMAN',
      http_code: 200,
      latency_ms: 31,
      integrity_checksum: 'cc318029de41... [VALID]',
      last_checked: 'Baru saja',
      cms_stack: 'Nginx Enterprise Web Farm',
      active_threat: null,
    },
    {
      server_id: 'SRV-GOV-05',
      domain: 'kpu.go.id',
      agency_name: 'Komisi Pemilihan Umum RI',
      category: 'LEMBAGA',
      ip_address: '103.10.60.100',
      status: 'AMAN',
      http_code: 200,
      latency_ms: 37,
      integrity_checksum: '88ef21aa0019... [VALID]',
      last_checked: 'Baru saja',
      cms_stack: 'Anti-DDoS Shielded Edge',
      active_threat: null,
    },
    {
      server_id: 'SRV-GOV-06',
      domain: 'kominfo.go.id',
      agency_name: 'Kementerian Komunikasi dan Informatika',
      category: 'KEMENTERIAN',
      ip_address: '103.247.110.15',
      status: 'AMAN',
      http_code: 200,
      latency_ms: 29,
      integrity_checksum: '35ff819c991a... [VALID]',
      last_checked: 'Baru saja',
      cms_stack: 'Gov Cloud Core Platform',
      active_threat: null,
    },
  ];
}

export function demoWebServerStats(): WebServerStats {
  return {
    national_monthly_defacements: 1420,
    avg_time_to_detect_min: 1.4,
    avg_time_to_restore_sec: 8.2,
    attack_vector_breakdown: [
      { vector: 'CMS & Plugin Rentan (WP / Laravel / Joomla)', percentage: 48.0, count: 682 },
      { vector: 'Brute Force Kredensial & Admin Takeover', percentage: 26.0, count: 369 },
      { vector: 'SQL Injection & Dump Basis Data', percentage: 17.0, count: 241 },
      { vector: 'Serangan Volumetrik DDoS Layer 7', percentage: 9.0, count: 128 },
    ],
    global_comparative_benchmark: [
      { country: 'Indonesia (.go.id / .mil.id)', monthly_attacks: 1420, risk: 'TINGGI' },
      { country: 'Ukraina (.gov.ua)', monthly_attacks: 1310, risk: 'TINGGI' },
      { country: 'Amerika Serikat (.gov)', monthly_attacks: 1180, risk: 'SEDANG' },
      { country: 'India (.gov.in)', monthly_attacks: 980, risk: 'SEDANG' },
      { country: 'Brasil (.gov.br)', monthly_attacks: 870, risk: 'SEDANG' },
      { country: 'Filipina (.gov.ph)', monthly_attacks: 650, risk: 'SEDANG' },
    ],
  };
}
