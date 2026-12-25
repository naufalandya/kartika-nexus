# 🖥️ PHASE 4: ANTARMUKA TAKTIS PRO-MAX LIGHT MODE (WEB UI)
> **Target Milestone: Dashboard Taktis Bersih, Ramah Pengguna, Zero Dark Mode & Bebas Kepadatan Visual**  
> **Status:** Pending | **Prioritas:** P0 (Kesan Pertama & Pengalaman Juri)

---

## 1. Tujuan & Ruang Lingkup
Membangun antarmuka web modern dengan standar desain **Pro-Max Tactical Light Mode (Strict Zero Dark Mode)** menggunakan React, Tailwind CSS, dan Lucide Icons. Antarmuka harus menghadirkan pengalaman komando pertahanan yang tenang, elegan, tidak membingungkan, dan memudahkan pengguna mengambil keputusan dalam hitungan detik.

---

## 2. Rincian Tugas (Tasks Breakdown)

### 🔹 Task 4.1: Setup Frontend React + Vite + Tailwind CSS
- [ ] Inisialisasi proyek di folder `frontend/` menggunakan Vite (`npm create vite@latest frontend -- --template react-ts`).
- [ ] Install dependensi inti:
  * `tailwindcss`, `postcss`, `autoprefixer`, `clsx`, `tailwind-merge`
  * `lucide-react` (ikon konsisten modern)
  * `@tanstack/react-query` atau `swr` (data fetching real-time)
  * `cytoscape` atau `@xyflow/react` (visualisasi graph entitas Palantir yang bersih)
- [ ] Konfigurasi palet warna Tactical Light Mode di `tailwind.config.js`:
  * Base Canvas: `slate-50` (`#F8FAFC`), Cards: `white` (`#FFFFFF`).
  * Borders: `slate-200` (`#E2E8F0`), Active: `slate-300`.
  * Accents: Emerald (`#15803D`), Defense Navy (`#1E40AF`), Alert Crimson (`#DC2626`), Warning Amber (`#D97706`).

### 🔹 Task 4.2: Komponen Header Komando PUSSIBERAD (`components/TacticalHeader.tsx`)
- [ ] Menampilkan:
  * Logo resmi PUSSIBERAD & Identitas Sistem: **KARTIKA NEXUS**.
  * Status Siaga Pertahanan Nasional (e.g. Badge `SIAGA 2 - WASPADA HIBRIDA` dengan dot hijau/kuning berdenyut halus).
  * Jam Operasional Militer (WIB / UTC).
  * Tombol Kontrol Cepat: `[ Skenario Simulasi Demo ]` dan `[ Status Multi-Agent Online ]`.

### 🔹 Task 4.3: Kartu Metrik Ringkas Anti-Numpuk (`components/StatusOverviewCards.tsx`)
- [ ] 3 Kartu Metrik Utama dengan spasi lega (*breathing room*):
  1. **Status Jaringan Taktis (Defensive Shield):** Jumlah serangan terblokir, latensi sensor (ms), persentase keamanan aset.
  2. **Status Ruang Siber Sosial (Cognitive Domain):** Indeks sentimen publik, jumlah akun bot CIB terlacak, isu hoaks teratas.
  3. **Korelasi Operasi Hibrida:** Indikator ancaman gabungan terdeteksi (persentase kecocokan 94%), status koordinasi antar satker.

### 🔹 Task 4.4: Peta Situasi Pertahanan Wilayah Indonesia (`components/IndonesiaDefenseMap.tsx`)
- [ ] Peta vektor wilayah Indonesia dengan tema *Clean Light Tactical*:
  * Daratan abu-abu terang elegan dengan batas provinsi/wilayah Kodam (I s/d XVII).
  * Titik status Kodam:
    - Hijau = Normal / Aman.
    - Kuning = Anomali Trafik Sosial Terdeteksi.
    - Merah = Serangan Siber Aktif / Sasaran Hibrida Terkonfirmasi.
  * Interaksi: Klik pada titik Kodam membuka ringkasan aset dan status ancaman di wilayah tersebut tanpa menutupi layar utama.

### 🔹 Task 4.5: Visualizer Knowledge Graph Hibrida (The Palantir Graph - `components/OntologyGraphView.tsx`)
- [ ] Menampilkan graf entitas dengan tampilan bersih (*anti-clutter*):
  * Node bergaya kartu rapi (ikon + label jelas + tipe entitas).
  * Garis relasi halus dengan label terbaca (*"Menyerang"*, *"Menyebarkan Hoaks"*, *"Berkorelasi"*).
  * Filter sederhana di atas graf: `[ Tampilkan Semua ]`, `[ Hanya Korelasi Hibrida ]`, `[ Hanya Serangan Siber ]`.

### 🔹 Task 4.6: AI Commander Action Desk (`components/ActionDesk.tsx`)
- [ ] Menampilkan rekomendasi hasil penalaran **Claude (Incident Commander)**:
  * Uraian ringkas situasi dalam bahasa Indonesia militer yang lugas.
  * Panel Tindakan Cepat (One-Click Actions):
    - `[ 🛡️ Terapkan Aturan Firewall ]` → Memunculkan konfirmasi dan mengeksekusi mitigasi.
    - `[ 📄 Unduh Dokumen SITREP Resmi ]` → Membuka modal preview laporan militer siap cetak.
    - `[ 📢 Salin Rilis Pers Klarifikasi ]` → Menyalin teks sanggahan fakta untuk tim penerangan.

---

## 3. Kriteria Selesai (Definition of Done - DoD)
1. Tampilan antarmuka 100% menggunakan Light Mode bersih, elegan, dan tanpa bug rendering visual.
2. Navigasi alur 3 langkah (*Radar -> Graph -> Action*) berjalan sangat lancar dan intuitif.
3. Tombol aksi mitigasi terhubung ke backend dan memberikan feedback instan (toast notification sukses).
