# KARTIKA NEXUS: UI/UX DESIGN SYSTEM & PRO-MAX EXPERIENCE SPEC
> **Design Philosophy: "Tactical Clarity" — Powered by UI UX Pro Max Standards**  
> *Prinsip: Bersih, Elegan, Ramah, Intuitif, dan Bebas Kepadatan Visual (Zero Clutter)*

---

## 1. Visi Desain & Aturan Wajib (UI UX Pro Max Principles)

> [!IMPORTANT]
> **ATURAN MUTLAK: ZERO DARK MODE & ZERO AI CLICHES**  
> Seluruh antarmuka KARTIKA NEXUS menggunakan **Tactical Light Mode** berstandar profesional tinggi (*Pro Max Taste*).  
> **Anti-Pattern yang DILARANG KERAS:**
> * ❌ Dark mode / background hitam pekat ala hacker klise.
> * ❌ Gradien ungu/merah muda (pink/purple gradient ala template AI generik).
> * ❌ Warna neon terang berlebihan yang membuat mata lelah.
> * ❌ Animasi keras / goncangan yang mengganggu konsentrasi komandan.
> * ❌ Menggunakan emoji sebagai ikon (Wajib gunakan SVG: **Lucide Icons**).

### Prinsip Utama (The 5 Golden Pillars):
1. **Zero Clutter ("Gak Numpuk"):** Terapkan prinsip *Progressive Disclosure* (hanya tampilkan data penting di level awal, detail muncul secara terstruktur di panel samping/modal).
2. **Tactical Clarity:** Angka, status, dan alert harus terbaca dalam 0.5 detik oleh perwira komando.
3. **Breathing Room (Spacious Whitespace):** Padding proporsional (`p-6`, `gap-6`), card dengan batas garis halus (*subtle borders*), dan shadow lembut (*micro-shadows*).
4. **Intuitive Flow:** Pengguna diarahkan secara alami melalui 3 langkah: **Lihat Anomali → Pahami Hubungan → Eksekusi Solusi**.
5. **Human-Friendly:** Bahasa militer Indonesia yang lugas, tidak mengintimidasi, dan dilengkapi penjelasan berbasis data (*evidence citation*).

---

## 2. Palet Warna (Tactical Light Palette)

Menggunakan spektrum warna netral slate premium dengan aksen militer terukur:

```
[ Canvas & Surface ]
• Background Utama (Canvas)  : #F8FAFC (Slate-50) — Sejuk, nyaman di mata untuk sesi panjang
• Card / Surface Putih       : #FFFFFF (Pure White) — Kontras tinggi dan bersih
• Border Card Halus          : #E2E8F0 (Slate-200) — Batas tegas namun tidak mencolok
• Border Active / Hover      : #CBD5E1 (Slate-300)

[ Tipografi & Teks ]
• Primary Heading / Text     : #0F172A (Slate-900) — Hitam pekat modern, kontras rasio > 7:1
• Secondary Text / Metadata  : #475569 (Slate-600) — Kontras pas untuk keterangan (rasio > 4.5:1)
• Muted / Caption Text       : #94A3B8 (Slate-400) — Timestamp dan label pendukung

[ Aksen Taktis & Identitas Pertahanan ]
• TNI AD Forest Emerald      : #15803D (Green-700) / Tint: #DCFCE7 — Status Aman & Aksi Utama
• Defense Navy (Komando)     : #1E40AF (Blue-800) / Tint: #DBEAFE — Identitas Sistem & Analitik
• Critical Alert (Ancaman)   : #DC2626 (Red-600) / Tint: #FEE2E2 — Serangan Siber / Anomali Parah
• Warning Amber (Kognitif)   : #D97706 (Amber-600) / Tint: #FEF3C7 — Kampanye Medsos / Hoaks
```

---

## 3. Sistem Tipografi & Ikonografi

* **Font Utama:** `Plus Jakarta Sans` atau `Inter` (bersih, geometris, modern, sangat mudah dibaca).
* **Font Telemetri & Log:** `JetBrains Mono` (untuk alamat IP, CVE, dan hash IOC agar presisi).
* **Ikonografi:** `Lucide React` (stroke 1.75px, konsisten, minimalis).

---

## 4. Arsitektur Informasi & Alur Pengguna (User Flow 3 Langkah)

