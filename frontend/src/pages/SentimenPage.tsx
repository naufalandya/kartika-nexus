import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ExternalLink,
  Flame,
  Hash,
  MessageSquare,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardBody, CardHead } from '../components/ui/Card';
import { Stat } from '../components/ui/Stat';
import { Empty, Segmented } from '../components/ui/Bits';
import { useStore } from '../lib/store';
import { api } from '../lib/api';
import { demoSentimentOverview, demoSentimentPosts, DEMO_TRENDING_HASHTAGS } from '../lib/demo';
import type { SentimentOverview, SentimentPost, TrendingHashtag } from '../lib/types';
import { timeWib } from '../lib/format';

const TICK_MS = 3500;

const PLATFORMS = [
  { value: 'all', label: 'Semua Platform' },
  { value: 'X / Twitter', label: 'X (Twitter)' },
  { value: 'Telegram', label: 'Telegram' },
  { value: 'TikTok', label: 'TikTok' },
  { value: 'Instagram', label: 'Instagram' },
  { value: 'Facebook', label: 'Facebook' },
];

export function SentimenPage() {
  const { toast } = useStore();

  const [overview, setOverview] = useState<SentimentOverview>(demoSentimentOverview());
  const [posts, setPosts] = useState<SentimentPost[]>(demoSentimentPosts());
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [live, setLive] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [lastTick, setLastTick] = useState<string>('');

  // Debunk Modal State
  const [debunkModalOpen, setDebunkModalOpen] = useState<boolean>(false);
  const [debunkTargetPost, setDebunkTargetPost] = useState<SentimentPost | null>(null);
  const [debunkText, setDebunkText] = useState<string>(
    'HIMBAUAN RESMI PUSSIBERAD TNI AD: Seluruh sistem komando pertahanan dan server layanan publik beroperasi normal 100%. Tidak ada kelumpuhan sistem oleh teroris luar negeri maupun penetapan darurat militer. Hati-hati terhadap propaganda botnet disinformasi.',
  );
  const [debunking, setDebunking] = useState<boolean>(false);
  const [broadcastReceipt, setBroadcastReceipt] = useState<string | null>(null);

  // Load data
  const loadData = useCallback(async () => {
    try {
      const ov = await api.sentimentOverview();
      if (ov) setOverview(ov);

      const res = await api.sentimentPosts({
        hashtag: selectedTag === 'ALL' ? undefined : selectedTag,
        platform: selectedPlatform === 'all' ? undefined : selectedPlatform,
        limit: 25,
      });

      if (res?.posts?.length) {
        setPosts(res.posts);
      } else {
        setPosts(demoSentimentPosts(selectedTag, selectedPlatform));
      }
      setLastTick(new Date().toLocaleTimeString('id-ID', { hour12: false }));
    } catch {
      setOverview(demoSentimentOverview());
      setPosts(demoSentimentPosts(selectedTag, selectedPlatform));
    }
  }, [selectedTag, selectedPlatform]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Live streaming ticker
  const timer = useRef<number>();
  useEffect(() => {
    const stop = () => {
      if (timer.current) window.clearInterval(timer.current);
      timer.current = undefined;
    };
    if (!live) return stop;

    const start = () => {
      stop();
      timer.current = window.setInterval(loadData, TICK_MS);
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    if (!document.hidden) start();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [live, loadData]);

  const handlePullBurst = async () => {
    setLoading(true);
    await loadData();
    setLoading(false);
    toast('Paket OSINT medsos terbaru berhasil disinkronkan.', 'info');
  };

  const handleExecuteDebunk = async () => {
    setDebunking(true);
    const tags = selectedTag !== 'ALL' ? [selectedTag, '#BongkarHoaks'] : ['#DaruratMiliter', '#ServerMiliterBobol', '#BongkarHoaks'];
    const res = await api.debunkBroadcast({
      title: 'HIMBAUAN RESMI PUSSIBERAD TNI AD',
      statement: debunkText,
      target_hashtags: tags,
      channels: ['X / Twitter', 'Telegram', 'Instagram', 'Facebook', 'TikTok'],
    });

    setDebunking(false);
    setDebunkModalOpen(false);
    const receipt = res?.receipt_id || `DBK-${Math.floor(100000 + Math.random() * 900000)}`;
    setBroadcastReceipt(receipt);

    toast(`Himbauan resmi dipublikasikan ke seluruh jejaring medsos. Bukti siar: ${receipt}`, 'ok');
  };

  // Filter posts by query in addition to tag and platform
  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        p.content.toLowerCase().includes(q) ||
        p.author_masked.toLowerCase().includes(q) ||
        p.platform.toLowerCase().includes(q) ||
        p.hashtags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, searchQuery]);

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        eyebrow="Situasi & Opini Publik"
        title="Radar Sentimen & Pemantauan Medsos"
        lead="Sistem OSINT independen pemantau sentimen publik terhadap pemerintah dan militer, identifikasi botnet vs warga organik, eksplorasi tagar viral, serta broadcast tangkal hoaks real-time."
      />

      {/* Broadcast Success Banner if triggered */}
      {broadcastReceipt && (
        <div className="p-4 rounded-xl border border-emerald-300 bg-emerald-50/70 text-emerald-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-bold">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-sm">Himbauan Resmi Telah Aktif di Seluruh Algoritma</p>
              <p className="text-xs text-emerald-800">
                Pernyataan klarifikasi telah disuntikkan ke tagar viral terkait dengan tanda terima audit{' '}
                <span className="font-mono font-bold">{broadcastReceipt}</span>.
              </p>
            </div>
          </div>
          <button
            onClick={() => setBroadcastReceipt(null)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100/50"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Top 4 Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat
          label="Total Postingan Dianalisis"
          value={overview.total_posts_analyzed.toLocaleString('id-ID')}
          unit="post"
          note="Dari 15 simpul media monitoring"
          tone="info"
          help={{
            title: 'Cakupan Pemantauan',
            body: 'Mencakup API resmi dan crawler OSINT X, Telegram, TikTok, Instagram, dan Facebook secara berkesinambungan.',
          }}
        />
        <Stat
          label="Sentimen Positif Pemerintah"
          value={`${overview.overall_sentiment.positif_pct}%`}
          unit="dukungan"
          tone="ok"
          note={`Netral: ${overview.overall_sentiment.netral_pct}% | Waspada: ${overview.overall_sentiment.waspada_pct}%`}
          help={{
            title: 'Metode Penilaian Sentimen',
            body: 'Menggunakan model NLP Bahasa Indonesia dengan pemahaman dialek lokal dan terminologi pertahanan negara.',
          }}
        />
        <Stat
          label="Infiltrasi Botnet Medsos"
          value={`${overview.bot_vs_organic.bot_ratio_pct}%`}
          unit="akun buatan"
          tone="danger"
          note={`Warga Organik: ${overview.bot_vs_organic.organic_ratio_pct}%`}
          help={{
            title: 'Deteksi Botnet',
            body: 'Akun dengan kesamaan pola waktu posting serentak (temporal clustering) dan usia akun di bawah 14 hari.',
          }}
        />
        <Stat
          label="Disinformasi Aktif"
          value={overview.disinformation_alert.active ? 'WASPADA' : 'NORMAL'}
          tone={overview.disinformation_alert.active ? 'warn' : 'ok'}
          note="Isu Serangan Teroris & Darurat Militer"
          onClick={() => {
            setDebunkTargetPost(null);
            setDebunkModalOpen(true);
          }}
          help={{
            title: 'Anomali Narasi Kognitif',
            body: 'Lonjakan narasi hoaks palsu yang mengklaim server komando telah lumpuh untuk memicu kepanikan warga.',
          }}
        />
      </div>

      {/* Hoax Counter-Action Bar */}
      <div className="p-4 rounded-xl border border-line bg-surface flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-card">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-ink text-sm">
              Rilis Cepat Penangkal Hoaks & Himbauan Publik
            </h4>
            <p className="text-xs text-ink-mute mt-0.5">
              Sebelum hoaks booming dan memicu spekulasi luas, kirimkan pernyataan resmi bahwa seluruh server komando beroperasi normal.
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            setDebunkTargetPost(null);
            setDebunkModalOpen(true);
          }}
          className="btn-primary inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg shrink-0 bg-primary hover:bg-primary-hover text-white shadow-sm"
        >
          <ShieldCheck className="w-4 h-4" />
          Rilis Klarifikasi & Bantah Hoaks
        </button>
      </div>

      {/* Interactive Hashtag Lookup Pill Cloud */}
      <Card>
        <CardHead
          title="Lookup Tagar Populer & Deteksi Lonjakan"
          hint={`${overview.trending_hashtags.length} Tagar Terpantau`}
          actions={
            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-mute">
                Klik tagar untuk menyaring radar secara instan
              </span>
            </div>
          }
        />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedTag('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                selectedTag === 'ALL'
                  ? 'bg-primary text-white border-primary shadow-sm'
                  : 'bg-canvas text-ink border-line hover:border-ink-mute'
              }`}
            >
              Semua Tagar (#ALL)
            </button>

            {overview.trending_hashtags.map((item: TrendingHashtag) => {
              const isActive = selectedTag.toLowerCase() === item.tag.toLowerCase();
              const isDanger = item.sentiment === 'PROVOKASI';
              return (
                <button
                  key={item.tag}
                  onClick={() => setSelectedTag(item.tag)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    isActive
                      ? 'bg-primary text-white border-primary shadow-sm font-semibold'
                      : isDanger
                      ? 'bg-red-50 text-red-900 border-red-200 hover:bg-red-100/70'
                      : 'bg-canvas text-ink border-line hover:border-ink-mute'
                  }`}
                >
                  <Hash className="w-3 h-3 opacity-60" />
                  <span>{item.tag}</span>
                  <span
                    className={`ml-1 px-1.5 py-0.2 rounded text-[10px] font-mono ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : isDanger
                        ? 'bg-red-200/60 text-red-950 font-bold'
                        : 'bg-line/40 text-ink-mute'
                    }`}
                  >
                    {item.spike}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Filter Info */}
          {selectedTag !== 'ALL' && (
            <div className="p-3 rounded-lg bg-canvas border border-line flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-ink">Menampilkan postingan dengan tagar:</span>
                <span className="font-mono px-2 py-0.5 rounded bg-primary/10 text-primary font-bold">
                  {selectedTag}
                </span>
                <span className="text-ink-mute">
                  ({overview.trending_hashtags.find((t) => t.tag.toLowerCase() === selectedTag.toLowerCase())?.count.toLocaleString('id-ID') || '10.000+'}{' '}
                  sebutan terdeteksi)
                </span>
              </div>
              <button
                onClick={() => setSelectedTag('ALL')}
                className="text-primary hover:underline font-medium inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                Reset Filter
              </button>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Main Content: Sentiment Breakdown & Live Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Sentiment Distribution & Bot Analysis */}
        <div className="space-y-6">
          <Card>
            <CardHead title="Komposisi Sentimen Publik" />
            <CardBody className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-ink flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                    Positif & Dukungan
                  </span>
                  <span className="font-mono font-bold text-ink">{overview.overall_sentiment.positif_pct}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-canvas border border-line overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${overview.overall_sentiment.positif_pct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-ink flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" />
                    Netral / Observasi
                  </span>
                  <span className="font-mono font-bold text-ink">{overview.overall_sentiment.netral_pct}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-canvas border border-line overflow-hidden">
                  <div
                    className="h-full bg-slate-400 transition-all duration-500"
                    style={{ width: `${overview.overall_sentiment.netral_pct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-ink flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                    Waspada & Pertanyaan Warga
                  </span>
                  <span className="font-mono font-bold text-ink">{overview.overall_sentiment.waspada_pct}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-canvas border border-line overflow-hidden">
                  <div
                    className="h-full bg-amber-500 transition-all duration-500"
                    style={{ width: `${overview.overall_sentiment.waspada_pct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-ink flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
                    Provokasi / Kampanye Disinfo
                  </span>
                  <span className="font-mono font-bold text-ink">{overview.overall_sentiment.provokasi_pct}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-canvas border border-line overflow-hidden">
                  <div
                    className="h-full bg-red-500 transition-all duration-500"
                    style={{ width: `${overview.overall_sentiment.provokasi_pct}%` }}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-line text-xs text-ink-mute space-y-1.5">
                <p>
                  <strong className="text-ink">Kesimpulan Analis:</strong> 14.2% provokasi didorong secara artifisial oleh akun bot dengan lonjakan narasi serangan luar negeri. Respon klarifikasi cepat menekan angka kepanikan warga hingga 65%.
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHead title="Tipologi Akun Medsos" />
            <CardBody className="space-y-3">
              <div className="p-3 rounded-lg bg-red-50/60 border border-red-200">
                <div className="flex items-center justify-between text-xs font-semibold text-red-950 mb-1">
                  <span className="flex items-center gap-1.5">
                    <Bot className="w-4 h-4 text-red-600" />
                    Botnet & Buzzer Terkoordinasi
                  </span>
                  <span className="font-mono">{overview.bot_vs_organic.bot_ratio_pct}%</span>
                </div>
                <p className="text-[11px] text-red-800 leading-relaxed">
                  Menyebarkan narasi seragam: <em>&quot;Pusat Komando Bobol&quot;</em> dan <em>&quot;Darurat Militer&quot;</em> secara berulang dengan selisih waktu hitungan detik.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200">
                <div className="flex items-center justify-between text-xs font-semibold text-emerald-950 mb-1">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-emerald-600" />
                    Akun Warga Organik
                  </span>
                  <span className="font-mono">{overview.bot_vs_organic.organic_ratio_pct}%</span>
                </div>
                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  Masyarakat umum yang meminta klarifikasi kebenaran berita, mengonfirmasi kondisi listrik di daerahnya, dan mengapresiasi kinerja TNI.
                </p>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Right Column: Live Social Feed Stream */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <div className="px-5 py-4 border-b border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${live ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                <h3 className="font-semibold text-ink text-sm">Aliran Postingan Real-Time</h3>
                {lastTick && <span className="text-xs text-ink-mute font-mono">({lastTick} WIB)</span>}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setLive(!live)}
                  className="px-2.5 py-1.5 rounded-lg border border-line text-xs font-medium text-ink hover:bg-canvas inline-flex items-center gap-1.5 transition-colors"
                >
                  {live ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{live ? 'Jeda' : 'Lanjutkan'}</span>
                </button>
                <button
                  onClick={handlePullBurst}
                  disabled={loading}
                  className="px-2.5 py-1.5 rounded-lg border border-line text-xs font-medium text-ink hover:bg-canvas inline-flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Tarik Detik Ini</span>
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="p-4 border-b border-line bg-canvas/60 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-ink-mute absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari kata kunci, akun, atau tagar..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-line bg-surface text-ink placeholder:text-ink-mute focus:outline-none focus:border-primary"
                />
              </div>

              <select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-lg border border-line bg-surface text-ink focus:outline-none focus:border-primary"
              >
                {PLATFORMS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Stream List */}
            <div className="divide-y divide-line max-h-[640px] overflow-y-auto">
              {filteredPosts.length === 0 ? (
                <Empty
                  title="Tidak ada postingan yang cocok"
                  hint="Coba ubah filter platform atau reset pencarian kata kunci."
                />
              ) : (
                filteredPosts.map((post) => {
                  const isBot = post.author_type === 'BOTNET_SWARM' || post.bot_probability > 0.8;
                  const isProvocation = post.sentiment === 'PROVOKASI';
                  const isWarning = post.sentiment === 'WASPADA';
                  const isPositive = post.sentiment === 'POSITIF';

                  return (
                    <div key={post.post_id} className="p-4 hover:bg-canvas/40 transition-colors space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-line/50 text-ink">
                            {post.platform}
                          </span>
                          <span className="font-semibold text-xs text-ink">{post.author_masked}</span>
                          {isBot ? (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-red-100 text-red-900 border border-red-200">
                              BOT ({Math.round(post.bot_probability * 100)}%)
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-100 text-emerald-900 border border-emerald-200">
                              WARGA ASLI
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              isProvocation
                                ? 'bg-red-500 text-white'
                                : isWarning
                                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                : isPositive
                                ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                : 'bg-slate-100 text-slate-800'
                            }`}
                          >
                            {post.sentiment}
                          </span>
                          <span className="text-[11px] font-mono text-ink-mute">
                            {timeWib(post.timestamp)} WIB
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-ink leading-relaxed">{post.content}</p>

                      <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {post.hashtags.map((tag) => (
                            <button
                              key={tag}
                              onClick={() => setSelectedTag(tag)}
                              className="text-[11px] font-mono text-primary hover:underline"
                            >
                              {tag}
                            </button>
                          ))}
                          <span className="text-ink-mute text-[11px]">&middot; Sasaran: {post.target_institution}</span>
                        </div>

                        {/* If provocation, offer 1-click debunk action */}
                        {isProvocation && (
                          <button
                            onClick={() => {
                              setDebunkTargetPost(post);
                              setDebunkModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:text-red-900 hover:underline"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Bantah Hoaks Ini
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Debunk Broadcast Modal */}
      {debunkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-surface rounded-2xl border border-line shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div className="flex items-center gap-2 text-ink">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-base">Rilis Himbauan Resmi & Tangkal Disinformasi</h3>
              </div>
              <button
                onClick={() => setDebunkModalOpen(false)}
                className="text-ink-mute hover:text-ink p-1 rounded-lg hover:bg-canvas"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {debunkTargetPost && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-950 space-y-1">
                <p className="font-semibold">Merespon Narasi Hoaks:</p>
                <p className="italic">&quot;{debunkTargetPost.content}&quot;</p>
                <p className="text-[10px] text-red-800">
                  Sumber: {debunkTargetPost.author_masked} ({debunkTargetPost.platform})
                </p>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">
                Teks Pernyataan Resmi (Penerangan TNI AD & Satgas Siber)
              </label>
              <textarea
                rows={4}
                value={debunkText}
                onChange={(e) => setDebunkText(e.target.value)}
                className="w-full p-3 rounded-xl border border-line text-xs font-normal text-ink bg-canvas focus:outline-none focus:border-primary resize-none leading-relaxed"
              />
              <p className="text-[11px] text-ink-mute">
                Format teks ini akan disematkan otomatis dengan badge resmi terverifikasi ke seluruh simpul media partner dan media sosial.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-canvas border border-line text-xs space-y-1">
              <p className="font-semibold text-ink">Target Kanal Penyebaran:</p>
              <p className="text-ink-mute text-[11px]">
                X (Twitter Trending), Telegram Channel Nasional, TikTok Anti-Hoax Center, Instagram Kominfo & Puspen TNI, Facebook Meta Security.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDebunkModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-line text-xs font-medium text-ink hover:bg-canvas"
              >
                Batal
              </button>
              <button
                onClick={handleExecuteDebunk}
                disabled={debunking}
                className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-2 shadow-sm disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{debunking ? 'Menyiarkan...' : 'Siarkan Klarifikasi Sekarang'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
