from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import Dict, List, Optional
from pydantic import BaseModel
from ..services.telemetry_db import telemetry_db
from ..generators.cyber import generate_mock_cyber_alert
from ..generators.cognitive import generate_mock_cognitive_post
from ..models.ontology import CyberAlert, SocialPost

router = APIRouter(prefix="/api/v1/telemetry", tags=["telemetry"])

class SimulationRequest(BaseModel):
    target_sector: str = "Kodam IV/Diponegoro"
    num_cyber_attacks: int = 5
    num_cognitive_posts: int = 4

class DataSourcePayload(BaseModel):
    source_id: Optional[str] = None
    name: str
    category: str = "JARINGAN_ROUTER"
    wilayah_kodam: str = "Kodam IV/Diponegoro"
    provinsi_kota: str = "Semarang, Jawa Tengah"
    ip_endpoint: str = "10.44.1.1:50051"
    acquisition_method: str = "Agent Rust gRPC Stream"
    protocol: str = "gRPC HTTP/2 + Suricata EVE JSON"
    status: str = "AKTIF"
    latency_ms: int = 15
    throughput_pps: int = 120
    description: str = "Sensor telemetri lapangan KARTIKA NEXUS."

@router.get("/sources")
def list_sources(
    wilayah: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None
):
    # Tick real-time packets across active Indonesia sources so stream counters are continuously live
    telemetry_db.tick_realtime_across_indonesia(num_sources=2)
    return telemetry_db.list_data_sources(wilayah=wilayah, category=category, search=search)

@router.get("/sources/{source_id}")
def get_source_detail(source_id: str):
    src = telemetry_db.get_data_source(source_id)
    if not src:
        raise HTTPException(status_code=404, detail="Sumber data tidak ditemukan")
    return src

@router.post("/sources")
def create_source(payload: DataSourcePayload):
    data = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
    created = telemetry_db.create_data_source(data)
    return created

@router.put("/sources/{source_id}")
def update_source(source_id: str, payload: DataSourcePayload):
    data = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
    updated = telemetry_db.update_data_source(source_id, data)
    if not updated:
        raise HTTPException(status_code=404, detail="Sumber data tidak ditemukan")
    return updated

