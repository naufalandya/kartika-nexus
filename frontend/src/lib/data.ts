import type { DataSource, Severity } from './types';

export { SEED_SOURCES } from './seed-sources';

/* ------------------------------------------------------------------------- *
 * Territory: 15 Kodam + Mabes Pussiberad.
 * x / y are percentages on the archipelago map canvas.
 * ------------------------------------------------------------------------- */
export interface KodamNode {
  name: string;
  shortName: string;
  city: string;
  region: string;
  x: number;
  y: number;
}

export const NATIONAL = 'Seluruh Indonesia (15 Kodam)';

export const KODAM_NODES: KodamNode[] = [
  { name: 'Kodam Iskandar Muda', shortName: 'IM / Aceh', city: 'Banda Aceh', region: 'Aceh', x: 7, y: 18 },
  { name: 'Kodam I/Bukit Barisan', shortName: 'I / Bukit Barisan', city: 'Medan', region: 'Sumut, Sumbar, Riau, Kepri', x: 14, y: 30 },
  { name: 'Kodam II/Sriwijaya', shortName: 'II / Sriwijaya', city: 'Palembang', region: 'Sumsel, Jambi, Lampung, Babel', x: 22, y: 58 },
  { name: 'Mabes Pussiberad', shortName: 'Mabes Pussiberad', city: 'Jakarta Pusat', region: 'Komando Siber Pusat TNI AD', x: 28, y: 71 },
  { name: 'Kodam Jaya', shortName: 'Kodam Jaya', city: 'Jakarta Timur', region: 'Jakarta, Bekasi, Tangerang, Depok', x: 27, y: 75 },
  { name: 'Kodam III/Siliwangi', shortName: 'III / Siliwangi', city: 'Bandung', region: 'Jawa Barat & Banten', x: 30, y: 78 },
  { name: 'Kodam IV/Diponegoro', shortName: 'IV / Diponegoro', city: 'Semarang', region: 'Jawa Tengah & DIY', x: 36, y: 77 },
  { name: 'Kodam V/Brawijaya', shortName: 'V / Brawijaya', city: 'Surabaya', region: 'Jawa Timur', x: 42, y: 79 },
  { name: 'Kodam IX/Udayana', shortName: 'IX / Udayana', city: 'Denpasar', region: 'Bali, NTB, NTT', x: 49, y: 83 },
  { name: 'Kodam XII/Tanjungpura', shortName: 'XII / Tanjungpura', city: 'Pontianak', region: 'Kalbar & Kalteng', x: 35, y: 46 },
  { name: 'Kodam VI/Mulawarman', shortName: 'VI / Mulawarman', city: 'Balikpapan (IKN)', region: 'Kaltim (IKN), Kalsel, Kaltara', x: 47, y: 44 },
  { name: 'Kodam XIV/Hasanuddin', shortName: 'XIV / Hasanuddin', city: 'Makassar', region: 'Sulsel, Sulbar, Sultra', x: 56, y: 63 },
  { name: 'Kodam XIII/Merdeka', shortName: 'XIII / Merdeka', city: 'Manado', region: 'Sulut, Gorontalo, Sulteng', x: 61, y: 36 },
  { name: 'Kodam XV/Pattimura', shortName: 'XV / Pattimura', city: 'Ambon', region: 'Maluku & Maluku Utara', x: 72, y: 58 },
  { name: 'Kodam XVIII/Kasuari', shortName: 'XVIII / Kasuari', city: 'Manokwari', region: 'Papua Barat & Pabar Daya', x: 81, y: 49 },
  { name: 'Kodam XVII/Cenderawasih', shortName: 'XVII / Cenderawasih', city: 'Jayapura', region: 'Papua & Papua Tengah', x: 92, y: 58 },
];

export const kodamByName = (name: string) => KODAM_NODES.find((k) => k.name === name);

/* ------------------------------------------------------------------------- *
 * Presentation metadata — one place, so no page re-invents a colour or label.
 * ------------------------------------------------------------------------- */
