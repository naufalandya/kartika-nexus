import pytest
import os
import json
from app.models.ontology import CyberAlert, SocialPost, SeverityLevel, AttackType
from app.services.telemetry_db import TelemetryDatabase
from app.generators.cyber import generate_mock_cyber_alert
from app.generators.cognitive import generate_mock_cognitive_post

def test_cyber_model_validation():
    alert = generate_mock_cyber_alert(force_sector="Kodam IV/Diponegoro")
    assert alert.event_id.startswith("CYB-")
    assert alert.target_sector == "Kodam IV/Diponegoro"
    assert len(alert.sha256_hash) == 64
    assert alert.severity in [SeverityLevel.HIGH, SeverityLevel.CRITICAL, SeverityLevel.MEDIUM]

def test_cognitive_model_validation():
    post = generate_mock_cognitive_post(force_target="Kodam IV/Diponegoro")
    assert post.post_id.startswith("COG-")
    assert post.target_institution == "Kodam IV/Diponegoro"
    assert post.bot_probability >= 0.80
    assert len(post.hashtags) > 0
    assert len(post.sha256_hash) == 64

def test_duckdb_storage_and_queries():
    db = TelemetryDatabase(db_path=":memory:")
    
    # Insert alerts
    for _ in range(5):
        db.insert_cyber_alert(generate_mock_cyber_alert(force_sector="Kodam Jaya"))
    for _ in range(3):
        db.insert_social_post(generate_mock_cognitive_post(force_target="Kodam Jaya"))
        
    recent_cyber = db.get_recent_cyber_alerts(limit=10)
    recent_cog = db.get_recent_cognitive_posts(limit=10)
    
    assert len(recent_cyber) == 5
    assert len(recent_cog) == 3
    
    summary = db.get_sector_threat_summary()
    assert len(summary) >= 1
    assert summary[0]["target_sector"] == "Kodam Jaya"
    assert summary[0]["total_events"] == 5

def test_hybrid_temporal_correlation():
    db = TelemetryDatabase(db_path=":memory:")
    target = "Kodam IV/Diponegoro"
    
    # Coordinated attack injection
    alert = generate_mock_cyber_alert(force_sector=target)
    post = generate_mock_cognitive_post(force_target=target)
    
    db.insert_cyber_alert(alert)
    db.insert_social_post(post)
    
    correlations = db.find_potential_hybrid_correlations(time_window_minutes=30)
    assert len(correlations) >= 1
    assert correlations[0]["target_sector"] == target
    assert correlations[0]["delta_seconds"] <= 10.0
