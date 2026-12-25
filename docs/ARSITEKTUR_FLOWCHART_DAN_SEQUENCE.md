# Dokumen Arsitektur, Flowchart & Sequence Diagram: KARTIKA NEXUS C5ISR

Dokumen ini menjelaskan cara kerja **KARTIKA NEXUS (Sovereign Cyber-Cognitive Defense Platform — PUSSIBERAD TNI AD)** secara bertahap: mulai dari **Level 1 (Gambaran Besar / Mudah Dipahami Awam & Eksekutif)** hingga **Level 4 (Arsitektur Teknis Mendalam / Low-Level Engineering)**.

---

## LEVEL 1: Gambaran Besar Eksekutif (Mudah Dipahami Siapa Saja)

> [!NOTE]
> **Inti Cara Kerja Sistem dalam 1 Kalimat:**
> **KARTIKA NEXUS** mengumpulkan laporan dari **alat-alat fisik TNI AD di 15 Kodam** dan **pantauan media sosial**, lalu **AI mencari benang merah** apakah serangan *hacker* dan berita *hoaks* digerakkan oleh **1 musuh yang sama**, kemudian memberikan **tombol tindakan langsung** kepada Komandan di Jakarta untuk **mengisolasi alat yang diserang** dan **mengirim peringatan ke Telegram wilayah**.

### 1.1 Flowchart Eksekutif: 4 Tahap *"From Data to Action"*

```mermaid
flowchart LR
    subgraph TAHAP_1["1. PENGUMPULAN DATA (15 KODAM)"]
        A1["Alat Fisik Markas TNI AD(Router, Trafo Listrik, Satelit)"]
        A2["Pantauan Media Sosial(X/Twitter, TikTok, Telegram)"]
    end

    subgraph TAHAP_2["2. PENERIMA PUSAT (JAKARTA)"]
        B1["Layar Monitor Mabes Pussiberad(Menerima Log Real-Time 2.5 Detik)"]
    end

    subgraph TAHAP_3["3. DETEKTIF AI & BENANG MERAH"]
        C1["Korelasi Waktu & Bukti(Selisih 12 Detik = 1 Dalang Sama)"]
    end

    subgraph TAHAP_4["4. TINDAKAN NYATA KE WILAYAH"]
        D1["Kirim Alert ke Telegram Piket Kodam"]
        D2["Isolasi Darurat Alat yang Diserang"]
        D3["Blokir IP & Takedown 84 Akun Bot"]
    end

    A1 -->|"Kirim Log Teknis"| B1
    A2 -->|"Kirim Log Buzzer"| B1
    B1 -->|"Dianalisis Otomatis"| C1
    C1 -->|"Terbukti Serangan Ganda"| D1
    C1 -->|"Terbukti Serangan Ganda"| D2
    C1 -->|"Terbukti Serangan Ganda"| D3
```

---

## LEVEL 2: Flowchart Operasional Pengguna (Alur 5 Halaman Aplikasi)

Level ini menjelaskan bagaimana **Operator Piket Siber / Komandan di Mabes Pussiberad Jakarta** menggunakan **5 Halaman Terpisah** di dalam aplikasi saat terjadi insiden.