export const CATEGORY_META: Record<string, { label: string; short: string; chip: string }> = {
  JARINGAN_ROUTER: { label: 'Router & backbone jaringan', short: 'Router', chip: 'chip-info' },
  SCADA_LISTRIK: { label: 'SCADA & gardu listrik', short: 'SCADA', chip: 'chip-warn' },
  RADAR_MEDSOS: { label: 'Radar OSINT & media sosial', short: 'OSINT', chip: 'chip' },
  SATELIT_RADAR: { label: 'Satelit VSAT & IoT perbatasan', short: 'Satelit', chip: 'chip-ok' },
  SERVER_INTRANET: { label: 'Database CDC & intranet', short: 'Database', chip: 'chip' },
};

export const categoryMeta = (id: string) => CATEGORY_META[id] ?? CATEGORY_META.JARINGAN_ROUTER;

export const SEVERITY_META: Record<
  string,
  { label: string; chip: string; dot: string; rank: number }
> = {
  CRITICAL: { label: 'Kritis', chip: 'chip-danger', dot: 'bg-danger-600', rank: 3 },
  HIGH: { label: 'Tinggi', chip: 'chip-warn', dot: 'bg-warn-600', rank: 2 },
  MEDIUM: { label: 'Sedang', chip: 'chip-info', dot: 'bg-info-600', rank: 1 },
  LOW: { label: 'Normal', chip: 'chip-ok', dot: 'bg-brand-600', rank: 0 },
};

export const severityMeta = (s: Severity | string) =>
  SEVERITY_META[String(s).toUpperCase()] ?? SEVERITY_META.MEDIUM;

export const ACQUISITION_PRESETS: { method: string; protocol: string }[] = [
  { method: 'Agent Rust gRPC Stream', protocol: 'gRPC HTTP/2 + eBPF XDP' },
  { method: 'Apache Kafka Event Bus', protocol: 'Kafka SASL/SSL (9092)' },
  { method: 'MQTT IoT Edge Broker', protocol: 'MQTT over TLS 1.3 (8883)' },
  { method: 'Industrial PLC Polling', protocol: 'Modbus TCP (502) / DNP3' },
  { method: 'Smart Grid IEC Telemetry', protocol: 'IEC 61850 MMS / GOOSE' },
  { method: 'OPC-UA Industrial PubSub', protocol: 'OPC-UA Binary TCP (4840)' },
  { method: 'Transmisi Satelit VSAT', protocol: 'SATCOM L-Band / Ku-Band' },
  { method: 'Debezium CDC Database Sync', protocol: 'PostgreSQL WAL CDC' },
  { method: 'WebSocket Firehose Crawler', protocol: 'WSS GraphQL / OSINT Stream' },
  { method: 'Webhook Push Receiver', protocol: 'HTTPS JSON Webhook + SSE' },
  { method: 'REST API Scheduled Pull', protocol: 'HTTPS REST JSON + mTLS' },
  { method: 'NetFlow & Syslog Collector', protocol: 'NetFlow v9 / Syslog 514' },
];

export const SOURCE_STATUSES = ['AKTIF', 'PEMELIHARAAN', 'TERISOLASI'] as const;

/* ------------------------------------------------------------------------- *
 * Plain-language context for a source. Deliberately one short line each —
 * cards show at most two of these; the rest lives in the detail drawer.
 * ------------------------------------------------------------------------- */
export interface SourceContext {
  alat: string;
  sumberData: string;
  logKirim: string;
  risiko: string;
}

