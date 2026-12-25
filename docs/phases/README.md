# 🗺️ ROADMAP TAHAPAN PENGEMBANGAN (PHASES MASTER INDEX)
> **KARTIKA NEXUS — Autonomous Cyber-Cognitive Defense Operating System**

Dokumen ini adalah indeks dan panduan strategi eksekusi untuk seluruh tahapan pengembangan (*Phases*) KARTIKA NEXUS. Setiap fase memiliki dokumen spesifikasi mendalam tersendiri agar setiap tugas (*task*), target MVP (*Minimum Viable Product*), dan fitur tidak terlewatkan.

---

## 📌 Indeks Dokumen Fase

| Dokumen Fase | Fokus Utama | Target Deliverable | Tautan |
| :--- | :--- | :--- | :---: |
| **Phase 1: Foundation & Data Engine** | Setup arsitektur, skema data Pydantic, dan generator telemetri siber & kognitif. | Backend FastAPI, Mock Stream Engine, Local SQLite/ChromaDB. | [Buka Phase 1](./PHASE_1_FOUNDATION_DATA.md) |
| **Phase 2: Multi-Agent AI Orchestration** | Pipeline 4 akun Gemini Pro terdistribusi + Claude 3.5 Sonnet (Strategic Commander). | Multi-LLM client, anti-rate-limit router, prompt spesialis. | [Buka Phase 2](./PHASE_2_MULTI_AGENT_AI.md) |
| **Phase 3: Cyber-Cognitive Fusion & Graph** | Mesin korelasi hibrida, Knowledge Graph NetworkX, sintesis aturan pertahanan aktif. | Algoritma korelasi temporal & semantik, generator Sigma/iptables. | [Buka Phase 3](./PHASE_3_FUSION_GRAPH.md) |
| **Phase 4: Pro-Max Light Tactical UI** | Antarmuka web modern Tactical Light Mode (Zero Dark Mode), ramah & anti-numpuk. | Dashboard React, Peta Taktis Kodam, Graph Viewer, Action Desk. | [Buka Phase 4](./PHASE_4_LIGHT_TACTICAL_UI.md) |
| **Phase 5: Simulation Lab & Submission** | Skenario serangan live demo, pitch deck, video demo, dan proposal kompetisi. | Skenario demo "Kresna Hitam", video 3 menit, berkas submission. | [Buka Phase 5](./PHASE_5_SIMULATION_SUBMIT.md) |

---

## 🎯 Strategi Batasan MVP (Minimum Viable Product)

Untuk memastikan kemenangan di Kartika Cyber Hackathon, sistem dibagi menjadi dua lapisan prioritas:

### 1. Core MVP (Wajib Berfungsi Penuh Saat Pengumpulan 15 Nov 2026)
* [x] Generator data siber realistis (Suricata/Syslog) dan kognitif (X/Telegram/Berita).
* [x] Pipeline Multi-Agent (Minimal 1 Gemini Triager + 1 Gemini Cognitive + Claude Commander).
* [x] Algoritma korelasi yang berhasil menghubungkan serangan teknikal dan kampanye buzzer secara live.
* [x] Tampilan Tactical Light Mode interaktif dengan Peta Wilayah Indonesia & Visual Graph.
* [x] Tombol mitigasi 1-klik yang menghasilkan aturan firewall dan dokumen SITREP resmi.

### 2. High-Value Enhancements (Fitur Pro-Max Pembeda Juara)
* [ ] Failover otomatis 4 akun Gemini Pro tanpa interupsi kuota.
* [ ] Mode simulasi visual waktu-nyata (*Live Attack Simulator*) dengan kontrol pause/play/inject attack.
* [ ] Ekspor laporan SITREP langsung berformat PDF berlogo resmi Pussiberad.
