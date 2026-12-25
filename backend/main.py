import json
import os
import sys

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.telemetry import router as telemetry_router
from app.api.agents import router as agents_router
from app.api.graph import router as graph_router
from app.api.sentiment import router as sentiment_router
from app.api.webservers import router as webservers_router
from app.services.telemetry_db import telemetry_db
from app.models.ontology import CyberAlert, SocialPost

app = FastAPI(
    title="KARTIKA NEXUS C5ISR",
    description="Sovereign Cyber-Cognitive Defense Operating System for PUSSIBERAD TNI AD",
    version="1.0.0"
)

# Enable CORS for tactical light web UI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(telemetry_router)
app.include_router(agents_router)
app.include_router(graph_router)
app.include_router(sentiment_router)
app.include_router(webservers_router)

@app.on_event("startup")
def startup_event():
    print("============================================================")
    print("  🛡️ KARTIKA NEXUS: Starting Tactical Defense Backend")
    print("  Pusat Siber TNI Angkatan Darat (PUSSIBERAD)")
    print("  DuckDB Columnar Engine Initialized | Telemetry Ready")
    print("============================================================")

    # Automatically load Rust sensor batch if available
    batch_file = "sample_telemetry_batch.json"
    if os.path.exists(batch_file):
        try:
            with open(batch_file, "r") as f:
                data = json.load(f)
                cyber_events = data.get("cyber_events", [])
                cognitive_events = data.get("cognitive_events", [])
                
                for c in cyber_events:
                    telemetry_db.insert_cyber_alert(CyberAlert(**c))
                for s in cognitive_events:
                    telemetry_db.insert_social_post(SocialPost(**s))
                    
                print(f"[STARTUP] Berhasil memuat telemetri dari Rust sensor: {len(cyber_events)} siber, {len(cognitive_events)} kognitif.")
        except Exception as e:
            print(f"[STARTUP WARN] Gagal membaca batch: {e}")

    # Seed multi-Kodam baseline telemetry across Indonesia so all regions have live packets
    try:
        from app.generators.cyber import generate_mock_cyber_alert, SECTORS
        from app.generators.cognitive import generate_mock_cognitive_post
        for sec in SECTORS:
            for _ in range(2):
                telemetry_db.insert_cyber_alert(generate_mock_cyber_alert(force_sector=sec))
            telemetry_db.insert_social_post(generate_mock_cognitive_post(force_target=sec))
    except Exception as e:
        print(f"[STARTUP WARN] Gagal seed multi-kodam: {e}")

@app.get("/health")
def health_check():
    return {
        "status": "OPERATIONAL",
        "system": "KARTIKA NEXUS C5ISR",
        "national_defense_posture": "SIAGA 2 - WASPADA HIBRIDA",
        "engine": "DuckDB Columnar Ingestor + Rust Sensor"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8088, reload=True)
