use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum Severity {
    INFO,
    LOW,
    MEDIUM,
    HIGH,
    CRITICAL,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum AttackType {
    PortScan,
    BruteForceSSH,
    SqlInjection,
    DdosSynFlood,
    C2Beaconing,
    MalwarePayload,
    NormalTraffic,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RawCyberLog {
    pub timestamp: String,
    pub src_ip: String,
    pub src_port: u16,
    pub dest_ip: String,
    pub dest_port: u16,
    pub proto: String,
    pub signature: String,
    pub payload_snippet: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScrubbedCyberTelemetry {
    pub event_id: String,
    pub timestamp: DateTime<Utc>,
    pub source_ip: String,
    pub target_asset_masked: String,
    pub target_sector: String,
    pub dest_port: u16,
    pub attack_type: AttackType,
    pub severity: Severity,
    pub signature: String,
    pub sha256_hash: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScrubbedCognitiveTelemetry {
    pub post_id: String,
    pub timestamp: DateTime<Utc>,
    pub platform: String,
    pub author_masked: String,
    pub content: String,
    pub hashtags: Vec<String>,
    pub bot_probability: f32,
    pub target_institution: String,
    pub sha256_hash: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TelemetryBatchReport {
    pub batch_id: String,
    pub generated_at: DateTime<Utc>,
    pub total_cyber_events: usize,
    pub total_cognitive_events: usize,
    pub cyber_events: Vec<ScrubbedCyberTelemetry>,
    pub cognitive_events: Vec<ScrubbedCognitiveTelemetry>,
    pub batch_integrity_hash: String,
}
