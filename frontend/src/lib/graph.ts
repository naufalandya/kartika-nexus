import type { GraphNode, GraphPayload } from './types';

export const FALLBACK_GRAPH: GraphPayload = {
  hybrid_correlation_detected: true,
  nodes: [
    { id: 'ACTOR-STORM-0492', label: 'APT-STORM-0492', type: 'ThreatActor', metadata: { confidence: 0.94 } },
    {
      id: 'CYB-MODBUS-01',
      label: 'Perintah ilegal ke saklar trafo (Port 502)',
      type: 'CyberEvent',
      metadata: { severity: 'CRITICAL', ip: '91.240.118.172' },
    },
    { id: 'ASSET-KODAM4', label: 'Kodam IV/Diponegoro', type: 'TargetAsset', metadata: { region: 'Jawa Tengah' } },
    { id: 'CLUSTER-BOT-01', label: 'Klaster buzzer Delta (84 akun)', type: 'SocialCluster', metadata: { accounts: 84 } },
    {
      id: 'COG-HOAX-01',
      label: 'Hoaks: server & listrik Kodam IV lumpuh',
      type: 'CognitiveCampaign',
      metadata: { bot_score: 0.94 },
    },
  ],
  edges: [],
};

export interface NodeStory {
  apaIni: string;
  kenapaPenting: string;
  bukti: string[];
}

/** One sentence for "what", one for "so what", and the evidence folded away. */
export function nodeStory(node: GraphNode): NodeStory {
  const label = node.label || '';

  switch (node.type) {
    case 'ThreatActor':
      return {
        apaIni: `Sindikat peretas ${label} yang mengendalikan serangan teknis dan akun bot sekaligus.`,
        kenapaPenting: 'Membuktikan serangan server dan keributan medsos bukan dua kejadian terpisah.',
        bukti: [
          `Subnet server pengendali (C2) identik dengan infrastruktur ${label}.`,
          'Serangan teknis selalu diikuti ledakan unggahan bot dalam 12 detik.',
          'Sidik jari payload cocok 94,2% dengan basis intelijen Pussiberad.',
        ],
      };
    case 'CyberEvent':
      return {
        apaIni: `Paket serangan ${label} yang tertangkap sensor router dan panel trafo di lapangan.`,
        kenapaPenting: 'Bertujuan melumpuhkan alat fisik agar klaim hoaks di medsos terlihat benar.',
        bukti: [
          'Dikirim berulang ke port krusial (502 / 22 / 80).',
          'Dua belas detik setelah paket ini masuk, 84 akun bot mulai mengunggah.',
          `Tingkat bahaya: ${node.metadata?.severity ?? 'CRITICAL'}.`,
        ],
      };
    case 'TargetAsset':
      return {
        apaIni: `Fasilitas TNI AD di ${label} yang menjadi sasaran serangan teknis dan opini sekaligus.`,
        kenapaPenting: 'Perlu dua langkah serentak: blokir IP di router dan rilis kontra-narasi resmi.',
        bukti: [
          'Lonjakan paket anomali pada gateway router dan kontroler SCADA.',
          `Nama "${label}" menjadi sasaran tagar provokasi pada menit yang sama.`,
        ],
      };
    case 'SocialCluster':
      return {
        apaIni: `Kelompok akun otomatis ${label} yang dijalankan dari satu skrip terpusat.`,
        kenapaPenting: 'Bukan keluhan warga organik, tetapi operasi psikologis terkoordinasi.',
        bukti: [
          '84 akun mengunggah kalimat identik dalam rentang kurang dari 15 detik.',
          'Unggahan pertama terpaut 12 detik dari dimulainya serangan siber.',
        ],
      };
    default:
      return {
        apaIni: `Narasi disinformasi "${label}" yang diviralkan klaster akun robot.`,
        kenapaPenting: 'Jika tidak diluruskan Dispenad, bisa memicu kepanikan warga sekitar markas.',
        bukti: [
          'Kemiripan struktur kalimat antar-akun mencapai 96%.',
          'Diunggah bertepatan dengan percobaan intrusi pada port 502 dan 22.',
        ],
      };
  }
}

export interface Connection {
  relation: string;
  to: GraphNode;
  because: string;
}

export function connectionsFor(
  node: GraphNode,
  slots: { actor: GraphNode; cyber: GraphNode; social: GraphNode; target: GraphNode },
): Connection[] {
  const { actor, cyber, social, target } = slots;

  switch (node.type) {
    case 'ThreatActor':
      return [
        { relation: 'Mengomandoi', to: cyber, because: 'Server C2 memerintahkan pengiriman paket serangan.' },
        { relation: 'Menggerakkan', to: social, because: 'Skrip 84 akun bot aktif 12 detik setelah serangan.' },
        { relation: 'Menyasar', to: target, because: 'Target prioritas pelumpuhan dan provokasi opini.' },
      ];
    case 'CyberEvent':
      return [
        { relation: 'Dikendalikan oleh', to: actor, because: 'Kecocokan sidik jari paket dan infrastruktur C2.' },
        { relation: 'Menyerang', to: target, because: 'Paket tertangkap di router dan panel listrik port 502.' },
        { relation: 'Berkorelasi dengan', to: social, because: 'Selisih waktu hanya 12 detik.' },
      ];
    case 'TargetAsset':
      return [
        { relation: 'Diserang oleh', to: cyber, because: 'Percobaan pelumpuhan jaringan dan gardu listrik.' },
        { relation: 'Diprovokasi oleh', to: social, because: 'Kampanye tagar menyebut nama markas ini.' },
        { relation: 'Dalang', to: actor, because: 'Operasi lintas-domain oleh sindikat yang sama.' },
      ];
    default:
      return [
        { relation: 'Dikomandoi oleh', to: actor, because: 'Diaktifkan dari pusat kendali yang sama.' },
        { relation: 'Dipicu oleh', to: cyber, because: 'Memanfaatkan gangguan teknis agar hoaks dipercaya.' },
        { relation: 'Menyasar', to: target, because: 'Memicu kepanikan warga di sekitar markas.' },
      ];
  }
}

export const TIMELINE = [
  { time: '18:02:10', text: 'Perintah tulis register ilegal masuk ke panel trafo (port 502).', tone: 'danger' },
  { time: '18:02:14', text: 'Firewall gerbang mencatat lonjakan koneksi dari dua IP asing.', tone: 'warn' },
  { time: '18:02:22', text: '84 akun bot mulai mengunggah narasi kelumpuhan markas.', tone: 'warn' },
  { time: '18:02:31', text: 'Mesin korelasi menetapkan satu pengendali untuk kedua domain.', tone: 'info' },
] as const;