```mermaid
flowchart TD
    START(["Operator Membuka KARTIKA NEXUS di Mabes Pussiberad Jakarta"])

    subgraph PAGE1["HALAMAN 1: Peta 15 Kodam (#/peta-komando)"]
        P1_MAP["Melihat Peta Nusantara (Sabang s/d Merauke)"]
        P1_DETECT{"Ada Kodam Berwarna Merah?(Status SIAGA 1)"}
        P1_CLICK["Klik Titik Kodam (Misal: Kodam IV Semarang)"]
    end

    subgraph PAGE2["HALAMAN 2: Sumber Data CRUD (#/sumber-data)"]
        P2_LIST["Melihat 20 Alat Fisik Pengirim Log Se-Indonesia"]
        P2_CRUD["Tambah / Edit / Filter Alat Berdasarkan Wilayah & 12 Protokol"]
    end

    subgraph PAGE3["HALAMAN 3: Stream Real-Time (#/eksplorasi-data)"]
        P3_PICK["Pilih Sumber A (Router/Trafo) atau Sumber B (Satelit/Medsos)"]
        P3_ORIGIN["Baca Kotak Penjelasan: Alat Apa, Dapat Data Dari Mana, Kenapa Dijaga"]
        P3_TABLE["Pantau Tabel Paket Real-Time (Update Tiap 2.5 Detik)"]
        P3_WHY["Baca Alasan Kenapa Baris Log Berstatus CRITICAL / HIGH"]
    end

    subgraph PAGE4["HALAMAN 4: Korelasi & Graf (#/korelasi-graf)"]
        P4_GRAPH["Lihat Kanvas Topologi Graf Palantir (3 Kolom Terhubung)"]
        P4_DELTA["Temukan Bukti: Serangan Trafo (18:02:10) & 84 Bot Hoaks (18:02:22) Hanya Beda 12 Detik"]
        P4_POPUP["Klik Kartu Bukti -> Buka Pop-Up Rantai Keterkaitan Dalang APT-STORM-0492"]
    end

    subgraph PAGE5["HALAMAN 5: Meja Komando (#/meja-komando)"]
        P5_TARGET["Pilih Target Wilayah Kodam yang Ditindak"]
        P5_ACT1["Aksi 1: Kirim Alert Darurat ke Bot Telegram Piket Wilayah"]
        P5_ACT2["Aksi 2: Klik Isolasi Darurat Alat Fisik (Status Database -> TERISOLASI)"]
        P5_ACT3["Aksi 3: Push Blokir IP Otomatis & Takedown 84 Akun Bot"]
        P5_RECEIPT["Tercatat di Tabel Berita Acara (Resi ACT-TNI-XXXX) & Cetak SITREP"]
    end

    START --> P1_MAP
    P1_MAP --> P1_DETECT
    P1_DETECT -->|"Ingin Kelola Alat"| P2_LIST
    P2_LIST --> P2_CRUD
    P2_CRUD --> P3_PICK
    P1_DETECT -->|"Ya, Ada Serangan"| P1_CLICK
    P1_CLICK --> P3_PICK
    P3_PICK --> P3_ORIGIN
    P3_ORIGIN --> P3_TABLE
    P3_TABLE --> P3_WHY
    P3_WHY -->|"Cek Apakah Serangan Teknis & Medsos Berkaitan"| P4_GRAPH
    P4_GRAPH --> P4_DELTA
    P4_DELTA --> P4_POPUP
    P4_POPUP -->|"Bukti Valid (94.2% Match)"| P5_TARGET
    P5_TARGET --> P5_ACT1
    P5_TARGET --> P5_ACT2
    P5_TARGET --> P5_ACT3
    P5_ACT1 --> P5_RECEIPT
    P5_ACT2 --> P5_RECEIPT
    P5_ACT3 --> P5_RECEIPT
```

---

## LEVEL 3: Arsitektur Sistem & Pipa Data Multi-Protokol (Mid-to-Low Level)

Level ini membedah bagaimana **20 Sumber Data di 15 Kodam** dengan **12 metode akuisisi & protokol berbeda** masuk ke mesin penyimpanan analitik (**DuckDB OLAP & ClickHouse**), dipetakan ke **Property Graph & Qdrant Vector DB**, lalu dianalisis oleh **5 Agen AI Spesialis**.

