use crate::models::{AttackType, RawCyberLog, ScrubbedCyberTelemetry, Severity};
use crate::opsec::OpsecScrubber;
use chrono::Utc;
use uuid::Uuid;

pub struct CyberLogParser;

impl CyberLogParser {
    pub fn parse_log(raw: &RawCyberLog) -> ScrubbedCyberTelemetry {
        let (masked_target, sector) = OpsecScrubber::mask_ip(&raw.dest_ip);

        // Classify attack type based on port and signature
        let (attack_type, severity) = match (raw.dest_port, raw.signature.as_str()) {
            (22, s) if s.contains("Brute Force") || s.contains("Failed Password") => {
                (AttackType::BruteForceSSH, Severity::HIGH)
            }
            (80, s) | (443, s) if s.contains("UNION SELECT") || s.contains("SQLi") => {
                (AttackType::SqlInjection, Severity::CRITICAL)
            }
            (_, s) if s.contains("SYN Flood") || s.contains("DDoS") => {
                (AttackType::DdosSynFlood, Severity::CRITICAL)
            }
            (4444, _) | (8080, _) | (9001, _) if raw.signature.contains("C2") || raw.signature.contains("Beacon") => {
                (AttackType::C2Beaconing, Severity::CRITICAL)
            }
            (_, s) if s.contains("Nmap") || s.contains("Port Scan") => {
                (AttackType::PortScan, Severity::MEDIUM)
            }
            _ => (AttackType::NormalTraffic, Severity::INFO),
        };

        let raw_fingerprint = format!(
            "{}:{}-{}:{}-{}",
            raw.src_ip, raw.src_port, raw.dest_ip, raw.dest_port, raw.signature
        );
        let sha256 = OpsecScrubber::compute_hash(&raw_fingerprint);

        ScrubbedCyberTelemetry {
            event_id: format!("CYB-{}", Uuid::new_v4().to_string()[..8].to_uppercase()),
            timestamp: Utc::now(),
            source_ip: raw.src_ip.clone(),
            target_asset_masked: masked_target,
            target_sector: sector,
            dest_port: raw.dest_port,
            attack_type,
            severity,
            signature: raw.signature.clone(),
            sha256_hash: sha256,
        }
    }
}