@router.delete("/sources/{source_id}")
def delete_source(source_id: str):
    ok = telemetry_db.delete_data_source(source_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Sumber data tidak ditemukan")
    return {"status": "DELETED", "source_id": source_id}

@router.get("/sources/{source_id}/stream")
def get_source_live_stream(source_id: str, limit: int = 35, live_tick: bool = True):
    """
    Returns live incoming telemetry specifically for a given data source (Source A, Source B, etc.).
    Automatically ticks a fresh protocol packet if the source is AKTIF so real-time streaming is continuous.
    """
    src = telemetry_db.get_data_source(source_id)
    if not src:
        raise HTTPException(status_code=404, detail="Sumber data tidak ditemukan")

    if live_tick and src.get("status") == "AKTIF":
        telemetry_db.generate_live_packet_for_source(src)

    wilayah = src["wilayah_kodam"]
    cyber = telemetry_db.get_recent_cyber_alerts(limit=limit, wilayah=wilayah, source_id=source_id)
    cognitive = telemetry_db.get_recent_cognitive_posts(limit=limit, wilayah=wilayah)

    if len(cyber) == 0:
        for _ in range(4):
            telemetry_db.generate_live_packet_for_source(src)
        cyber = telemetry_db.get_recent_cyber_alerts(limit=limit, wilayah=wilayah, source_id=source_id)

    if len(cognitive) == 0:
        for _ in range(3):
            telemetry_db.insert_social_post(generate_mock_cognitive_post(force_target=wilayah))
        cognitive = telemetry_db.get_recent_cognitive_posts(limit=limit, wilayah=wilayah)

    # Refresh source packet count
    src = telemetry_db.get_data_source(source_id)
    return {
        "source": src,
        "cyber_events": cyber,
        "cognitive_events": cognitive
    }

@router.post("/sources/{source_id}/pull")
def pull_new_packets_for_source(source_id: str):
    """
    Simulates pulling a burst of fresh live telemetry packets directly from the specified source.
    """
    src = telemetry_db.get_data_source(source_id)
    if not src:
        raise HTTPException(status_code=404, detail="Sumber data tidak ditemukan")

    for _ in range(4):
        telemetry_db.generate_live_packet_for_source(src)

    return {
        "status": "PACKETS_PULLED",
        "source_id": source_id,
        "wilayah": src["wilayah_kodam"]
    }

@router.get("/cyber/latest")
def get_latest_cyber(limit: int = 50, wilayah: Optional[str] = None):
    return telemetry_db.get_recent_cyber_alerts(limit=limit, wilayah=wilayah)

@router.get("/cognitive/latest")
def get_latest_cognitive(limit: int = 50, wilayah: Optional[str] = None):
    return telemetry_db.get_recent_cognitive_posts(limit=limit, wilayah=wilayah)

@router.get("/sectors")
def get_sector_summary():
    return telemetry_db.get_sector_threat_summary()

@router.get("/correlations/candidates")
def get_correlation_candidates(window_minutes: int = 30):
    return telemetry_db.find_potential_hybrid_correlations(time_window_minutes=window_minutes)

@router.post("/simulation/inject")
def inject_simulation_scenario(req: SimulationRequest):
    """
    Simulates a synchronized hybrid attack:
    1. Injects severe cyber attacks targeting the selected military command (or nationwide across all Kodams).
    2. Simultaneously injects coordinated buzzer disinformation on social media.
    """
    injected_cyber = []
    injected_cognitive = []

    is_national = req.target_sector in ("NASIONAL", "Seluruh Indonesia (15 Kodam)")
    national_targets = [
        "Kodam IV/Diponegoro",
        "Kodam Jaya",
        "Kodam VI/Mulawarman",
        "Kodam I/Bukit Barisan",
        "Kodam V/Brawijaya",
        "Kodam XIV/Hasanuddin",
        "Kodam XVII/Cenderawasih",
        "Mabes Pussiberad"
    ]

    if is_national:
        for sector_name in national_targets:
            alert = generate_mock_cyber_alert(force_sector=sector_name)
            telemetry_db.insert_cyber_alert(alert)
            injected_cyber.append(alert)
            post = generate_mock_cognitive_post(force_target=sector_name)
            telemetry_db.insert_social_post(post)
            injected_cognitive.append(post)
    else:
        for _ in range(req.num_cyber_attacks):
            alert = generate_mock_cyber_alert(force_sector=req.target_sector)
            telemetry_db.insert_cyber_alert(alert)
            injected_cyber.append(alert)

        for _ in range(req.num_cognitive_posts):
            post = generate_mock_cognitive_post(force_target=req.target_sector)
            telemetry_db.insert_social_post(post)
            injected_cognitive.append(post)

    candidates = telemetry_db.find_potential_hybrid_correlations()

    return {
        "status": "SCENARIO_INJECTED",
        "target_sector": req.target_sector,
        "cyber_attacks_injected": len(injected_cyber),
        "cognitive_posts_injected": len(injected_cognitive),
        "correlation_candidates_found": len(candidates)
    }

@router.post("/sensor/ingest_batch")
def ingest_sensor_batch(batch: Dict):
    """
    Ingests verified telemetry batch exported by the Rust kartika-sensor engine.
    """
    cyber_events = batch.get("cyber_events", [])
    cognitive_events = batch.get("cognitive_events", [])

    for c in cyber_events:
        try:
            alert = CyberAlert(**c)
            telemetry_db.insert_cyber_alert(alert)
        except Exception as e:
            continue

    for s in cognitive_events:
        try:
            post = SocialPost(**s)
            telemetry_db.insert_social_post(post)
        except Exception as e:
            continue

    return {
        "status": "BATCH_INGESTED",
        "cyber_count": len(cyber_events),
        "cognitive_count": len(cognitive_events)
    }

@router.get("/storage-status")
def get_storage_engine_status():
    """
    Returns live health, latency, and counts across the 4-layer storage architecture:
    1. ClickHouse Distributed OLAP (WSL Container / Cloud)
    2. DuckDB Vectorized In-Memory OLAP
    3. Qdrant Semantic Vector Database
    4. Palantir-Style In-Memory Graph Engine
    """
    import time
    from ..services.clickhouse_service import clickhouse_service
    from ..services.qdrant_store import qdrant_service
    from ..services.graph_service import defense_graph

    # Measure ClickHouse latency
    ch_status = clickhouse_service.get_status()
    ch_latency_ms = 0.0
    if ch_status.get("connected"):
        t0 = time.perf_counter()
        clickhouse_service.query("SELECT 1")
        ch_latency_ms = round((time.perf_counter() - t0) * 1000, 2)

    # DuckDB stats
    duck_cyber = telemetry_db.conn.execute("SELECT count(*) FROM cyber_telemetry").fetchone()[0]
    duck_cog = telemetry_db.conn.execute("SELECT count(*) FROM cognitive_telemetry").fetchone()[0]

    # Graph stats
    graph_stats = defense_graph.get_ontology_graph()

    return {
        "primary_olap": {
            "engine": "ClickHouse (Columnar Massively Parallel Processing)",
            "connected": ch_status.get("connected", False),
            "version": ch_status.get("version"),
            "latency_ms": ch_latency_ms,
            "cyber_rows": ch_status.get("cyber_rows", 0),
            "cognitive_rows": ch_status.get("cognitive_rows", 0),
            "status_text": ch_status.get("status_text")
        },
        "embedded_olap": {
            "engine": "DuckDB (Vectorized Execution Engine)",
            "connected": True,
            "cyber_rows": duck_cyber,
            "cognitive_rows": duck_cog,
            "status_text": "Active (Zero-Network In-Memory Fallback)"
        },
        "vector_db": {
            "engine": "Qdrant Vector Database",
            "connected": qdrant_service.is_connected,
            "status_text": "Live (Port 6333)" if qdrant_service.is_connected else "Local Fallback"
        },
        "graph_engine": {
            "engine": "Palantir-Style C5ISR Graph (Kùzu / NetworkX)",
            "nodes_count": len(graph_stats.get("nodes", [])),
            "edges_count": len(graph_stats.get("edges", [])),
            "status_text": "Active Correlation"
        }
    }

@router.post("/clickhouse/benchmark")
def run_clickhouse_benchmark():
    """
    Executes a high-speed analytical aggregation query directly against ClickHouse.
    """
    import time
    from ..services.clickhouse_service import clickhouse_service

    if not clickhouse_service.connected:
        return {"error": "ClickHouse not connected", "benchmark_ms": 0}

    t0 = time.perf_counter()
    res = clickhouse_service.query("""
        SELECT 
            target_sector,
            count() as total_events,
            countIf(severity IN ('HIGH', 'CRITICAL')) as critical_threats
        FROM cyber_telemetry
        GROUP BY target_sector
        ORDER BY critical_threats DESC
    """)
    duration_ms = round((time.perf_counter() - t0) * 1000, 3)

    return {
        "engine": "ClickHouse OLAP",
        "benchmark_query": "SELECT target_sector, count(), countIf(severity IN ('HIGH', 'CRITICAL')) FROM cyber_telemetry GROUP BY target_sector",
        "execution_time_ms": duration_ms,
        "results": res
    }