```mermaid
flowchart TB
    subgraph EDGE_INDONESIA["LAPISAN 1: 20 SUMBER DATA FISIK DI 15 KODAM (MULTI-PROTOKOL)"]
        S_ROUTER["Server Router Markas Kodam(gRPC HTTP/2 + eBPF / NetFlow v9)"]
        S_SCADA["Panel PLC Trafo Gardu Listrik(Modbus TCP Port 502 / IEC 61850 / OPC-UA)"]
        S_VSAT["Modem Satelit Pos Perbatasan(SATCOM VSAT L-Band & Ku-Band Burst)"]
        S_IOT["Sensor Radio Pos Entikong & Kaltara(MQTT over TLS Port 8883)"]
        S_DB["Server Database Personel Kodam(Debezium PostgreSQL WAL CDC)"]
        S_OSINT["Crawler Patroli Siber Medsos(WebSocket Firehose / Webhook Push)"]
    end

    subgraph INGESTION_ENGINE["LAPISAN 2: BACKEND FASTAPI & MESIN OLAP (PORT 8088)"]
        API_INGEST["FastAPI Telemetry & Stream Router(/api/v1/telemetry/sources/{id}/stream)"]
        MASKING["Zero-PII Masking & SHA-256 Hasher(Sensor Data Pribadi & Segel Bukti)"]
        DUCKDB[("DuckDB In-Memory OLAP(Tabel: data_sources, cyber_telemetry, cognitive_telemetry)")]
        CLICKHOUSE[("ClickHouse Columnar Store(Arsip Telemetri Skala Nasional)")]
        CORRELATOR["Temporal Correlation SQL Engine(JOIN Cyber & Social WHERE Delta <= 1800s)"]
    end

    subgraph GRAPH_AND_AI["LAPISAN 3: PALANTIR ONTOLOGY GRAPH & 5 AGEN AI"]
        GRAPH_SVC["Property Graph Service(Nodes: ThreatActor, CyberEvent, TargetAsset, SocialCluster)"]
        QDRANT[("Qdrant Vector Knowledge Base(Doktrin & SOP Pertahanan Siber TNI AD)")]
        AG1["Agen 1: Cyber Triager(Gemini 1.5 Pro)"]
        AG2["Agen 2: Cognitive Analyst(Gemini 1.5 Pro)"]
        AG3["Agen 3: Threat Profiler MITRE(Gemini 1.5 Pro)"]
        AG4["Agen 4: Incident Commander(Claude 3.5 Sonnet)"]
        AG5["Agen 5: Military SITREP Writer(Gemini 1.5 Pro)"]
    end

    subgraph ACTION_DISPATCH["LAPISAN 4: EKSEKUSI KOMANDO (FROM DATA TO ACTION)"]
        DISPATCH_API["FastAPI Dispatch Engine(/api/v1/agents/dispatch-action)"]
        TG_GATEWAY["Live Telegram Bot API(api.telegram.org) & Radio Sanapati"]
        KILLSWITCH["Remote Device Lockdown(Update Status DuckDB -> TERISOLASI)"]
        WEBHOOK_OUT["External Webhook Push(SIEM Daerah / Discord / Slack)"]
    end

    S_ROUTER --> API_INGEST
    S_SCADA --> API_INGEST
    S_VSAT --> API_INGEST
    S_IOT --> API_INGEST
    S_DB --> API_INGEST
    S_OSINT --> API_INGEST

    API_INGEST --> MASKING
    MASKING --> DUCKDB
    MASKING --> CLICKHOUSE
    DUCKDB --> CORRELATOR
    CORRELATOR --> GRAPH_SVC

    DUCKDB --> AG1
    DUCKDB --> AG2
    AG1 --> AG3
    AG2 --> AG3
    QDRANT --> AG4
    AG3 --> AG4
    AG4 --> AG5

    AG4 --> DISPATCH_API
    DISPATCH_API --> TG_GATEWAY
    DISPATCH_API --> KILLSWITCH
    DISPATCH_API --> WEBHOOK_OUT
```

---

## LEVEL 4: Sequence Diagram Teknis Mendalam (Low-Level Engineering)

### 4.1 Sequence Diagram 1: Akuisisi Data Multi-Protokol & Streaming Real-Time (2.5 Detik)

```mermaid
sequenceDiagram
    autonumber
    actor Operator as Operator Pussiberad (Browser)
    participant UI as React Frontend (DataExplorerPage.tsx)
    participant API as FastAPI Backend (telemetry.py)
    participant DB as DuckDB Engine (telemetry_db.py)
    participant Sensor as Alat Fisik Daerah (PLC / Router / VSAT)

    Operator->>UI: Klik Sumber Data A (SRC-KODAM4-SCADA)
    UI->>UI: Tampilkan Konteks Asal-Usul Alat (getSourceHumanContext)
    
    loop Auto-Stream Polling Setiap 2.5 Detik
        UI->>API: GET /api/v1/telemetry/sources/SRC-KODAM4-SCADA/stream?live_tick=true
        API->>DB: get_data_source("SRC-KODAM4-SCADA")
        Sensor-->>DB: Paket Masuk (Modbus TCP Port 502 / gRPC / MQTT / VSAT)
        DB->>DB: generate_live_packet_for_source(source)
        DB->>DB: build_realistic_raw_payload() -> "[ICS-FRAME] func=0x05(WriteSingleCoil)..."
        DB->>DB: Hitung SHA-256 Hash & INSERT INTO cyber_telemetry
        DB-->>API: Return { source, cyber_events, cognitive_events }
        API-->>UI: HTTP 200 JSON (Paket Terbaru + Raw Protocol Frame)
        UI->>UI: explainCyberPacket() -> Terjemahkan alasan kenapa CRITICAL / HIGH
        UI-->>Operator: Render Baris Baru di Tabel Real-Time + Alasan Bahaya
    end
```

---

### 4.2 Sequence Diagram 2: Korelasi Waktu ($\Delta t = 12$ Detik), Graf Palantir & Investigasi 5 Agen AI

