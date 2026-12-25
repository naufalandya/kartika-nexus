# Kartika Nexus — Cyber-Cognitive Telemetry & Threat Correlation Platform

Open-source, air-gap-ready cyber telemetry and threat-correlation platform designed to unify network security operations (SOC) with coordinated disinformation/cognitive threat analysis into a single operational picture.

## System Architecture

```text
┌───────────────────────────┐     ┌────────────────────────────────────────┐
│  kartika-sensor (Rust)    │────►│  OLAP Telemetry Store (ClickHouse /    │
│  High-throughput log &    │     │  DuckDB) — Suricata & Syslog analytics │
│  packet event ingestion   │     └───────────────────┬────────────────────┘
└───────────────────────────┘                         │
                                                      ▼
┌───────────────────────────┐     ┌────────────────────────────────────────┐
│  Tactical Web Console     │◄───►│  FastAPI Correlation Backend           │
│  React + TypeScript       │     │  • Graph ontology correlation (Kuzu)   │
│  Incident triage & graph  │     │  • Vector playbook retrieval (Qdrant)  │
└───────────────────────────┘     │  • Automated triage & containment APIs │
                                  └────────────────────────────────────────┘
```

### Core Components

- **Edge Telemetry Sensor (`kartika-sensor/`):** Memory-safe Rust ingestion daemon built for high-throughput Suricata/Syslog event parsing and forwarding.
- **Telemetry Storage & Correlation (`backend/`):** Python FastAPI service integrating columnar OLAP queries (ClickHouse / DuckDB), property-graph entity correlation (Kuzu) linking infrastructure alerts with coordinated social-campaign indicators, and Qdrant vector retrieval for incident playbooks.
- **Operations Console (`frontend/`):** React + TypeScript interface featuring live incident timelines, entity relationship graphs, alert triage, and response workflows.

> **Note on Telemetry Data:** All IP addresses, hostnames, and attack scenarios inside `backend/app/generators/` and `frontend/src/lib/demo.ts` are synthetic simulation fixtures used for local testing and demonstrations.

## Repository Layout

```text
.
├── kartika-sensor/   # Rust high-throughput telemetry ingestion sensor
├── backend/          # FastAPI correlation API, synthetic threat generators & graph/vector adapters
├── frontend/         # React + TypeScript tactical operations web console
├── scripts/          # Local setup and infrastructure helper scripts
├── docs/             # System architecture and operational design docs
└── DEPLOY.md         # Container & self-hosted deployment guide
```

## Quickstart

### 1. Backend API

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8088 --reload
```

### 2. Frontend Console

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

### 3. Rust Telemetry Sensor (Optional)

```bash
cd kartika-sensor
cargo build --release
```

### 4. Infrastructure Services (Optional for Full Mode)

- **ClickHouse OLAP:** `http://127.0.0.1:8123`
- **Qdrant Vector DB:** `http://127.0.0.1:6333`
