import React from 'react';
import {
  ArrowRight,
  Globe,
  Map,
  MessageSquare,
  Server,
  Share2,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardBody, CardHead } from '../components/ui/Card';
import { Stat } from '../components/ui/Stat';
import { Empty } from '../components/ui/Bits';
import { ArchipelagoMap } from '../components/viz/ArchipelagoMap';
import { useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { severityMeta } from '../lib/data';
import { timeWib } from '../lib/format';

/** Three links, in order. This is the whole workflow on one card. */
const STEPS = [
  { n: 1, path: 'peta', icon: Map, title: 'Lihat anomali', body: 'Wilayah mana yang sedang diserang.' },
  { n: 2, path: 'korelasi', icon: Share2, title: 'Pahami hubungan', body: 'Apakah satu dalang yang sama.' },
  { n: 3, path: 'komando', icon: ShieldCheck, title: 'Eksekusi solusi', body: 'Blokir, isolasi, dan klarifikasi.' },
];

export function RingkasanPage() {
  const { sectors, cyber, cognitive, decision, selectedSector, setSelectedSector } = useStore();

  const critical = Math.round(sectors.reduce((n, s) => n + (s.critical_threats || 0), 0));
  const hybrid: number | null = decision?.hybrid_threat_index ?? null;

  const topThreats = [...cyber]
    .sort((a, b) => severityMeta(b.severity).rank - severityMeta(a.severity).rank)
    .slice(0, 5);

  const hottest = [...sectors].sort((a, b) => b.critical_threats - a.critical_threats)[0];

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        eyebrow="Situasi"
        title="Ringkasan Situasi"
        lead="Empat angka yang menentukan postur hari ini. Klik salah satunya untuk masuk ke detail."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat
          label="Log siber masuk"
          value={cyber.length}
          unit="paket"
          note="Dari router, firewall, dan SCADA"
          onClick={() => navigate('aliran')}
          help={{
            title: 'Dari mana angka ini?',
            body: 'Jumlah paket log yang diterima dari sensor router, firewall, dan panel SCADA di 15 Kodam.',
          }}
        />
        <Stat
          label="Ancaman kritis"
          value={critical}
          unit="insiden"
          tone={critical > 0 ? 'danger' : 'ok'}
          note={hottest ? `Terbanyak: ${hottest.target_sector}` : undefined}
          onClick={() => navigate('ancaman')}
          help={{
            title: 'Apa itu kritis?',
            body: 'Insiden yang bisa langsung melumpuhkan alat fisik — misalnya perintah ilegal ke saklar trafo.',
          }}
        />
        <Stat
          label="Unggahan buzzer"
          value={cognitive.length}
          unit="postingan"
          tone="warn"
          note="Terlacak di X dan Telegram"
          onClick={() => navigate('sentimen')}
          help={{
            title: 'Kenapa dipantau?',
            body: 'Serangan teknis sering dibarengi kampanye akun bot agar publik percaya markas benar-benar lumpuh.',
          }}
        />
        <Stat
          label="Indeks hibrida"
          value={hybrid === null ? '—' : `${Math.round(hybrid * 100)}%`}
          tone="info"
          note={hybrid === null ? 'Jalankan Investigasi AI' : 'Jeda siber ↔ medsos: 12 detik'}
          onClick={() => navigate('korelasi')}
          help={{
            title: 'Arti skor ini',
            body: 'Seberapa kuat bukti bahwa serangan teknis dan kampanye medsos berasal dari satu pengendali.',
          }}
        />
      </div>

      {/* Dua Pilar Operasional Mandiri: Sentimen Medsos & Proteksi Web Gov */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Pilar 1: Radar Sentimen Medsos */}
        <div
          onClick={() => navigate('sentimen')}
          className="p-4 rounded-xl border border-line bg-surface hover:border-primary/50 hover:shadow-card transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-2 font-semibold text-sm text-ink">
                <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
                  <MessageSquare className="w-4 h-4" />
                </span>
                Radar Sentimen & Opini Publik
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-100 text-red-900 border border-red-200">
                76.5% BOTNET
              </span>
            </div>
            <p className="text-xs text-ink-mute leading-relaxed">
              Monitoring sentimen warga ke pemerintah & militer lintas platform (X, Telegram, TikTok, IG). Terdeteksi hoaks darurat militer via tagar viral.
            </p>
            <div className="flex items-center gap-1.5 mt-3 flex-wrap">
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-canvas border border-line text-primary font-semibold">
                #DaruratMiliter (+340%)
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-canvas border border-line text-ink-mute">
                #ServerMiliterBobol
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-canvas border border-line text-ink-mute">
                #TNIAD
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs font-semibold text-primary">
            <span>Buka Radar Sentimen & Klarifikasi</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </div>
        </div>

        {/* Pilar 2: Proteksi Server Web Pemerintah & Militer */}
        <div
          onClick={() => navigate('webserver')}
          className="p-4 rounded-xl border border-line bg-surface hover:border-primary/50 hover:shadow-card transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-2 font-semibold text-sm text-ink">
                <span className="p-1.5 rounded-lg bg-blue-100 text-blue-800">
                  <Globe className="w-4 h-4" />
                </span>
                Proteksi Server Web (.go.id & .mil.id)
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-900 border border-amber-200">
                1 DEFACE DICEGAH
              </span>
            </div>
            <p className="text-xs text-ink-mute leading-relaxed">
              Perimetri web pemerintah dari defacement, ransomware, & SQLi. Rata-rata nasional 1.420 serangan/bulan; dipulihkan dalam 8,2 detik via snapshot.
            </p>
            <div className="flex items-center gap-1.5 mt-3 flex-wrap">
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                kemhan.go.id (AMAN)
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                tniad.mil.id (AMAN)
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-red-50 text-red-800 border border-red-200 font-bold">
                kodam4.mil.id (TERCEGAH)
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs font-semibold text-primary">
            <span>Buka Proteksi Web Gov & Pulihkan</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3 overflow-hidden">
          <CardHead
            title="Sebaran wilayah"
            hint="Klik titik untuk memilih wilayah komando"
            actions={
              <button type="button" onClick={() => navigate('peta')} className="btn btn-sm btn-quiet">
                Peta penuh
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            }
          />
          <CardBody>
            <ArchipelagoMap
              sectors={sectors}
              selected={selectedSector}
              onSelect={(s) => {
                setSelectedSector(s);
                navigate('peta');
              }}
              height="h-[17rem]"
            />
          </CardBody>
        </Card>

        <Card className="lg:col-span-2 overflow-hidden flex flex-col">
          <CardHead
            title="Ancaman teratas"
            hint="Diurutkan menurut tingkat bahaya"
            actions={
              <button type="button" onClick={() => navigate('ancaman')} className="btn btn-sm btn-quiet">
                Semua
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            }
          />
          {topThreats.length === 0 ? (
            <Empty
              title="Belum ada ancaman tercatat"
              hint="Jalankan Simulasi di bar atas untuk mengisi data uji."
            />
          ) : (
            <ul className="divide-y divide-line">
              {topThreats.map((ev, i) => {
                const sev = severityMeta(ev.severity);
                return (
                  <li key={ev.event_id ?? i}>
                    <button
                      type="button"
                      onClick={() => navigate('ancaman')}
                      className="w-full text-left px-5 sm:px-6 py-3 hover:bg-canvas transition-colors duration-150 flex items-center gap-3"
                    >
                      <span className={`dot ${sev.dot}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-medium truncate">{ev.attack_type}</span>
                        <span className="block text-xs text-ink-mute truncate">
                          {ev.target_sector} &middot; {timeWib(ev.timestamp)} WIB
                        </span>
                      </span>
                      <span className={`chip ${sev.chip}`}>{sev.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <CardHead title="Alur kerja tiga langkah" hint="Urutan baku dari deteksi ke tindakan" />
        <CardBody className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.n}
                type="button"
                onClick={() => navigate(s.path)}
                className="group text-left rounded-xl border border-line p-4 hover:border-line-strong hover:bg-canvas transition-colors duration-150"
              >
                <span className="flex items-center gap-2 mb-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-brand-50 text-brand-800 text-xs font-semibold tabular-nums">
                    {s.n}
                  </span>
                  <Icon className="w-4 h-4 text-ink-mute" strokeWidth={1.75} />
                </span>
                <span className="block text-base font-semibold">{s.title}</span>
                <span className="block text-base text-ink-mute mt-0.5">{s.body}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-700">
                  Buka
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </CardBody>
      </Card>
    </div>
  );
}
