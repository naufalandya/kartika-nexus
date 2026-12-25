import React, { useMemo, useState } from 'react';
import {
  Check, Copy, FileCheck2, History, Lock, Megaphone, MessageCircle, Quote,
  Send, ShieldCheck, Sparkles, Unlock, Webhook, Zap,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardBody, CardHead } from '../components/ui/Card';
import { Disclosure, Empty, Segmented, Spinner } from '../components/ui/Bits';
import { Modal } from '../components/ui/Modal';
import { useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { KODAM_NODES, NATIONAL } from '../lib/data';
import { DEFAULT_SCRIPTS, dispatch, type ActionType } from '../lib/dispatch';
import { api } from '../lib/api';
import type { CounterContent } from '../lib/types';

type Tab = 'perintah' | 'isolasi' | 'otomatis' | 'penerangan';

export function KomandoPage() {
  const { sources, selectedSector, decision, addDispatch, toast } = useStore();

  const initialWilayah = selectedSector === NATIONAL ? 'Kodam IV/Diponegoro' : selectedSector;
  const [wilayah, setWilayah] = useState(initialWilayah);
  const [tab, setTab] = useState<Tab>('perintah');
  const [running, setRunning] = useState<string | null>(null);

  const [recipient, setRecipient] = useState('@piket_siber_kodam_bot');
  const [message, setMessage] = useState(
    `Deteksi serangan hibrida di ${initialWilayah}: sabotase saklar trafo (port 502) dan kampanye akun bot. Mohon aktifkan isolasi router dan siapkan klarifikasi Pendam.`,
  );
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('https://soc-webhook.tniad.mil.id/api/v1/incident-intake');

  // --- Penerangan: jalur WhatsApp + bahan kontra-narasi ---------------------
  const [waRecipient, setWaRecipient] = useState('Grup WA Penerangan & Babinsa');
  const [waMessage, setWaMessage] = useState(DEFAULT_SCRIPTS.whatsapp);
  const [waToken, setWaToken] = useState('');
  const [waPhoneId, setWaPhoneId] = useState('');
  const [waTo, setWaTo] = useState('');
  const [counter, setCounter] = useState<CounterContent | null>(null);
  const [counterBusy, setCounterBusy] = useState(false);
  const [approved, setApproved] = useState(false);

  const [localStatus, setLocalStatus] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ id: string; name: string } | null>(null);

  const rules = decision?.mitigation_rules ?? {};

  const wilayahSources = useMemo(() => {
    const inWilayah = sources.filter((s) => s.wilayah_kodam === wilayah);
    return inWilayah.length ? inWilayah : sources.slice(0, 3);
  }, [sources, wilayah]);

  const run = async (action: ActionType, extra: { sourceId?: string; recipient?: string; message?: string } = {}) => {
    const key = action + (extra.sourceId ?? '');
    setRunning(key);

    if (action === 'ISOLATE_SOURCE' && extra.sourceId)
      setLocalStatus((p) => ({ ...p, [extra.sourceId!]: 'TERISOLASI' }));
    if (action === 'RESTORE_SOURCE' && extra.sourceId)
      setLocalStatus((p) => ({ ...p, [extra.sourceId!]: 'AKTIF' }));

    const { record, live } = await dispatch({
      action,
      wilayah,
      sourceId: extra.sourceId,
      recipient: extra.recipient ?? recipient,
      message: extra.message ?? message,
      telegramBotToken: botToken,
      telegramChatId: chatId,
      webhookUrl,
      whatsappToken: waToken,
      whatsappPhoneId: waPhoneId,
      whatsappTo: waTo,
    });

    addDispatch(record);
    toast(
      live ? `${record.action_label} — resi ${record.receipt_id}` : `${record.action_label} dicatat lokal (backend offline).`,
      live ? 'ok' : 'info',
    );
    setRunning(null);
  };

  /**
   * Menyusun bahan kontra-narasi. Hasilnya selalu draf — tombol siar baru
   * terbuka setelah perwira penerangan menandai persetujuan.
   */
  const buildCounter = async () => {
    setCounterBusy(true);
    setApproved(false);
    const tags = decision?.hoax_hashtags?.length
      ? decision.hoax_hashtags
      : ['#DaruratMiliter', '#ServerMiliterBobol'];
    const res = await api.counterContent({
      wilayah,
      target_hashtags: tags,
      incident_summary:
        decision?.incident_title
          ? `${decision.incident_title}. Gangguan telah ditangani dan tidak ada data personel yang keluar.`
          : 'Gangguan pada gerbang jaringan satuan telah ditangani. Tidak ada data personel yang keluar.',
    });
    if (res) {
      setCounter(res);
      const poin = res.content.kartu_siar.poin.map((x) => `• ${x}`).join('\n');
      setWaMessage(
        `[KLARIFIKASI RESMI — ${wilayah}]\n${res.content.kartu_siar.judul}\n\n` +
          `${poin}\n\n${res.content.imbauan}`,
      );
      toast(`Bahan kontra-narasi tersusun — draf ${res.receipt_id}.`);
    } else {
      toast('Penyusunan bahan butuh backend aktif.', 'info');
    }
    setCounterBusy(false);
  };

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    window.setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        eyebrow="Tindakan"
        title="Meja Komando"
        lead="Empat jenis tindakan, dipisah per tab. Setiap eksekusi tercatat di Riwayat Tindakan."
        actions={
          <button type="button" onClick={() => navigate('riwayat')} className="btn btn-sm btn-quiet">
            <History className="w-4 h-4" strokeWidth={1.75} />
            Riwayat
          </button>
        }
      />

      <Card>
        <CardBody className="flex flex-wrap items-end gap-4">
          <label className="min-w-[16rem]">
            <span className="field-label">Wilayah sasaran tindakan</span>
            <select value={wilayah} onChange={(e) => setWilayah(e.target.value)} className="field">
              {KODAM_NODES.map((k) => (
                <option key={k.name} value={k.name}>
                  {k.name} &middot; {k.city}
                </option>
              ))}
            </select>
          </label>
          <p className="text-base text-ink-mute pb-2.5">
            {wilayahSources.length} alat terhubung di wilayah ini.
          </p>
        </CardBody>
      </Card>

      <Card className="overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-line">
          <Segmented<Tab>
            label="Jenis tindakan"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'perintah', label: 'Kirim perintah' },
              { value: 'isolasi', label: 'Isolasi alat', count: wilayahSources.length },
              { value: 'otomatis', label: 'Aksi otomatis' },
              { value: 'penerangan', label: 'Penerangan & klarifikasi' },
            ]}
          />
        </div>

        {/* ---- Tab 1: send an order ------------------------------------- */}
        {tab === 'perintah' && (
          <CardBody className="space-y-4 max-w-2xl">
            <div>
              <label htmlFor="k-recipient" className="field-label">
                Penerima di {wilayah}
              </label>
              <input id="k-recipient" value={recipient} onChange={(e) => setRecipient(e.target.value)} className="field" />
            </div>

            <div>
              <label htmlFor="k-message" className="field-label">
                Isi perintah
              </label>
              <textarea
                id="k-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="field"
              />
              <p className="text-xs text-ink-mute mt-1.5">{message.length} karakter</p>
            </div>

            <Disclosure summary="Gunakan bot Telegram sendiri (opsional)">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label htmlFor="k-token" className="field-label">Bot token</label>
                  <input
                    id="k-token"
                    value={botToken}
                    onChange={(e) => setBotToken(e.target.value)}
                    placeholder="7123456:AAH…"
                    className="field font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="k-chat" className="field-label">Chat ID</label>
                  <input
                    id="k-chat"
                    value={chatId}
                    onChange={(e) => setChatId(e.target.value)}
                    placeholder="-10019283746"
                    className="field font-mono"
                  />
                </div>
                <p className="sm:col-span-2 text-xs text-ink-mute">
                  Jika dikosongkan, pengiriman memakai gateway Pussiberad.
                </p>
              </div>
            </Disclosure>

            <button
              type="button"
              onClick={() => run('TELEGRAM_ALERT')}
              disabled={running !== null}
              className="btn btn-primary"
            >
              {running === 'TELEGRAM_ALERT' ? <Spinner /> : <Send className="w-4 h-4" strokeWidth={1.75} />}
              Kirim ke {wilayah}
            </button>
          </CardBody>
        )}

        {/* ---- Tab 2: isolate a device ---------------------------------- */}
        {tab === 'isolasi' && (
          <>
            <p className="px-5 sm:px-6 pt-5 text-base text-ink-soft max-w-2xl">
              Isolasi memutus jalur luar pada alat, sehingga penyerang berhenti bergerak lebih dalam. Status
              langsung berubah di registri sumber data.
            </p>
            {wilayahSources.length === 0 ? (
              <Empty title="Tidak ada alat di wilayah ini" />
            ) : (
              <ul className="divide-y divide-line mt-4">
                {wilayahSources.map((s) => {
                  const status = localStatus[s.source_id] ?? s.status;
                  const isolated = status === 'TERISOLASI';
                  const key = (isolated ? 'RESTORE_SOURCE' : 'ISOLATE_SOURCE') + s.source_id;

                  return (
                    <li
                      key={s.source_id}
                      className="px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`chip ${isolated ? 'chip-danger' : 'chip-ok'}`}>
                            <span className={`dot ${isolated ? 'bg-danger-600' : 'bg-brand-600'}`} />
                            {isolated ? 'Terisolasi' : 'Aktif'}
                          </span>
                          <span className="text-base font-medium truncate">{s.name}</span>
                        </div>
                        <p className="text-xs text-ink-mute font-mono mt-1">{s.ip_endpoint}</p>
                      </div>

                      {isolated ? (
                        <button
                          type="button"
                          disabled={running === key}
                          onClick={() =>
                            run('RESTORE_SOURCE', {
                              sourceId: s.source_id,
                              recipient: `${s.name} (${s.ip_endpoint})`,
                              message: `Memulihkan koneksi operasional ${s.name} di ${s.wilayah_kodam}.`,
                            })
                          }
                          className="btn btn-sm btn-primary"
                        >
                          {running === key ? <Spinner /> : <Unlock className="w-4 h-4" strokeWidth={1.75} />}
                          Pulihkan
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={running === key}
                          onClick={() => setConfirm({ id: s.source_id, name: s.name })}
                          className="btn btn-sm btn-danger"
                        >
                          {running === key ? <Spinner /> : <Lock className="w-4 h-4" strokeWidth={1.75} />}
                          Isolasi
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}

        {/* ---- Tab 3: automated actions --------------------------------- */}
        {tab === 'otomatis' && (
          <CardBody className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-line p-4 flex flex-col">
                <span className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-brand-700" strokeWidth={1.75} />
                  <span className="text-base font-semibold">Blokir IP & kunci PLC</span>
                </span>
                <p className="text-base text-ink-mute flex-1">
                  Kirim aturan blokir dua IP penyerang dan kunci saklar port 502 ke agen di {wilayah}.
                </p>
                <button
                  type="button"
                  onClick={() => run('REMOTE_FIREWALL_PUSH')}
                  disabled={running !== null}
                  className="btn btn-sm btn-primary mt-4"
                >
                  {running === 'REMOTE_FIREWALL_PUSH' ? <Spinner /> : null}
                  Push ke router
                </button>
              </div>

              <div className="rounded-xl border border-line p-4 flex flex-col">
                <span className="flex items-center gap-2 mb-2">
                  <Megaphone className="w-4 h-4 text-warn-600" strokeWidth={1.75} />
                  <span className="text-base font-semibold">Takedown & klarifikasi</span>
                </span>
                <p className="text-base text-ink-mute flex-1">
                  Serahkan daftar akun bot beserta bukti hash, lalu minta Pendam merilis klarifikasi resmi.
                </p>
                <button
                  type="button"
                  onClick={() => run('TAKEDOWN_BOTNET')}
                  disabled={running !== null}
                  className="btn btn-sm btn-neutral mt-4"
                >
                  {running === 'TAKEDOWN_BOTNET' ? <Spinner /> : null}
                  Eksekusi takedown
                </button>
              </div>

              <div className="rounded-xl border border-line p-4 flex flex-col">
                <span className="flex items-center gap-2 mb-2">
                  <Webhook className="w-4 h-4 text-info-600" strokeWidth={1.75} />
                  <span className="text-base font-semibold">Teruskan ke SIEM</span>
                </span>
                <label htmlFor="k-hook" className="field-label mt-1">Alamat webhook</label>
                <input
                  id="k-hook"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="field font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => run('WEBHOOK_DISPATCH')}
                  disabled={running !== null}
                  className="btn btn-sm btn-quiet mt-4"
                >
                  {running === 'WEBHOOK_DISPATCH' ? <Spinner /> : null}
                  Kirim payload
                </button>
              </div>
            </div>

            <Disclosure summary="Lampiran skrip teknis (iptables, Suricata, draf rilis)">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3">
                {[
                  { key: 'iptables', title: 'Aturan firewall', body: rules.iptables_script || DEFAULT_SCRIPTS.iptables, mono: true },
                  { key: 'suricata', title: 'Aturan IDS', body: rules.suricata_rule || DEFAULT_SCRIPTS.suricata, mono: true },
                  { key: 'factsheet', title: 'Draf rilis Pendam', body: rules.dispenad_factsheet || DEFAULT_SCRIPTS.factsheet, mono: false },
                ].map((s) => (
                  <div key={s.key} className="rounded-xl border border-line overflow-hidden">
                    <div className="flex items-center justify-between gap-2 px-3 py-2 bg-canvas border-b border-line">
                      <span className="text-xs font-semibold text-ink-soft">{s.title}</span>
                      <button
                        type="button"
                        onClick={() => copy(s.body, s.key)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:text-brand-800"
                      >
                        {copied === s.key ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied === s.key ? 'Tersalin' : 'Salin'}
                      </button>
                    </div>
                    <pre
                      className={`px-3 py-3 text-xs leading-relaxed whitespace-pre-wrap text-ink-soft ${
                        s.mono ? 'font-mono' : 'font-sans'
                      }`}
                    >
                      {s.body}
                    </pre>
                  </div>
                ))}
              </div>
            </Disclosure>
          </CardBody>
        )}

        {/* ---- Tab 4: penerangan & klarifikasi --------------------------- */}
        {tab === 'penerangan' && (
          <CardBody className="space-y-6">
            <p className="text-base text-ink-soft max-w-2xl">
              Menemukan dalangnya tidak cukup. Satuan perlu diberi tahu, dan penjelasan
              resmi harus sampai ke masyarakat sebelum hoaks terlanjur dipercaya.
            </p>

            {/* --- Bahan kontra-narasi --- */}
            <section className="rounded-xl border border-line overflow-hidden">
              <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-canvas border-b border-line">
                <span className="flex items-center gap-2 text-base font-semibold text-ink">
                  <FileCheck2 className="w-4 h-4 text-brand-700" strokeWidth={1.75} />
                  Bahan konten penangkal hoaks
                </span>
                <button
                  type="button"
                  onClick={buildCounter}
                  disabled={counterBusy}
                  className="btn btn-sm btn-primary"
                >
                  {counterBusy ? <Spinner /> : <Sparkles className="w-4 h-4" strokeWidth={1.75} />}
                  {counter ? 'Susun ulang' : 'Susun bahan'}
                </button>
              </header>

              {!counter ? (
                <div className="px-4 py-6">
                  <Empty
                    title="Belum ada bahan tersusun"
                    hint="Tekan “Susun bahan” untuk menyiapkan kartu siar, poin bicara perwira, dan imbauan ketenangan dari isu yang sedang melonjak."
                  />
                </div>
              ) : (
                <div className="divide-y divide-line">
                  <div className="px-4 py-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="chip-warn">{counter.status.replace(/_/g, ' ')}</span>
                    <span className="font-mono text-ink-mute">{counter.receipt_id}</span>
                    <span className="text-ink-mute">
                      Disusun: {counter.generated_by === 'DISUSUN_AI_PENERANGAN' ? 'AI penerangan' : 'templat baku'}
                    </span>
                  </div>

                  {/* kartu siar */}
                  <div className="px-4 py-4">
                    <span className="chip mb-2 inline-flex items-center gap-1.5">
                      <Megaphone className="w-3.5 h-3.5" strokeWidth={1.75} />
                      Kartu siar media sosial
                    </span>
                    <h4 className="text-base font-semibold text-ink mb-1.5">
                      {counter.content.kartu_siar.judul}
                    </h4>
                    <ul className="space-y-1">
                      {counter.content.kartu_siar.poin.map((p, i) => (
                        <li key={i} className="flex gap-2 text-base text-ink-soft">
                          <span className="text-brand-700">•</span>
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* poin bicara */}
                  <div className="px-4 py-4">
                    <span className="chip mb-2 inline-flex items-center gap-1.5">
                      <Quote className="w-3.5 h-3.5" strokeWidth={1.75} />
                      Poin bicara perwira
                    </span>
                    <ol className="space-y-1">
                      {counter.content.poin_bicara.map((p, i) => (
                        <li key={i} className="flex gap-2 text-base text-ink-soft">
                          <span className="font-mono text-xs text-ink-mute mt-0.5">{i + 1}.</span>
                          {p}
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* imbauan */}
                  <div className="px-4 py-4">
                    <span className="chip mb-2 inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                      Imbauan ketenangan
                    </span>
                    <p className="text-base text-ink-soft">{counter.content.imbauan}</p>
                  </div>

                  {/* persetujuan — gerbang sebelum apa pun disiarkan */}
                  <div className="px-4 py-4 bg-warn-50">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={approved}
                        onChange={(e) => setApproved(e.target.checked)}
                        className="mt-1 w-4 h-4 accent-brand-700"
                      />
                      <span className="text-base text-warn-700">
                        Naskah ini telah disetujui <strong>{counter.approver_role}</strong>.
                        Sistem menyiapkan, manusia memutuskan — siaran tidak dapat dikirim
                        sebelum kotak ini dicentang.
                      </span>
                    </label>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() =>
                          copy(
                            `${counter.content.kartu_siar.judul}\n\n` +
                              counter.content.kartu_siar.poin.map((x) => `• ${x}`).join('\n') +
                              `\n\n${counter.content.imbauan}`,
                            'counter',
                          )
                        }
                        className="btn btn-sm btn-quiet"
                      >
                        {copied === 'counter' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copied === 'counter' ? 'Tersalin' : 'Salin naskah'}
                      </button>
                      <button
                        type="button"
                        disabled={!approved || running !== null}
                        onClick={() => run('TAKEDOWN_BOTNET', { message: counter.content.imbauan })}
                        className="btn btn-sm btn-primary"
                      >
                        {running === 'TAKEDOWN_BOTNET' ? <Spinner /> : <Megaphone className="w-4 h-4" strokeWidth={1.75} />}
                        Siarkan klarifikasi
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* --- Jalur WhatsApp --- */}
            <section className="rounded-xl border border-line overflow-hidden">
              <header className="flex items-center gap-2 px-4 py-3 bg-canvas border-b border-line">
                <MessageCircle className="w-4 h-4 text-brand-700" strokeWidth={1.75} />
                <span className="text-base font-semibold text-ink">
                  Teruskan ke WhatsApp Dispenad &amp; Babinsa
                </span>
              </header>

              <div className="px-4 py-4 space-y-4 max-w-2xl">
                <div>
                  <label htmlFor="k-wa-recipient" className="field-label">Grup penerima</label>
                  <input
                    id="k-wa-recipient"
                    value={waRecipient}
                    onChange={(e) => setWaRecipient(e.target.value)}
                    className="field"
                  />
                </div>

                <div>
                  <label htmlFor="k-wa-msg" className="field-label">Isi pesan</label>
                  <textarea
                    id="k-wa-msg"
                    rows={5}
                    value={waMessage}
                    onChange={(e) => setWaMessage(e.target.value)}
                    className="field"
                  />
                  <p className="text-xs text-ink-mute mt-1.5">{waMessage.length} karakter</p>
                </div>

                <Disclosure summary="Gunakan WhatsApp Cloud API sendiri (opsional)">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <div>
                      <label htmlFor="k-wa-token" className="field-label">Access token</label>
                      <input
                        id="k-wa-token"
                        value={waToken}
                        onChange={(e) => setWaToken(e.target.value)}
                        placeholder="EAAG…"
                        className="field font-mono"
                      />
                    </div>
                    <div>
                      <label htmlFor="k-wa-phone" className="field-label">Phone number ID</label>
                      <input
                        id="k-wa-phone"
                        value={waPhoneId}
                        onChange={(e) => setWaPhoneId(e.target.value)}
                        placeholder="1029384756"
                        className="field font-mono"
                      />
                    </div>
                    <div>
                      <label htmlFor="k-wa-to" className="field-label">Nomor tujuan</label>
                      <input
                        id="k-wa-to"
                        value={waTo}
                        onChange={(e) => setWaTo(e.target.value)}
                        placeholder="628123456789"
                        className="field font-mono"
                      />
                    </div>
                    <p className="sm:col-span-3 text-xs text-ink-mute">
                      Jika dikosongkan, pengiriman memakai gateway penerangan Pussiberad.
                    </p>
                  </div>
                </Disclosure>

                <button
                  type="button"
                  onClick={() => run('WHATSAPP_ALERT', { recipient: waRecipient, message: waMessage })}
                  disabled={running !== null}
                  className="btn btn-primary"
                >
                  {running === 'WHATSAPP_ALERT' ? <Spinner /> : <MessageCircle className="w-4 h-4" strokeWidth={1.75} />}
                  Kirim ke {waRecipient}
                </button>
              </div>
            </section>
          </CardBody>
        )}
      </Card>

      {/* Isolation cuts a live link — always confirm first. */}
      <Modal open={confirm !== null} onClose={() => setConfirm(null)} title="Isolasi alat ini?" width="max-w-md">
        <div className="px-5 sm:px-6 py-5">
          <p className="text-base text-ink-soft">
            <span className="font-medium text-ink">{confirm?.name}</span> akan diputus dari jaringan luar. Aliran
            telemetri dari alat ini berhenti sampai dipulihkan.
          </p>
        </div>
        <footer className="flex justify-end gap-2 px-5 sm:px-6 py-4 border-t border-line bg-canvas rounded-b-2xl">
          <button type="button" onClick={() => setConfirm(null)} className="btn btn-sm btn-quiet">
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              if (!confirm) return;
              const name = confirm.name;
              const id = confirm.id;
              setConfirm(null);
              run('ISOLATE_SOURCE', {
                sourceId: id,
                recipient: name,
                message: `Memutus jalur akses eksternal pada ${name} di ${wilayah} untuk menghentikan serangan.`,
              });
            }}
            className="btn btn-sm btn-danger"
          >
            <Lock className="w-4 h-4" strokeWidth={1.75} />
            Isolasi sekarang
          </button>
        </footer>
      </Modal>
    </div>
  );
}
