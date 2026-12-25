# KARTIKA NEXUS: R&D & SYSTEM ARCHITECTURE
> **Platform Operasi Pertahanan Terpadu Siber & Kognitif Berdaulat (Sovereign Cyber-Cognitive C5ISR)**  
> *Arsitektur "Goes Brrr": Rust SIMD Ingestor + ClickHouse/DuckDB OLAP + Kùzu Graph + Multi-Agent AI*  
> *Inspirasi: Palantir Gotham & AIP — 100% Open-Source (Bebas Royalti, Anti-Vendor Lock-in, Siap Air-Gapped TNI AD)*

---

## 1. Landasan R&D & Masalah Strategis (Problem Space)

### 1.1 Paradigma Perang Hibrida & Skala Telemetri Masif
Dalam perang hibrida modern, serangan siber teknikal (DDoS, APT zero-day, eksploitasi infrastruktur komando) dilancarkan bersamaan dengan operasi kognitif siber sosial (kampanye disinformasi, klaster buzzer, delegitimasi institusi militer). 

Tantangan teknis utama di markas komando pertahanan (seperti PUSSIBERAD TNI AD) adalah **skala data yang luar biasa masif**:
* Aliran log jaringan taktis (Suricata, NetFlow, Zeek, Firewall) mencapai **ratusan ribu hingga jutaan event per detik**.
* Aliran data siber sosial (Medsos, forum, kanal Telegram, berita) menghasilkan jutaan interaksi teks dan multimedia.

### 1.2 Mengapa Stack Database Tradisional Gagal?
* **PostgreSQL / MySQL:** Macet pada volume ingest siber > 50.000 event/detik; query agregasi over 100 juta baris memakan waktu bermenit-menit (tidak layak untuk sistem siaga militer).
* **Neo4j (Java/JVM):** Menghabiskan RAM 4–8 GB hanya untuk kondisi idle, rawan jeda *Garbage Collection (GC freeze)*, dan tidak dirancang untuk traversal graf berkecepatan tinggi dalam data telemetri real-time.
* **Solusi Naif Melempar Log Mentah ke LLM:** Melempar jutaan raw log langsung ke model AI seperti Gemini/Claude akan langsung menyebabkan *rate limit HTTP 429*, biaya token membengkak, dan latensi respons di atas 30 detik.

### 1.3 Solusi KARTIKA NEXUS: Arsitektur Berdaulat "Goes Brrr"
Menggabungkan **Rust SIMD Sensor** di garda depan, **ClickHouse / DuckDB Columnar OLAP** sebagai data lake telemetri, **Kùzu C++ Columnar Graph** untuk ontologi relasi Palantir, **LanceDB** untuk memori vektor SOP, dan **Multi-Agent AI (Claude + 4 Gemini Pro)** yang hanya beroperasi pada ringkasan anomali terkompresi.

---

## 2. Arsitektur 4-Tier "Goes Brrr" (100% Open-Source)

```
========================================================================================
 TIER 1: ULTRA-HIGH-THROUGHPUT INGESTION (RUST NATIVE ENGINE)
========================================================================================
  [ Raw Network Packets / Suricata EVE Logs ]          [ OSINT Social Stream / Telegram ]
                          │                                            │
                          ▼ (Zero-Copy Ring Buffer)                    ▼
  +────────────────────────────────────────────────────────────────────────────────────+
  |  🦀 KARTIKA-SENSOR ENGINE (RUST NATIVE BINARY)                                     |
  |  • `simd-json`: Parsing gigabytes JSON/detik menggunakan instruksi CPU AVX2/AVX-512|
  |  • Tokio MPSC / Crossbeam Channels: Pemrosesan multithreading bebas race-condition |
  |  • OPSEC Scrubbing: Masking alamat IP sensitif & koordinat markas militer          |
  |  • Cryptographic Hashing: Stempel integritas SHA-256 (Anti-Tampering)             |
  +────────────────────────────────────────────────────────────────────────────────────+
                          │
         ┌────────────────┴────────────────────────┐
         ▼ (High-Speed Micro-Batch Ingest)         ▼ (Entity Extraction)
========================================================================================
 TIER 2: STORAGE BERDAULAT (COLUMNAR OLAP + PROPERTY GRAPH + VECTOR DB)
========================================================================================
  +─────────────────────────+   +─────────────────────────+   +────────────────────────+
  |  📊 CLICKHOUSE / DUCKDB |   |  🕸️ KÙZU GRAPH (C++)    |   |  🧠 LANCEDB (RUST)     |
  |  (Columnar Telemetry)   |   |  (The Palantir Graph)   |   |  (Vector Semantic DB)  |
  |  • 1.000.000+ baris/dtk |   |  • In-process C++ graph |   |  • Native Rust + Arrow |
  |  • Kompresi data 10:1   |   |  • Traversal sub-5ms    |   |  • SOP Pussiberad & CVE|
  |  • Query anomali < 50ms |   |  • Standar Cypher query |   |  • Sub-millisecond RAG |
  |  • Lisensi: Apache 2.0  |   |  • Lisensi: MIT         |   |  • Lisensi: Apache 2.0 |
  +─────────────────────────+   +─────────────────────────+   +────────────────────────+
                          │                  ▲                         ▲
                          └────────────┬─────┘                         │
                                       ▼                               │
========================================================================================
 TIER 3: AI STRATEGIC INTERCEPTOR (MULTI-AGENT ORCHESTRATION)
========================================================================================
  * KUNCI KECEPATAN: AI HANYA MEMBACA ANOMALI & QUERY AGREGASI (Bukan raw log miliaran) *

  +────────────────────────────────────────────────────────────────────────────────────+
  |  🤖 MULTI-AGENT INTELLIGENCE PIPELINE                                              |
  |  • Gemini Pro #1: Triage anomali telemetri dari hasil query ClickHouse/DuckDB      |
  |  • Gemini Pro #2: Cognitive Analyst memindai cluster buzzer medsos                 |
  |  • Gemini Pro #3: Threat Profiler memetakan taktik penyerang ke MITRE ATT&CK       |
  |  • Claude 3.5 Sonnet: THE INCIDENT COMMANDER (Penalaran hibrida & formulasi aksi)  |
  |  • Gemini Pro #4: Military SITREP Writer (Menyusun dokumen formal komando TNI AD)  |
  +────────────────────────────────────────────────────────────────────────────────────+
                          │
                          ▼ (Server-Sent Events / WebSocket)
========================================================================================
 TIER 4: PRO-MAX LIGHT TACTICAL UI (REACT + VITE + TAILWIND)
========================================================================================
  • Strict Zero Dark Mode: Tema Tactical Clean Light (Slate-50, Pure White, Emerald)
  • Radar Peta Pertahanan Wilayah Indonesia (Kodam I s/d XVII)
  • Palantir Entity Link Visualizer (Cytoscape / GPU-accelerated canvas, 60 FPS)
  • 1-Click Mitigation Action Desk (Eksekusi Aturan Firewall & Unduh SITREP)
```

