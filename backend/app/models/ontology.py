from datetime import datetime, timezone
from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field

class SeverityLevel(str, Enum):
    INFO = "INFO"
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class AttackType(str, Enum):
    PORT_SCAN = "PortScan"
    BRUTE_FORCE_SSH = "BruteForceSSH"
    SQL_INJECTION = "SqlInjection"
    DDOS_SYN_FLOOD = "DdosSynFlood"
    C2_BEACONING = "C2Beaconing"
    MALWARE_PAYLOAD = "MalwarePayload"
    NORMAL = "NormalTraffic"

class CyberAlert(BaseModel):
    event_id: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    source_ip: str
    target_asset_masked: str
    target_sector: str
    dest_port: int
    attack_type: AttackType
    severity: SeverityLevel
    signature: str
    sha256_hash: str

class SocialPost(BaseModel):
    post_id: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    platform: str
    author_masked: str
    content: str
    hashtags: List[str] = []
    bot_probability: float
    target_institution: str
    sha256_hash: str

class ThreatActor(BaseModel):
    actor_id: str
    name: str
    origin_country: str
    known_ttp: List[str]
    target_sectors: List[str]

class HybridIncident(BaseModel):
    incident_id: str
    title: str
    status: str = "OPEN" # OPEN, MITIGATING, RESOLVED
    cyber_alert_ids: List[str]
    social_post_ids: List[str]
    hybrid_threat_score: float # 0.0 to 1.0 (HTI)
    target_sector: str
    threat_actor: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ActiveDefenseMitigation(BaseModel):
    action_id: str
    incident_id: str
    firewall_iptables_script: str
    suricata_rule: str
    sigma_rule_yaml: str
    clarification_factsheet: str
    generated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WebServerStatus(BaseModel):
    server_id: str
    domain: str
    agency_name: str
    category: str
    ip_address: str
    status: str
    http_code: int
    latency_ms: int
    integrity_checksum: str
    last_checked: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    recent_incident: Optional[str] = None

class SentimentMetric(BaseModel):
    overall_sentiment: str
    positive_pct: float
    neutral_pct: float
    warning_pct: float
    negative_pct: float
    bot_percentage: float
    organic_percentage: float
    trending_hashtags: List[dict]
