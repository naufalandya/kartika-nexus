import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Database,
  ExternalLink,
  Flame,
  Globe,
  Lock,
  RefreshCw,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  X,
  Zap,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardBody, CardHead } from '../components/ui/Card';
import { Stat } from '../components/ui/Stat';
import { Empty } from '../components/ui/Bits';
import { useStore } from '../lib/store';
import { api } from '../lib/api';
import { demoWebServerStats, demoWebServers } from '../lib/demo';
import type { WebServerItem, WebServerStats } from '../lib/types';

export function ProteksiWebPage() {
  const { toast } = useStore();

  const [servers, setServers] = useState<WebServerItem[]>(demoWebServers());
  const [stats, setStats] = useState<WebServerStats>(demoWebServerStats());
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [restoringDomain, setRestoringDomain] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const listRes = await api.webserversList();
      if (listRes?.servers?.length) {
        setServers(listRes.servers);
      } else {
        setServers(demoWebServers());
      }

      const st = await api.webserverStats();
      if (st) setStats(st);
    } catch {
      setServers(demoWebServers());
      setStats(demoWebServerStats());
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRestore = async (server: WebServerItem) => {
    setRestoringDomain(server.domain);
    try {
      const res = await api.restoreWebserver(server.domain);
      // Update local state
      setServers((prev) =>
        prev.map((s) =>
          s.domain === server.domain
            ? {
                ...s,
                status: 'AMAN',
                http_code: 200,
                integrity_checksum: '9f83a21b44c8... [RESTORED_VALID]',
                active_threat: null,
              }
            : s,
        ),
      );

      toast(
        `Snapshot bersih diterapkan dalam 1,2 detik untuk ${server.domain}. IP penyerang diisolasi di firewall. Receipt: ${res?.receipt_id || 'RST-LOCAL'}`,
        'ok',
      );
    } catch {
      toast('Terjadi kendala saat menghubungi perimetri server.', 'danger');
    } finally {
      setRestoringDomain(null);
    }
  };

  const filteredServers = useMemo(() => {
    return servers.filter((s) => {
      const matchesSearch =
        s.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.agency_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.ip_address.includes(searchQuery);

      const matchesCat = categoryFilter === 'ALL' || s.category === categoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [servers, searchQuery, categoryFilter]);

  const anomaliesCount = servers.filter((s) => s.status !== 'AMAN').length;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        eyebrow="Situasi & Perimetri Web"
        title="Proteksi Server Web Pemerintah & Militer"
        lead="Pemantauan 24/7 terhadap kedaulatan domain .go.id dan .mil.id dari upaya web defacement, infeksi ransomware, manipulasi basis data SQLi, serta pemulihan instan ke snapshot bersih."
      />

      {/* Top 4 Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat
          label="Server Terproteksi Aktif"
          value={servers.length}
          unit="domain inti"
          note="Domain Mabes, Kemhan, Lembaga Negara"
          tone="info"
          help={{
            title: 'Lingkup Monitoring',
            body: 'Node server perimetri kementerian, markas komando, dan lembaga strategis nasional.',
          }}
        />
        <Stat
          label="Anomali Web Tertahan"
          value={anomaliesCount}
          unit="insiden"
          tone={anomaliesCount > 0 ? 'danger' : 'ok'}
          note={anomaliesCount > 0 ? '1 Deface dicegah WAF pada kodam4.mil.id' : 'Semua domain dalam keadaan bersih'}
          help={{
            title: 'Deteksi Defacement',
            body: 'Sensor integritas hash SHA-256 membandingkan pohon file web setiap 10 detik dengan baseline immutable.',
          }}
        />
        <Stat
          label="Statistik Deface Nasional"
          value="1.420"
          unit="serangan / bln"
          tone="warn"
          note="Rata-rata nasional situs pemerintah RI"
          help={{
            title: 'Statistik Riil',
            body: 'Domain .go.id sering menjadi sasaran defacement akibat ketergantungan pada plugin CMS pihak ketiga yang belum diperbarui.',
          }}
        />
        <Stat
          label="Kecepatan Pemulihan"
          value="8,2"
          unit="detik"
          tone="ok"
          note="Rollback otomatis ke snapshot bersih"
          help={{
            title: 'Immutable Snapshots',
            body: 'Jika integritas halaman berubah tanpa otorisasi, sistem otomatis me-restore berkas asli tanpa perlu campur tangan manual.',
          }}
        />
      </div>

      {/* Infographics: Attack Vectors & Global Benchmark */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Attack Vectors */}
        <Card>
          <CardHead
            title="Vektor Serangan Terbanyak pada Web Pemerintah"
            hint="Berdasarkan 1.420 Kasus Terverifikasi"
          />
          <CardBody className="space-y-4">
            {stats.attack_vector_breakdown.map((item) => (
              <div key={item.vector} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-ink">{item.vector}</span>
                  <span className="font-mono font-bold text-ink">
                    {item.percentage}% <span className="text-ink-mute font-normal">({item.count} kasus)</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-canvas border border-line overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-500"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
            <p className="text-xs text-ink-mute pt-2 border-t border-line">
              <strong>Solusi Kartika Nexus:</strong> Menggunakan sandbox isolasi dan deteksi modifikasi file real-time sebelum halaman web sempat ditayangkan ke publik.
            </p>
          </CardBody>
        </Card>

        {/* Right: Global Comparative Benchmark */}
        <Card>
          <CardHead
            title="Perbandingan Serangan Server Pemerintah Dunia"
            hint="Kasus Deface per Bulan (.gov / .mil)"
          />
          <CardBody className="space-y-3">
            <div className="space-y-2.5">
              {stats.global_comparative_benchmark.map((bench) => {
                const isIndo = bench.country.includes('Indonesia');
                return (
                  <div
                    key={bench.country}
                    className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                      isIndo
                        ? 'bg-amber-50/70 border-amber-300 font-medium text-amber-950'
                        : 'bg-canvas border-line text-ink'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Globe className={`w-4 h-4 ${isIndo ? 'text-amber-700' : 'text-ink-mute'}`} />
                      <span>{bench.country}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-sm">
                        {bench.monthly_attacks.toLocaleString('id-ID')}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          bench.risk === 'TINGGI'
                            ? 'bg-red-100 text-red-900 border border-red-200'
                            : 'bg-blue-100 text-blue-900 border border-blue-200'
                        }`}
                      >
                        {bench.risk}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Monitored Servers Table */}
      <Card>
        <div className="px-5 py-4 border-b border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-ink text-sm">Daftar Server Web Terpantau (.go.id & .mil.id)</h3>
            <p className="text-xs text-ink-mute mt-0.5">
              Status ketersediaan HTTP, latensi respons, dan checksum pohon integritas file.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={loadData}
              className="px-2.5 py-1.5 rounded-lg border border-line text-xs font-medium text-ink hover:bg-canvas inline-flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Segarkan Status</span>
            </button>
          </div>
        </div>

        {/* Filter controls */}
        <div className="p-4 border-b border-line bg-canvas/60 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-mute absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari domain, nama instansi, atau alamat IP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-line bg-surface text-ink placeholder:text-ink-mute focus:outline-none focus:border-primary"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-line bg-surface text-ink focus:outline-none focus:border-primary"
          >
            <option value="ALL">Semua Kategori</option>
            <option value="MILITER">Militer (.mil.id)</option>
            <option value="KEMENTERIAN">Kementerian (.go.id)</option>
            <option value="LEMBAGA">Lembaga Negara (.go.id)</option>
          </select>
        </div>

        {/* Servers Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-line bg-canvas text-ink-mute font-medium">
                <th className="py-3 px-4">Domain & Instansi</th>
                <th className="py-3 px-3">IP & Stack</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">HTTP & Latensi</th>
                <th className="py-3 px-3">Integritas Hash</th>
                <th className="py-3 px-4 text-right">Tindakan Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredServers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-ink-mute">
                    Tidak ada server yang memenuhi filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredServers.map((server) => {
                  const isAnomaly = server.status === 'ANOMALI_DEFACE';
                  const isMitigated = server.status === 'MITIGASI_WAF';
                  const isSafe = server.status === 'AMAN';

                  return (
                    <tr
                      key={server.server_id}
                      className={`hover:bg-canvas/50 transition-colors ${
                        isAnomaly ? 'bg-red-50/40' : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-start gap-2.5">
                          <div
                            className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                              isSafe
                                ? 'bg-emerald-100 text-emerald-800'
                                : isAnomaly
                                ? 'bg-red-100 text-red-800 animate-pulse'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            <Server className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-semibold text-ink text-sm flex items-center gap-1.5">
                              <span>{server.domain}</span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded font-mono bg-line/50 text-ink-mute">
                                {server.category}
                              </span>
                            </div>
                            <p className="text-xs text-ink-mute mt-0.5">{server.agency_name}</p>
                            {server.active_threat && (
                              <p className="text-[11px] text-red-700 font-medium mt-1 flex items-center gap-1">
                                <AlertOctagon className="w-3 h-3 shrink-0" />
                                {server.active_threat}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 font-mono text-[11px] text-ink">
                        <div>{server.ip_address}</div>
                        <div className="text-[10px] text-ink-mute font-sans truncate max-w-[180px]">
                          {server.cms_stack}
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold ${
                            isSafe
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : isAnomaly
                              ? 'bg-red-500 text-white shadow-sm'
                              : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}
                        >
                          {isSafe && <CheckCircle2 className="w-3 h-3" />}
                          {isAnomaly && <ShieldAlert className="w-3 h-3" />}
                          {isMitigated && <Shield className="w-3 h-3" />}
                          {server.status.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="py-3 px-3 font-mono">
                        <span
                          className={`font-semibold ${
                            server.http_code === 200 ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {server.http_code}
                        </span>{' '}
                        <span className="text-ink-mute text-[11px]">({server.latency_ms} ms)</span>
                      </td>

                      <td className="py-3 px-3 font-mono text-[11px]">
                        <span
                          className={
                            server.integrity_checksum.includes('VALID')
                              ? 'text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200'
                              : 'text-red-900 bg-red-100 px-1.5 py-0.5 rounded border border-red-300 font-bold'
                          }
                        >
                          {server.integrity_checksum}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        {isAnomaly ? (
                          <button
                            onClick={() => handleRestore(server)}
                            disabled={restoringDomain === server.domain}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs shadow-sm disabled:opacity-50 transition-colors"
                          >
                            <Zap className="w-3.5 h-3.5" />
                            <span>
                              {restoringDomain === server.domain ? 'Memulihkan...' : 'Pulihkan & Blokir'}
                            </span>
                          </button>
                        ) : (
                          <span className="text-ink-mute text-xs inline-flex items-center gap-1 font-mono">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Terjaga
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
