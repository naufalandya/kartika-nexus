import pytest
from app.models.ontology import CyberAlert, SocialPost, SeverityLevel, AttackType
from app.services.telemetry_db import telemetry_db, TelemetryDatabase
from app.services.graph_service import defense_graph
from app.services.qdrant_store import qdrant_service
from app.generators.cyber import generate_mock_cyber_alert
from app.generators.cognitive import generate_mock_cognitive_post
from app.agents.cyber_triager import cyber_triager
from app.agents.cognitive_analyst import cognitive_analyst
from app.agents.threat_profiler import threat_profiler
from app.agents.incident_commander import incident_commander
from app.agents.sitrep_writer import sitrep_writer

# ==========================================
# AUDIT FASE 1: FOUNDATION, STORAGE & SCHEMAS
# ==========================================
def test_phase1_audit():
    # 1. Model Validation
    alert = generate_mock_cyber_alert(force_sector="Kodam IV/Diponegoro")
    post = generate_mock_cognitive_post(force_target="Kodam IV/Diponegoro")
    assert alert.event_id.startswith("CYB-")
    assert post.post_id.startswith("COG-")
    assert len(alert.sha256_hash) == 64
    assert len(post.sha256_hash) == 64

    # 2. DuckDB Ingestion & Analytics
    db = TelemetryDatabase(db_path=":memory:")
    for _ in range(10):
        db.insert_cyber_alert(generate_mock_cyber_alert(force_sector="Kodam Jaya"))
    for _ in range(5):
        db.insert_social_post(generate_mock_cognitive_post(force_target="Kodam Jaya"))

    summary = db.get_sector_threat_summary()
    assert len(summary) >= 1
    assert summary[0]["target_sector"] == "Kodam Jaya"
    assert summary[0]["total_events"] >= 10

# ==========================================
# AUDIT FASE 2: MULTI-AGENT AI ORCHESTRATION
# ==========================================
def test_phase2_audit():
    cyber_alerts = [generate_mock_cyber_alert(force_sector="Kodam IV/Diponegoro").model_dump() for _ in range(5)]
    cognitive_posts = [generate_mock_cognitive_post(force_target="Kodam IV/Diponegoro").model_dump() for _ in range(3)]

    # 1. Cyber Triager Agent
    cyber_triage = cyber_triager.analyze(cyber_alerts)
    assert "critical_alerts_count" in cyber_triage
    assert "top_attack_vectors" in cyber_triage

    # 2. Cognitive Analyst Agent
    cog_triage = cognitive_analyst.analyze(cognitive_posts)
    assert cog_triage["disinformation_campaign_detected"] is True
    assert cog_triage["coordinated_botnet_probability"] >= 0.80

    # 3. Threat Profiler Agent
    threat_profile = threat_profiler.profile(cyber_triage, cog_triage)
    assert "attributed_threat_actor" in threat_profile
    assert len(threat_profile["mitre_tactics"]) > 0

    # 4. Strategic Incident Commander (Claude)
    decision = incident_commander.evaluate_and_command(cyber_triage, cog_triage, threat_profile)
    assert "SIAGA" in decision["national_alert_posture"]
    assert decision["hybrid_threat_index"] >= 0.75
    assert "iptables" in decision["mitigation_rules"]["iptables_script"]
    assert "alert tcp" in decision["mitigation_rules"]["suricata_rule"]

    # 5. Military SITREP Writer
    sitrep = sitrep_writer.generate_sitrep(decision, cyber_triage, threat_profile)
    assert "PUSAT SIBER ANGKATAN DARAT" in sitrep
    assert "LAPORAN SITUASI (SITREP)" in sitrep

# ==========================================
# AUDIT FASE 3: CYBER-COGNITIVE FUSION & GRAPH
# ==========================================
def test_phase3_audit():
    # Populate alerts into global telemetry_db first
    for _ in range(5):
        telemetry_db.insert_cyber_alert(generate_mock_cyber_alert(force_sector="Kodam IV/Diponegoro"))
    for _ in range(3):
        telemetry_db.insert_social_post(generate_mock_cognitive_post(force_target="Kodam IV/Diponegoro"))

    # 1. Palantir Property Graph Service
    graph_data = defense_graph.get_ontology_graph()
    
    assert graph_data["total_nodes"] > 0
    assert graph_data["total_edges"] > 0
    
    node_types = set([n["type"] for n in graph_data["nodes"]])
    assert "ThreatActor" in node_types
    assert "CyberEvent" in node_types
    assert "TargetAsset" in node_types
    assert "SocialCluster" in node_types

    # 2. Qdrant Vector Knowledge Base
    sop_results = qdrant_service.search_sop("hybrid attack containment")
    assert len(sop_results) >= 1
    assert "action" in sop_results[0]

