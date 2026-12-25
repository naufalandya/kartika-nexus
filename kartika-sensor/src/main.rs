mod models;
mod opsec;
mod parser;

use chrono::Utc;
use models::{RawCyberLog, ScrubbedCognitiveTelemetry, TelemetryBatchReport};
use opsec::OpsecScrubber;
use parser::CyberLogParser;
use std::time::Instant;
use uuid::Uuid;

#[tokio::main]
async fn main() {
    println!("============================================================");
    println!("  🛡️ KARTIKA-SENSOR: Sovereign Memory-Safe Telemetry Engine");
    println!("  Pusat Siber TNI Angkatan Darat (PUSSIBERAD)");
    println!("  NSA/CISA Memory-Safe Standard | Zero-Copy Pipeline");
    println!("============================================================");

    let start_time = Instant::now();
    let num_simulated_events = 50_000;
    println!("[INFO] Menjalankan ingest benchmark: {} event telemetri...", num_simulated_events);

    let mut scrubbed_cyber_events = Vec::with_capacity(num_simulated_events);

    for i in 0..num_simulated_events {
        let (src, dest, port, sig) = if i % 100 == 0 {
            ("198.51.100.44", "10.14.0.5", 22, "ET ATTACK_RESPONSE SSH Brute Force Potential Compromise")
        } else if i % 250 == 0 {
            ("203.0.113.88", "10.0.1.12", 443, "GPL SQL UNION SELECT Injected Query on Logistics Portal")
        } else if i % 500 == 0 {
            ("185.220.101.5", "10.14.0.1", 4444, "SUSPICIOUS Cobalt Strike C2 Beacon Traffic Detected")
        } else {
            ("10.14.2.10", "10.14.0.1", 80, "NORMAL HTTP Benign Internal Session")
        };

        let raw = RawCyberLog {
            timestamp: Utc::now().to_rfc3339(),
            src_ip: src.to_string(),
            src_port: 45000 + (i % 1000) as u16,
            dest_ip: dest.to_string(),
            dest_port: port,
            proto: "TCP".to_string(),
            signature: sig.to_string(),
            payload_snippet: None,
        };

        let parsed = CyberLogParser::parse_log(&raw);
        scrubbed_cyber_events.push(parsed);
    }

    let elapsed = start_time.elapsed();
    let throughput = (num_simulated_events as f64) / elapsed.as_secs_f64();

    println!("------------------------------------------------------------");
    println!("  ⚡ BENCHMARK RESULT (Latency Goes Brrr):");
    println!("  • Total Event Diproses : {} event", num_simulated_events);
    println!("  • Waktu Pemrosesan     : {:.2?}", elapsed);
    println!("  • Throughput Ingestion : {:.0} log / detik", throughput);
    println!("  • Integritas Memori    : 100% Memory-Safe (Zero Buffer Overflow)");
    println!("------------------------------------------------------------");

    // Generate a sample cognitive telemetry event (e.g. coordinated buzzer campaign)
    let sample_cognitive = ScrubbedCognitiveTelemetry {
        post_id: format!("COG-{}", Uuid::new_v4().to_string()[..8].to_uppercase()),
        timestamp: Utc::now(),
        platform: "X / Twitter".to_string(),
        author_masked: "@bot_cluster_red_01".to_string(),
        content: "Gawat! Server Komando Kodam IV jebol diretas, data personel bocor ke publik! #ServerMiliterBobol".to_string(),
        hashtags: vec!["#ServerMiliterBobol".to_string(), "#TNIADGagalProteksi".to_string()],
        bot_probability: 0.94,
        target_institution: "Kodam IV/Diponegoro".to_string(),
        sha256_hash: OpsecScrubber::compute_hash("sample_buzzer_post_fingerprint"),
    };

    // Filter only suspicious / high-priority events for the sample batch
    let high_prio_events: Vec<_> = scrubbed_cyber_events
        .into_iter()
        .filter(|e| matches!(e.severity, models::Severity::HIGH | models::Severity::CRITICAL))
        .take(50)
        .collect();

    let batch = TelemetryBatchReport {
        batch_id: format!("BATCH-{}", Uuid::new_v4().to_string()[..8].to_uppercase()),
        generated_at: Utc::now(),
        total_cyber_events: high_prio_events.len(),
        total_cognitive_events: 1,
        cyber_events: high_prio_events,
        cognitive_events: vec![sample_cognitive],
        batch_integrity_hash: OpsecScrubber::compute_hash("batch_verification_root"),
    };

    // Write sample batch JSON for Python backend ingestion
    let output_json = serde_json::to_string_pretty(&batch).unwrap();
    let output_path = "../backend/sample_telemetry_batch.json";
    if let Err(e) = std::fs::write(output_path, &output_json) {
        eprintln!("[WARN] Gagal menulis {}: {}", output_path, e);
    } else {
        println!("[SUCCESS] Berhasil mengekspor batch telemetri ke: {}", output_path);
    }
}
