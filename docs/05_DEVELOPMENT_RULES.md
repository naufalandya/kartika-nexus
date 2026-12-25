# KARTIKA NEXUS: ATURAN PENGEMBANGAN & STANDAR KODE (RULES)
> **Engineering Standards, OPSEC Guidelines, & UI/UX Principles**  
> *Wajib Ditaati oleh Seluruh Pengembang dan Asisten AI dalam Proyek Ini*

---

## 1. Aturan Tampilan & UI/UX (Design Principles)

### 🔴 ATURAN #1: ZERO DARK MODE (Mutlak)
* Seluruh antarmuka **TIDAK BOLEH** menggunakan tema gelap (*dark mode/black background*).
* Tema harus menggunakan **Tactical Clean Light Mode**:
  * Background dasar: `#F8FAFC` (Slate-50) atau `#FFFFFF`.
  * Card: Putih bersih dengan border halus `#E2E8F0` (Slate-200) dan border aktif `#CBD5E1`.
  * Teks: Kontras tinggi `#0F172A` (Slate-900) untuk judul, `#475569` untuk deskripsi.
* Inspirasi visual: **Palantir Foundry (Light), Linear.app, Stripe Radar**.

### 🟢 ATURAN #2: ZERO CLUTTER (Anti Numpuk)
* Jangan pernah menampilkan lebih dari 3 kartu metrik utama di halaman pertama.
* Terapkan **Progressive Disclosure**: Pengguna hanya melihat ringkasan status siaga. Informasi mendalam (log mentah, parameter JSON) hanya ditampilkan saat card/node diklik via drawer/modal bersih.
* Jaga spasi bernafas (*breathing room*): Padding minimal `p-6` pada kontainer utama, `gap-6` antar modul.

---

## 2. Aturan Keamanan, Kunci API & OPSEC (Operational Security)

### 🔒 ATURAN #3: Manajemen Multi-Key API (Zero Leakage)
* Seluruh API Key (4 Akun Gemini Pro dan Claude) **DILARANG KERAS** ditulis langsung di dalam kode (*hardcoded*).
* Gunakan file `.env` yang terdaftar dalam `.gitignore`:
  ```bash
  GEMINI_API_KEY_1=...
  GEMINI_API_KEY_2=...
  GEMINI_API_KEY_3=...
  GEMINI_API_KEY_4=...
  ANTHROPIC_API_KEY=...
  ```
* Implementasikan wrapper `AIManager` yang otomatis melakukan rotasi (*round-robin*) dan *failover* jika salah satu akun mencapai batas kuota (*rate limit 429*).

### 🛡️ ATURAN #4: Standar Data Militer Realistis (OPSEC Compliance)
* Karena ini adalah prototipe untuk PUSSIBERAD TNI AD, semua data yang disimulasikan harus mencerminkan nomenklatur militer yang benar namun tidak membocorkan data rahasia nyata:
  * Nomenklatur Satuan: Kodam I/BB, Kodam IV/Diponegoro, Kodam Jaya, Denintel, Satuan Siber, Dispenad.
  * Alamat IP internal disimulasikan menggunakan blok privat: `10.x.x.x` atau `172.16.x.x`.
  * Skenario ancaman harus realistis mengacu pada aktor ancaman nyata (e.g. APT kelompok peretas negara asing atau kelompok separatis proksi).

---

## 3. Standar Arsitektur & Rekayasa Perangkat Lunak (Software Engineering)

### ⚡ ATURAN #5: Efisiensi Komputasi Lokal (Local-First where Feasible)
* Manfaatkan spesifikasi lokal (RTX 4050 6GB + RAM 32GB) secara optimal:
  * Gunakan **NetworkX** untuk kalkulasi graf ontologi langsung di memori RAM (akses sub-milidetik).
  * Simpan SOP dan aturan mitigasi di **ChromaDB / SQLite** lokal agar tidak membuang token cloud untuk hal-hal statis.
  * Panggil Claude dan Gemini hanya untuk tugas penalaran tingkat tinggi (*high-order reasoning*) dan sintesis dokumen.

### 🧪 ATURAN #6: Zero Error Tolerance Saat Demo Live
* Demo dewan juri tidak boleh terhenti karena masalah jaringan atau kuota API mati:
  * Setiap modul agen wajib memiliki **Fallback Mock Mode**: Jika API eksternal gagal dihubungi dalam waktu 4 detik, sistem otomatis mengambil respons simulasi lokal berkualitas tinggi sehingga demo tetap berjalan mulus tanpa celah di hadapan juri.

---

## 4. Standar Kode & Konvensi Penulisan

### Python (Backend)
* Versi: Python 3.11+.
* Type Hinting: Seluruh fungsi dan endpoint wajib memiliki type hints (`from typing import Optional, List, Dict`).
* Skema Data: Gunakan `pydantic.BaseModel` untuk validasi request/response REST API.
* Format Log: Logging menggunakan format terstruktur `[TIMESTAMP] [AGENT_NAME] [LEVEL] Message`.

### React / TypeScript (Frontend)
* Framework: React 18 + Vite + Tailwind CSS.
* Ikon: Hanya gunakan `lucide-react`.
* Komponen: Wajib modular, terpecah rapi di folder `components/` (Header, MapView, GraphView, ActionDesk).
* State Management: Gunakan React Context atau Zustand yang ringan dan mudah di-debug.

---

## 5. Standar Pengemasan & Portabilitas

* Sediakan file skrip eksekusi satu klik:
  * `start_backend.bat`: Menjalankan server FastAPI.
  * `start_frontend.bat`: Menjalankan Vite dev server.
* Sediakan file `docker-compose.yml` untuk mempermudah pengujian di lingkungan juri tanpa konfigurasi manual yang rumit.