Antarmuka dirancang dalam 3 tingkatan aksi yang berurutan sehingga pengguna tidak bingung:

```
+---------------------------------------------------------------------------------------+
|  STEP 1: RADAR SITUASI       -->  STEP 2: GRAPH KORELASI     -->  STEP 3: ACTION DESK |
|  "Apa yang terjadi sekarang?"    "Siapa dan apa hubungannya?"    "Apa yang harus TNI AD lakukan?" |
+---------------------------------------------------------------------------------------+
```

### 4.1 Step 1 — Radar Situasi (Threat Overview)
* **Status Bar Nasional:** Menampilkan skor kesiapan siber (*National Cyber Defense Posture: TINGKAT 1 / WASPADA*).
* **Kartu Metrik Ringkas (3 KPI Cards Maksimal):**
  * *Serangan Siber Aktif* (e.g. 14 insiden terisolasi).
  * *Kampanye Kognitif Aktif* (e.g. 3 klaster disinformasi terdeteksi).
  * *Korelasi Hibrida* (e.g. 2 serangan terindikasi operasi gabungan).
* **Peta Taktis Wilayah Indonesia (Clean Vector Map):**
  * Peta Indonesia gaya cerah elegan (abu-abu muda dengan pin point lokasi Kodam/wilayah terdampak).
  * Pin titik insiden: Hijau (Aman), Kuning (Anomali Trafik), Merah (Serangan Aktif).

### 4.2 Step 2 — Graph Korelasi Hibrida (The Palantir View)
* **Bukan Graf Rumit yang Kusut:** Menggunakan visualisasi relasi interaktif berbasis kartu atau node yang terorganisir rapi.
* **Tampilan Split Screen Elegan:**
  * **Sisi Kiri:** Timeline Kronologi Hibrida (e.g., *14:02 - DDoS terdeteksi di Server Komando Kodam IV* ⟷ *14:15 - Lonjakan 850 postingan di platform X mengangkat isu 'Server Militer Runtuh'*).
  * **Sisi Kanan:** Hubungan Entitas (Kotak Penyerang → Kotak Metode Serangan → Kotak Target → Kotak Narasi Medsos).
* Setiap node memiliki tombol sederhana: *"Buka Analisis Intelijen"*.

### 4.3 Step 3 — AI Commander Action Desk (Solusi & Eksekusi)
* Rekomendasi langsung dari **Claude (The Strategic Commander)**:
  * **Aksi Teknis (1-Klik):** *"Blokir 18 IP C2 Penyerang & Deploy Aturan Firewall Suricata"* [Tombol: Eksekusi Mitigasi].
  * **Aksi Kognitif (1-Klik):** *"Terbitkan Fakta Bantahan Resmi (Fact-Sheet) untuk Tim Penerangan TNI AD"* [Tombol: Ekspor Rilis Pers].
  * **Aksi Komando:** *"Generate Laporan SITREP Resmi format PDF"* [Tombol: Unduh SITREP].

---

## 5. Checklist Pra-Delivery UI UX Pro Max

Sebelum purwarupa dinyatakan selesai di Phase 4, seluruh checklist berikut wajib diverifikasi:
- [x] **Zero Dark Mode:** Seluruh halaman berjalan pada Light Theme yang bersih dan elegan.
- [x] **Kontras Aksesibilitas:** Rasio kontras teks minimum 4.5:1 (WCAG AA/AAA compliant).
- [x] **Zero Emoji Icon:** Hanya menggunakan SVG icon resmi (`lucide-react`).
- [x] **Interaktivitas Jelas:** `cursor-pointer` pada semua tombol, kartu, dan node yang dapat diklik.
- [x] **Focus State Terlihat:** Navigasi keyboard memiliki outline/ring fokus yang jelas.
- [x] **Reflow Teks Aman:** Badge, chip, dan status tidak pernah terpotong atau merusak layout di berbagai resolusi.
- [x] **Responsivitas Teruji:** Teruji mulus pada resolusi layar: 1024px (Laptop/Tablet), 1440px (Desktop Standar), dan 1920px (Command Center Wall).
- [x] **Reduced Motion Support:** Menghormati pengaturan `prefers-reduced-motion` untuk kenyamanan mata pengguna.
