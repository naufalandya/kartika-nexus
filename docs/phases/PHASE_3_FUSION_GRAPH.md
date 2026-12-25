# 🔗 PHASE 3: KORELASI SIBER-KOGNITIF, KÙZU GRAPH & LANCEDB
> **Target Milestone: Kùzu Property Graph Engine, LanceDB Vector RAG, & Generator Pertahanan Aktif**  
> **Status:** Pending | **Prioritas:** P0 (Keunikan & Inovasi Utama)

---

## 1. Tujuan & Ruang Lingkup
Mengintegrasikan database graf modern berkinerja tinggi **Kùzu Graph DB** (C++ In-Process Columnar Graph) untuk memodelkan ontologi Palantir pertahanan, serta **LanceDB** (Rust-native Apache Arrow Vector Database) untuk penyimpanan playbook SOP Pussiberad, ditambah algoritma fusi hibrida berkecepatan tinggi.

---

## 2. Rincian Tugas (Tasks Breakdown)

### 🔹 Task 3.1: Inisialisasi Kùzu Graph Engine (`services/kuzu_graph.py`)
- [ ] Buat skema database graf property di Kùzu:
  * **Node Tables:**
    - `ThreatActor(id STRING, name STRING, origin STRING, PRIMARY KEY(id))`
    - `CyberEvent(id STRING, timestamp TIMESTAMP, attack_type STRING, severity STRING, PRIMARY KEY(id))`
    - `TargetAsset(id STRING, name STRING, sector STRING, ip_address STRING, PRIMARY KEY(id))`
    - `CognitiveCampaign(id STRING, narrative STRING, timestamp TIMESTAMP, PRIMARY KEY(id))`
    - `SocialCluster(id STRING, platform STRING, bot_count INT64, PRIMARY KEY(id))`
  * **Rel Relationship Tables:**
    - `LAUNCHES(FROM ThreatActor TO CyberEvent)`
    - `TARGETS(FROM CyberEvent TO TargetAsset)`
    - `ORCHESTRATES(FROM ThreatActor TO CognitiveCampaign)`
    - `DISSEMINATED_BY(FROM CognitiveCampaign TO SocialCluster)`
    - `CORRELATED_WITH(FROM CyberEvent TO CognitiveCampaign, score DOUBLE)`
- [ ] Implementasikan fungsi query Cypher cepat untuk ekstraksi sub-graf yang relevan bagi AI Commander.

### 🔹 Task 3.2: Integrasi LanceDB Vector Database (`services/lancedb_store.py`)
- [ ] Inisialisasi LanceDB lokal (berbasis Rust & format Apache Arrow):
  * Simpan chunk dokumen SOP Penanganan Insiden PUSSIBERAD TNI AD.
  * Simpan taktik disinformasi framework DISARM & repositori CVE terkini.
  * Pencarian vektor sub-milidetik untuk mendukung *Retrieval-Augmented Generation (RAG)* bagi Claude dan Gemini.

### 🔹 Task 3.3: Algoritma Penghitungan Hybrid Threat Index (HTI) (`core/correlator.py`)
- [ ] Implementasikan formula fusi:
  $$HTI = 0.35 \cdot S_{time} + 0.40 \cdot S_{entity} + 0.25 \cdot S_{tactic}$$
- [ ] Pemicu otomatis: Jika $HTI \ge 0.75$, panggil Kùzu untuk membuat edge `CORRELATED_WITH` dan serahkan payload insiden ke Claude 3.5 Sonnet.

### 🔹 Task 3.4: Generator Mitigasi Otomatis (Active Defense Synthesizer)
- [ ] File: `core/mitigation.py`
- [ ] Menghasilkan kode pertahanan aktif instan:
  * Aturan firewall Linux `iptables` / `nftables` otomatis untuk isolasi IP C2.
  * Aturan deteksi `Suricata` `.rules` untuk memblokir tanda tangan serangan.
  * Aturan SIEM `Sigma` YAML untuk disuntikkan ke SOC militer.
  * Fact-Sheet sanggahan fakta untuk Dinas Penerangan TNI AD (Dispenad).

---

## 3. Kriteria Selesai (Definition of Done - DoD)
1. Kùzu Graph DB terinisialisasi dan mampu mengeksekusi traversal Cypher dalam $< 5\text{ ms}$.
2. LanceDB berhasil melakukan query semantic search dokumen SOP dalam $< 10\text{ ms}$.
3. Algoritma HTI berhasil mendeteksi korelasi dan memicu status siaga hibrida saat simulasi serangan dijalankan.
4. Kode mitigasi `iptables` dan `Sigma` tervalidasi secara sintaks.