# ==========================================================
# AUDIT FASE 4: 15-KODAM INDONESIA DATA SOURCES CRUD & STREAM
# ==========================================================
def test_phase4_indonesia_crud_and_stream():
    db = TelemetryDatabase(db_path=":memory:")

    # 1. Verify all 20 initial Indonesia sources are seeded
    all_sources = db.list_data_sources()
    assert len(all_sources) >= 20

    # 2. Search by regional keyword (Papua & IKN)
    papua_sources = db.list_data_sources(search="Papua")
    assert len(papua_sources) >= 2

    ikn_sources = db.list_data_sources(wilayah="Kodam VI/Mulawarman")
    assert len(ikn_sources) >= 2

    # 3. Create (POST) new regional source
    new_src = db.create_data_source({
        "source_id": "SRC-TEST-PAPUA99",
        "name": "Radar Taktis Perbatasan Merauke",
        "category": "SATELIT_RADAR",
        "wilayah_kodam": "Kodam XVII/Cenderawasih",
        "provinsi_kota": "Merauke, Papua Selatan",
        "ip_endpoint": "10.177.9.9:502",
        "protocol": "SATCOM Telemetry",
        "status": "AKTIF",
        "description": "Sensor perbatasan timur Merauke."
    })
    assert new_src["source_id"] == "SRC-TEST-PAPUA99"
    assert new_src["provinsi_kota"] == "Merauke, Papua Selatan"

    # 4. Update (PUT) source
    updated = db.update_data_source("SRC-TEST-PAPUA99", {
        "name": "Radar Taktis Merauke v2",
        "status": "PEMELIHARAAN"
    })
    assert updated["name"] == "Radar Taktis Merauke v2"
    assert updated["status"] == "PEMELIHARAAN"

    # 5. Delete (DELETE) source
    deleted = db.delete_data_source("SRC-TEST-PAPUA99")
    assert deleted is True
    assert db.get_data_source("SRC-TEST-PAPUA99") is None


# ====================================================================
# AUDIT FASE 5: FROM DATA TO ACTION (TELEGRAM, ISOLASI ALAT, FIREWALL)
# ====================================================================
def test_phase5_operational_dispatch_actions():
    from app.api.agents import execute_command_dispatch, get_dispatch_history, DispatchActionRequest

    # 1. Telegram Alert Dispatch to Kodam
    res_tg = execute_command_dispatch(DispatchActionRequest(
        action_type="TELEGRAM_ALERT",
        target_wilayah="Kodam IV/Diponegoro",
        recipient_channel="@piket_siber_kodam4_bot"
    ))
    assert res_tg["receipt_id"].startswith("ACT-TNI-")
    assert "TERKIRIM" in res_tg["status"]

    # 2. Isolate Physical Source in Kodam (Mutates DuckDB status to TERISOLASI)
    res_iso = execute_command_dispatch(DispatchActionRequest(
        action_type="ISOLATE_SOURCE",
        target_wilayah="Kodam IV/Diponegoro",
        target_source_id="SRC-KODAM4-RTR"
    ))
    assert res_iso["status"] == "ALAT BERHASIL DIISOLASI"
    assert telemetry_db.get_data_source("SRC-KODAM4-RTR")["status"] == "TERISOLASI"

    # 3. Restore Physical Source back to AKTIF
    res_rest = execute_command_dispatch(DispatchActionRequest(
        action_type="RESTORE_SOURCE",
        target_wilayah="Kodam IV/Diponegoro",
        target_source_id="SRC-KODAM4-RTR"
    ))
    assert res_rest["status"] == "ALAT KEMBALI AKTIF"
    assert telemetry_db.get_data_source("SRC-KODAM4-RTR")["status"] == "AKTIF"

    # 4. Verify Dispatch Audit Trail
    history = get_dispatch_history()
    assert len(history) >= 5