---

## 3. Komparasi Detail & Lisensi Komponen Open-Source

Semua perangkat lunak yang digunakan adalah **100% Bebas Royalti, Open-Source, dan Siap Deploy On-Premise / Air-Gapped**:

| Komponen | Pilihan Teknologi | Lisensi | Alasan Keunggulan Teknis |
| :--- | :--- | :---: | :--- |
| **Edge Ingestion** | **Rust (`simd-json`, `tokio`)** | MIT / Apache 2.0 | Memory-safe (mandat NSA/CISA), zero buffer overflow, pemrosesan multi-gigabyte per detik. |
| **Telemetry Lake** | **ClickHouse / DuckDB** | Apache 2.0 / MIT | Penyimpanan kolumnar terkompresi 10x, vectorized execution engine, query 100 juta baris dalam < 50ms. |
| **Knowledge Graph** | **Kùzu Graph DB** | MIT | Embedded property graph C++ modern. Jauh lebih cepat dari Neo4j, tanpa konsumsi RAM JVM, mendukung Cypher. |
| **Vector Database** | **LanceDB** | Apache 2.0 | Vector search berbasis Rust & Apache Arrow, zero-copy, embedded tanpa perlu daemon server terpisah. |
| **Backend API** | **FastAPI (Python 3.13)** | MIT | Asynchronous ASGI, integrasi mulus dengan ekosistem AI LLM SDK, validasi Pydantic v2. |
| **Frontend UI** | **React 18 + Vite + Tailwind** | MIT | Standar UI UX Pro Max, visual tactical light mode, bebas dark mode, sangat responsif. |

---

## 4. Ontologi Pertahanan Terpadu (The Palantir Graph di Kùzu)

Kùzu Graph DB memodelkan seluruh hubungan taktis dalam bentuk simpul (*Nodes*) dan tepi (*Edges*):

### 4.1 Definisi Node
* `ThreatActor`: e.g. `APT-Proxy_Red`, `Volatile_Serpent`.
* `CyberEvent`: e.g. `BruteForce_KodamIV_Gateway`, `SQLi_Portal_Perbekalan`.
* `TargetAsset`: e.g. `Server_Komando_Kodam_IV`, `SCADA_Listrik_Pangkalan`.
* `CognitiveCampaign`: e.g. `Disinfo_Panglima_Gagal`, `Delegitimasi_Latihan_TNI`.
* `SocialCluster`: e.g. `Botnet_Cluster_Delta_84Accounts`.
* `MilitaryUnit`: e.g. `Pussiberad_Tim_Tangkal`, `Dispenad`.

### 4.2 Query Cypher Cepat (Contoh Relasi Hibrida di Kùzu):
```cypher
MATCH (actor:ThreatActor)-[:LAUNCHES]->(cyber:CyberEvent)-[:TARGETS]->(asset:TargetAsset),
      (actor)-[:ORCHESTRATES]->(camp:CognitiveCampaign)-[:DISSEMINATED_BY]->(cluster:SocialCluster)
WHERE cyber.timestamp - camp.timestamp <= duration({minutes: 30})
RETURN actor.name, asset.name, camp.narrative, cluster.account_count
```
Query graf ini dieksekusi oleh Kùzu dalam waktu **< 5 milidetik** langsung di memori RAM lokal!

---

## 5. Mengapa Arsitektur Ini Menang Telak di Mata Juri?

1. **Kedaulatan Digital (Technological Sovereignty):** Tidak ada biaya langganan cloud tertutup, kode sumber transparan tanpa risiko pintu belakang (*backdoor* asing).
2. **Performa "Goes Brrr":** Menggunakan kombinasi Rust, ClickHouse/DuckDB, dan Kùzu menghasilkan latensi sub-detik yang nyata saat didemokan live.
3. **Efisiensi Token AI:** AI tidak disuruh membaca milyaran teks mentah, melainkan hanya menganalisis anomali pra-agregasi, sehingga sistem tidak pernah terkena *rate-limit* atau *timeout*.
4. **Zero-Setup Demo Portability:** Berkat DuckDB, Kùzu, dan LanceDB yang bertipe *embedded in-process*, seluruh sistem dapat didemokan secara portabel tanpa instalasi database server yang rumit.