```mermaid
sequenceDiagram
    autonumber
    actor Commander as Komandan / Analis Siber
    participant UI as React Frontend (OntologyGraphView.tsx)
    participant API as FastAPI Backend (graph.py & agents.py)
    participant DB as DuckDB OLAP (telemetry_db.py)
    participant Gemini as Gemini 1.5 Pro (Triage & Profiling)
    participant Claude as Claude 3.5 Sonnet (Incident Commander)

    Commander->>UI: Buka Halaman 4 (#/korelasi-graf)
    UI->>API: GET /api/v1/graph/ontology
    API->>DB: find_potential_hybrid_correlations(time_window=30m)
    Note over DB: SQL JOIN cyber_telemetry & cognitive_telemetry<br/>WHERE target_sector SAMA<br/>AND ABS(timestamp_cyber - timestamp_medsos) <= 12 Detik
    DB-->>API: Return Pasangan Kejadian Terkorelasi (Confidence 94.2%)
    API-->>UI: Return Nodes (ThreatActor, CyberEvent, SocialCluster, TargetAsset) & Edges
    UI-->>Commander: Render Kanvas Graf SVG Presisi + Panel Bukti Forensik

    Commander->>UI: Klik Tombol "Investigasi AI"
    UI->>API: POST /api/v1/agents/investigate
    API->>DB: Ambil 30 Log Siber & 20 Log Medsos Terbaru
    
    par Analisis Paralel Domain Siber & Kognitif
        API->>Gemini: CyberTriager.analyze(recent_cyber)
        Gemini-->>API: Output Vektor Serangan & Severity
    and
        API->>Gemini: CognitiveAnalyst.analyze(recent_cognitive)
        Gemini-->>API: Output Skor Botnet (94%) & Klaster Disinformasi
    end

    API->>Gemini: ThreatProfiler.profile(cyber_triage, cognitive_triage)
    Gemini-->>API: Atribusi Aktor APT-STORM-0492 & Pemetaan MITRE ATT&CK

    API->>Claude: IncidentCommander.evaluate_and_command(triage, profile)
    Claude-->>API: Keputusan Postur SIAGA-1, Strategi Mitigasi & Aturan Blokir

    API->>Gemini: SitrepWriter.generate_sitrep(commander_decision)
    Gemini-->>API: Dokumen Resmi SITREP Militer TNI AD
    API-->>UI: HTTP 200 JSON (Keputusan Komando & SITREP Lengkap)
    UI-->>Commander: Arahkan ke Halaman 5 (#/meja-komando)
```

---

### 4.3 Sequence Diagram 3: Eksekusi Tindakan Nyata ke Wilayah (*From Data to Action*)

```mermaid
sequenceDiagram
    autonumber
    actor Commander as Komandan Pussiberad
    participant UI as React Frontend (ActionDesk.tsx)
    participant API as FastAPI Dispatch (agents.py)
    participant DB as DuckDB (telemetry_db.py)
    participant TG as Telegram Bot API / Gateway Wilayah
    participant Device as Alat Fisik Kodam (Router / PLC Gardu)

    Note over Commander,Device: SKENARIO A: Kirim Peringatan Darurat ke Telegram Piket Siber Kodam
    Commander->>UI: Pilih Wilayah (Kodam IV) & Klik "Kirim Alert ke Telegram"
    UI->>API: POST /api/v1/agents/dispatch-action { action_type: "TELEGRAM_ALERT" }
    alt Token Bot Telegram Asli Diisi
        API->>TG: POST https://api.telegram.org/bot{token}/sendMessage
        TG-->>API: HTTP 200 OK (Pesan Masuk ke HP Piket Wilayah)
    else Mode Default Gateway Komando
        API->>TG: Kirim via Gateway Bot Telegram & Radio Sanapati Pussiberad
        TG-->>API: ACK 200 OK (Terkirim ke Grup Piket Wilayah)
    end
    API->>API: Buat Nomor Resi Berita Acara (ACT-TNI-XXXX) & Simpan ke Audit Log
    API-->>UI: Return Receipt JSON (Status: TERKIRIM 200 OK)
    UI-->>Commander: Update Tabel Berita Acara & Tampilkan Notifikasi Sukses

    Note over Commander,Device: SKENARIO B: Isolasi Darurat Alat Fisik yang Sedang Diserang (Kill-Switch)
    Commander->>UI: Klik Tombol "Isolasi Darurat" pada Alat [SRC-KODAM4-RTR]
    UI->>API: POST /api/v1/agents/dispatch-action { action_type: "ISOLATE_SOURCE", target_source_id: "SRC-KODAM4-RTR" }
    API->>DB: update_data_source("SRC-KODAM4-RTR", { status: "TERISOLASI" })
    DB-->>API: Status Alat di Database Berubah Menjadi "TERISOLASI"
    API->>Device: Instruksi Putus Koneksi Eksternal (Lockdown)
    API->>API: Catat Resi Berita Acara Isolasi ke Audit Log
    API-->>UI: Return Receipt JSON (Status: ALAT BERHASIL DIISOLASI)
    UI-->>Commander: Badge Alat Berubah Menjadi "TERISOLASI (LOCKDOWN)" di Semua Halaman
```
