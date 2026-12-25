# 📦 PHASE 1: FONDASI SISTEM, RUST SENSOR & STORAGE TELEMETRI BERDAULAT
> **Target Milestone: Rust Ingestion Engine, DuckDB/ClickHouse Data Lake, & Skema Ontologi Siap**  
> **Status:** Siap Dikerjakan | **Prioritas:** P0 (Bloker Utama)

---

## 1. Tujuan & Ruang Lingkup
Membangun fondasi komputasi pertahanan garda depan:
1. **Modul Garda Depan (Rust):** Sensor telemetri `kartika-sensor` berbasis Rust yang *memory-safe*, menggunakan `simd-json` untuk parsing jutaan log per detik, hashing integritas SHA-256, serta masking data rahasia (OPSEC).
2. **Modul Storage Telemetri (DuckDB / ClickHouse):** Penyimpanan kolumnar cepat untuk mencerna ratusan ribu event telemetri per detik dengan query agregasi sub-50ms.
3. **Modul API Orkestrator (Python FastAPI):** Server API modular, skema data Pydantic pertahanan, dan generator telemetri siber & kognitif realistis untuk simulasi PUSSIBERAD TNI AD.

---

## 2. Rincian Tugas (Tasks Breakdown)

### 🔹 Task 1.1: Setup Repositori & Rust Workspace (`kartika-sensor/`)
- [ ] Inisialisasi crate Rust menggunakan Cargo (`cargo new --bin kartika-sensor`).
- [ ] Konfigurasi `Cargo.toml` dengan dependensi performa tinggi:
  * `tokio = { version = "1.37", features = ["full"] }` (Async runtime)
  * `serde = { version = "1.0", features = ["derive"] }`, `serde_json = "1.0"` (Zero-copy serialization)
  * `simd-json = "0.13"` (AVX2/AVX-512 SIMD-accelerated JSON parser)
  * `sha2 = "0.10"` (Cryptographic anti-tampering hash)
- [ ] Implementasikan struktur modular Rust:
  * `src/parser.rs`: SIMD-accelerated parser untuk Suricata EVE JSON dan format Syslog militer.
  * `src/opsec.rs`: Engine penyaring dan anonimisai IP/sandi militer sebelum dikirim ke storage.
  * `src/main.rs`: Entry point sensor yang membaca stream log dan melakukan micro-batching.

### 🔹 Task 1.2: Setup Backend Python Orchestrator (`backend/`)
- [ ] Inisialisasi virtual environment Python (`python -m venv venv`).
- [ ] Buat file `requirements.txt`:
  * `fastapi>=0.110.0`, `uvicorn[standard]>=0.28.0`, `pydantic>=2.6.0`
  * `duckdb>=0.10.0` (Embedded high-performance analytical engine)
  * `kuzu>=0.3.0` (Embedded property graph database C++)
  * `lancedb>=0.6.0` (Rust native embedded vector database)
  * `anthropic>=0.20.0`, `google-generativeai>=0.4.0`
  * `python-dotenv>=1.0.1`

### 🔹 Task 1.3: Inisialisasi Storage Telemetri Kolumnar (`services/telemetry_db.py`)
- [ ] Menggunakan **DuckDB / ClickHouse** untuk membuat tabel terindeks:
  * Tabel `cyber_telemetry`: `id`, `timestamp`, `source_ip`, `target_ip`, `sector`, `attack_type`, `severity`, `raw_payload`, `sha256_hash`.
  * Tabel `cognitive_telemetry`: `id`, `timestamp`, `platform`, `author`, `content`, `hashtags`, `bot_score`, `target_entity`.
- [ ] Buat Materialized Aggregation View: Menghitung lonjakan trafik serangan per 5 menit dan deteksi lonjakan tagar buzzer secara otomatis.

### 🔹 Task 1.4: Pembuatan Skema Data Ontologi Pertahanan (`models/ontology.py`)
- [ ] Definisikan Pydantic Models:
  * `CyberAlert`, `SocialPost`, `ThreatActor`, `HybridIncident`, `MitigationAction`.

### 🔹 Task 1.5: Generator Telemetri Siber & Kognitif Realistis
- [ ] Modul `generators/cyber.py` (Suricata/Syslog skenario serangan Kodam).
- [ ] Modul `generators/cognitive.py` (Aliran postingan medsos & pola buzzer CIB).

### 🔹 Task 1.6: REST API Endpoint untuk Telemetri & Injeksi Simulasi
- [ ] `GET /api/v1/telemetry/cyber/latest`: Mengambil log siber terbaru yang telah diproses.
- [ ] `GET /api/v1/telemetry/cognitive/latest`: Mengambil postingan medsos terbaru.
- [ ] `POST /api/v1/simulation/inject`: Menginjeksi serangan siber dan kampanye hoaks secara serentak ke sistem.

---

## 3. Kriteria Selesai (Definition of Done - DoD)
1. Crate Rust `kartika-sensor` terkompilasi dan mampu memproses batch log dengan SIMD acceleration.
2. DuckDB / ClickHouse berhasil meng-ingest 50.000+ baris data dan menjalankan query agregasi dalam < 20ms.
3. Server FastAPI berjalan normal di `http://localhost:8000` dan merespons endpoint telemetri.
4. Seluruh unit test lolos 100%.