const CONTEXT_BY_CATEGORY: Record<string, SourceContext> = {
  SCADA_LISTRIK: {
    alat: 'Panel saklar otomatis (PLC) dan sensor trafo di gardu listrik pangkalan.',
    sumberData: 'Sensor menempel di trafo: membaca tegangan dan tiap perintah buka/tutup saklar.',
    logKirim: 'Status tegangan dan peringatan sabotase saklar (Port 502).',
    risiko: 'Jika saklar dimatikan dari jarak jauh, markas dan radar kehilangan daya.',
  },
  SATELIT_RADAR: {
    alat: 'Modem satelit VSAT dan sensor radio pos perbatasan atau pulau terluar.',
    sumberData: 'Tidak ada kabel fiber di lokasi, jadi trafik radio direkam langsung di modem.',
    logKirim: 'Gangguan sinyal satelit dan percobaan penyadapan komunikasi pos.',
    risiko: 'Pos perbatasan bisa putus kontak total dengan markas komando.',
  },
  SERVER_INTRANET: {
    alat: 'Server basis data personel dan logistik di ruang server Kodam.',
    sumberData: 'Database mencatat siapa membuka, mengubah, atau menarik isi tabel.',
    logKirim: 'Audit log aktivitas tabel dan peringatan SQL Injection.',
    risiko: 'Data NRP prajurit, jadwal pergeseran pasukan, dan stok amunisi bisa bocor.',
  },
  RADAR_MEDSOS: {
    alat: 'Server pemindai media sosial (patroli siber) untuk wilayah tersebut.',
    sumberData: 'Memindai ribuan unggahan publik per menit di X, TikTok, dan Telegram.',
    logKirim: 'Deteksi akun bot atau buzzer dan narasi hoaks yang sedang diviralkan.',
    risiko: 'Serangan teknis sering dibarengi ribuan akun bot agar warga panik.',
  },
  JARINGAN_ROUTER: {
    alat: 'Server firewall dan router pintu internet di ruang Infolahta Kodam.',
    sumberData: 'Terpasang di jalur keluar-masuk internet markas; mencatat tiap koneksi asing.',
    logKirim: 'Koneksi masuk, percobaan tebak password SSH, dan banjir trafik DDoS.',
    risiko: 'Ini gerbang utama. Jika jebol, seluruh komputer di markas terpapar.',
  },
};

export const sourceContext = (src: DataSource): SourceContext =>
  CONTEXT_BY_CATEGORY[src.category] ?? CONTEXT_BY_CATEGORY.JARINGAN_ROUTER;

/* ------------------------------------------------------------------------- *
 * One-line reading of a raw packet. Headline is scannable; `sebab` is the
 * single sentence an operator needs — no paragraph, no emoji.
 * ------------------------------------------------------------------------- */
export function readCyberEvent(ev: { attack_type?: string; source_ip?: string; dest_port?: number }, src: DataSource) {
  const atk = (ev.attack_type || '').toLowerCase();
  const ip = ev.source_ip || '185.220.101.45';
  const port = ev.dest_port ?? 443;

  if (atk.includes('modbus') || port === 502)
    return {
      judul: `Perintah ilegal ke saklar trafo (Port ${port})`,
      sebab: `${ip} mengirim WRITE_COIL ke panel listrik ${src.name} untuk memutus daya markas.`,
    };
  if (atk.includes('ddos') || atk.includes('flood'))
    return {
      judul: `Banjir paket / DDoS ke gerbang jaringan (Port ${port})`,
      sebab: `${ip} membanjiri ${src.name} dengan koneksi palsu agar komunikasi ke Mabes terputus.`,
    };
  if (atk.includes('c2') || atk.includes('beacon'))
    return {
      judul: `Malware menghubungi server pengendali (Port ${port})`,
      sebab: `Ada perangkat di ${src.wilayah_kodam} yang diam-diam mengirim data ke ${ip}.`,
    };
  if (atk.includes('sql'))
    return {
      judul: 'Upaya pencurian tabel personel & logistik',
      sebab: `${ip} menyuntikkan UNION SELECT ke ${src.name} untuk menarik daftar prajurit.`,
    };
  if (atk.includes('brute') || atk.includes('ssh'))
    return {
      judul: 'Tebak password admin berulang (brute force SSH)',
      sebab: `${ip} mencoba lebih dari 400 kombinasi login di ${src.name} dalam 10 detik.`,
    };
  if (atk.includes('scan'))
    return {
      judul: 'Pemindaian port (pengintaian awal)',
      sebab: `${ip} memeriksa port mana yang terbuka di ${src.name} sebelum serangan utama.`,
    };
  return {
    judul: 'Laporan kesehatan alat (heartbeat)',
    sebab: `${src.name} melaporkan tegangan stabil dan trafik normal.`,
  };
}

export function readCognitivePost(post: { bot_probability?: number; author_masked?: string }, src: DataSource) {
  const prob = Math.round((post.bot_probability ?? 0.91) * 100);
  return {
    judul: `Klaster buzzer terdeteksi (${prob}% indikasi bot)`,
    sebab: `${post.author_masked ?? 'Akun anonim'} dan ratusan akun lain mengunggah isu serupa saat alat di ${src.wilayah_kodam} diserang.`,
  };
}
