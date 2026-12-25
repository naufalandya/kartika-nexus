# 🎬 PHASE 5: LAB SIMULASI LIVE, PRESENTASI & BERKAS PENGUMPULAN
> **Target Milestone: Skenario Demo Siap, Materi Luncur (Pitch Deck), Video Demo 3 Menit & Berkas Lomba Lengkap**  
> **Status:** Pending | **Prioritas:** P0 (Penentu Penjurian)

---

## 1. Tujuan & Ruang Lingkup
Menyiapkan materi pembuktian lengkap untuk meyakinkan dewan juri PUSSIBERAD dan Codepolitan. Mencakup skenario simulasi serangan langsung (*live end-to-end attack simulation*), video demo beresolusi tinggi dengan narasi komprehensif, slide presentasi kelas militer, serta proposal solusi resmi.

---

## 2. Rincian Tugas (Tasks Breakdown)

### 🔹 Task 5.1: Skenario Simulasi Live Otomatis ("Operasi Hibrida Kresna Hitam")
- [ ] Buat file skenario: `backend/app/scenarios/kresna_hitam.py`
- [ ] Alur Waktu Demo Otomatis (Durasi Total: 60 Detik):
  * **Detik 0–10 (Kondisi Awal):** Sistem dalam postur siaga normal (Peta Indonesia hijau, metrik stabil).
  * **Detik 15 (Serangan Teknis Masuk):**
    - Serangan brute-force dan SQL injection menghantam Server Logistik & Komando Kodam IV/Diponegoro.
    - Titik Kodam IV di peta berubah merah, alert siber muncul di dashboard.
  * **Detik 25 (Operasi Kognitif Meledak):**
    - 500 tweet dan pesan Telegram dari klaster buzzer menyebarkan disinformasi: *"Server Militer Jebol, Data Rahasia Dijual!"*.
    - Status siber sosial berubah kuning waspada, sentimen publik drop ke 22%.
  * **Detik 35 (KARTIKA NEXUS Bereaksi):**
    - Mesin korelasi mendeteksi kesamaan target dan waktu ($\Delta t = 10\text{ menit}$, Skor Korelasi: 94%).
    - Graf ontologi menampilkan hubungan garis merah antara kelompok penyerang siber dan dalang buzzer medsos.
  * **Detik 45 (Rekomendasi AI Commander):**
    - Claude Incident Commander memaparkan analisis ancaman hibrida dan menyajikan solusi mitigasi komprehensif.
  * **Detik 55 (Eksekusi 1-Klik):**
    - Pengguna mengklik *"Terapkan Mitigasi Terpadu"*.
    - IP terisolasi, aturan firewall diterapkan, fact-sheet penerangan diterbitkan, dan SITREP selesai dibuat.

### 🔹 Task 5.2: Penyusunan Slide Presentasi Pitch Deck (10–12 Slide)
- [ ] Format: PDF / PowerPoint widescreen 16:9 berstandar eksekutif militer.
- [ ] Struktur Slide:
  1. *Cover:* KARTIKA NEXUS — Autonomous Cyber-Cognitive Defense Operating System.
  2. *Problem Statement:* Realitas Perang Hibrida & Bahaya Silo Pertahanan Nasional.
  3. *Inovasi Kunci:* Konsep Palantir Pertahanan Terpadu (Defensive Shield + Cognitive Domain).
  4. *Arsitektur Multi-Agent:* Sinergi 4 Gemini Pro + Claude 3.5 Sonnet + Edge GPU Lokal.
  5. *Ontologi Pertahanan:* Bagaimana Knowledge Graph menghubungkan insiden siber & medsos.
  6. *Tampilan Antarmuka:* Tactical Clean Light Mode (Zero Clutter, Zero Dark Mode).
  7. *Hasil Pengujian & Simulasi:* Kecepatan mitigasi < 15 detik, akurasi korelasi 94%.
  8. *Kelayakan Implementasi di TNI AD:* Arsitektur hybrid, siap air-gapped/on-premise, kepatuhan OPSEC.
  9. *Rencana Pengembangan & Roadmap Militer:* Integrasi C4ISR Kodam, radar taktis, dan AI edge sensor.
  10. *Profil Tim & Penutup:* Komitmen memperkuat kedaulatan siber Nusantara.

### 🔹 Task 5.3: Produksi Video Demo Purwarupa (Durasi 3 Menit)
- [ ] Resolusi: 1080p / 60fps dengan voiceover narasi profesional (Bahasa Indonesia).
- [ ] Storyboard Menit-ke-Menit:
  * *00:00 - 00:30:* Pengenalan masalah pertahanan siber hibrida dan visi KARTIKA NEXUS.
  * *00:31 - 01:45:* Live Walkthrough demo sistem (Peta taktis, simulasi serangan masuk, analisis korelasi graf).
  * *01:46 - 02:30:* Eksekusi mitigasi 1-klik, pembuatan aturan firewall, dan preview laporan SITREP militer.
  * *02:31 - 03:00:* Penjelasan keunggulan teknis multi-agent LLM dan penutup.

### 🔹 Task 5.4: Penyusunan Proposal Solusi Komprehensif (Format Resmi Lomba)
- [ ] Dokumen proposal formal sesuai aturan resmi PUSSIBERAD & Codepolitan:
  * Bab I: Pendahuluan & Latar Belakang Kebutuhan Pertahanan Siber TNI AD.
  * Bab II: Landasan Teori & Arsitektur Solusi (Ontologi, Multi-Agent LLM).
  * Bab III: Spesifikasi Teknis Purwarupa & Cara Kerja Sistem.
  * Bab IV: Analisis Kelayakan & Rencana Implementasi di Lingkungan TNI AD.
  * Bab V: Kesimpulan & Penutup.

### 🔹 Task 5.5: Finalisasi Repositori & Skrip Eksekusi 1-Klik
- [ ] Buat file `run_all.bat` untuk menjalankan backend dan frontend sekaligus di Windows dengan satu klik.
- [ ] Buat `README.md` utama dengan petunjuk instalasi yang sangat jelas dan gambar tangkapan layar antarmuka.

---

## 3. Kriteria Selesai (Definition of Done - DoD)
1. Simulasi live skenario "Kresna Hitam" dapat dijalankan berulang kali tanpa kegagalan.
2. Seluruh berkas submission (Proposal PDF, Slide Deck, Link Video Demo, dan Repositori Git) siap diunggah sebelum 15 November 2026.
