# 🧠 PHASE 2: ORKESTRASI MULTI-AGENT AI TERDISTRIBUSI
> **Target Milestone: 4 Agen Gemini Pro Spesialis & 1 Komandan Strategis Claude Terintegrasi**  
> **Status:** Pending | **Prioritas:** P0 (Kecerdasan Inti)

---

## 1. Tujuan & Ruang Lingkup
Membangun arsitektur multi-agent terdistribusi yang mendistribusikan beban kerja secara cerdas ke **4 Akun Gemini Pro** dan **Claude 3.5 Sonnet** (The Commander), lengkap dengan router manajemen kuota (*rate limit protection*) dan mekanisme fallback lokal.

---

## 2. Rincian Tugas (Tasks Breakdown)

### 🔹 Task 2.1: Multi-Provider AI Client & Rate-Limit Shield (`core/ai_client.py`)
- [ ] Buat class `MultiAgentGateway` yang mengelola 4 instance Gemini Pro API Keys dan 1 instance Anthropic Claude API Key.
- [ ] Implementasikan rotasi otomatis (*round-robin*) dan *exponential backoff* jika Gemini merespons HTTP 429.
- [ ] Implementasikan *Fallback Mock Provider*: Jika seluruh API offline atau kuota habis saat demo, gunakan simulasi lokal cerdas agar presentasi juri tidak terhenti.

### 🔹 Task 2.2: Implementasi Agen 1 — Cyber SOC Triager (Gemini Pro #1)
- [ ] File: `agents/cyber_triager.py`
- [ ] Peran: Menelan ribuan log mentah, mengidentifikasi signature serangan, memisahkan false positive.
- [ ] System Prompt Spesialisasi:
  ```
  Anda adalah Analis Taktis SOC PUSSIBERAD TNI AD Tingkat 1. Tugas Anda adalah menganalisis raw logs jaringan (Suricata/Syslog), memfilter noise, mendeteksi indikasi eksploitasi, dan menghasilkan output JSON terstruktur yang berisi: alert_id, severity, source_ip, attack_vector, dan IoC.
  ```
- [ ] Output Schema: Structured JSON array of detected high-priority threats.

### 🔹 Task 2.3: Implementasi Agen 2 — Cognitive Domain Analyst (Gemini Pro #2)
- [ ] File: `agents/cognitive_analyst.py`
- [ ] Peran: Menganalisis konten media sosial, mendeteksi Coordinated Inauthentic Behavior (CIB), polarisasi narasi, dan pemetaan taktik disinformasi (framework DISARM).
- [ ] System Prompt Spesialisasi:
  ```
  Anda adalah Analis Intelijen Siber Sosial & Perang Persepsi PUSSIBERAD TNI AD. Tugas Anda adalah memindai stream teks medsos/berita, mendeteksi kampanye propaganda terkoordinasi (CIB/buzzer), mengukur sentimen terhadap TNI dan kedaulatan negara, serta mengidentifikasi dalang narasi.
  ```
- [ ] Output Schema: Structured JSON berisi deteksi klaster buzzer, tingkat ancaman kognitif, dan analisis sentimen.

### 🔹 Task 2.4: Implementasi Agen 3 — Threat Attribution & MITRE Mapper (Gemini Pro #3)
- [ ] File: `agents/threat_profiler.py`
- [ ] Peran: Menghubungkan temuan Agen 1 dan Agen 2 ke basis data pengetahuan ancaman (MITRE ATT&CK Enterprise dan TTP aktor APT).
- [ ] Output Schema: Mapping TTPs (e.g. `T1110.001 - Password Spraying`, `T1071.001 - Web Protocols`), serta dugaan profil kelompok penyerang.

### 🔹 Task 2.5: Implementasi Agen 4 — Military SITREP Writer (Gemini Pro #4)
- [ ] File: `agents/sitrep_writer.py`
- [ ] Peran: Mengonversi seluruh hasil investigasi menjadi dokumen formal militer: **Laporan Situasi (SITREP) PUSSIBERAD TNI AD**.
- [ ] Format Dokumen: Nomor Laporan, Klasifikasi (Rahasia), Waktu Kejadian, Uraian Fakta, Analisis Dampak Terhadap Pertahanan Negara, Rekomendasi Staf.

### 🔹 Task 2.6: The Strategic Incident Commander (Claude 3.5 Sonnet)
- [ ] File: `agents/incident_commander.py`
- [ ] Peran: **"The Brain"** — Melakukan penalaran induktif tingkat tinggi:
  * Mengkorelasikan temuan Agen 1 (siber) dan Agen 2 (kognitif).
  * Menjawab pertanyaan kritis: *"Apakah serangan siber di Kodam IV disengaja bersamaan dengan penyebaran isu hoaks oleh klaster buzzer X?"*
  * Menghasilkan script tindakan aktif (*Active Defense Mitigation*):
    - Aturan `iptables` / `nftables` untuk blokir IP C2.
    - Aturan `Suricata` dan `Sigma` untuk deteksi pola serangan.
    - Poin-poin klarifikasi rilis pers untuk Dinas Penerangan TNI AD (Dispenad).

---

## 3. Kriteria Selesai (Definition of Done - DoD)
1. Seluruh 4 peran agen Gemini Pro dapat dipanggil secara independen dan menghasilkan JSON valid.
2. Claude Incident Commander mampu mensintesis input dari agen-agen tersebut dan menghasilkan rekomendasi pertahanan aktif.
3. Test rotasi multi-API key berhasil lolos tanpa crash saat disimulasikan rate limit.
