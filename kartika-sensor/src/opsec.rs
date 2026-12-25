use sha2::{Digest, Sha256};

pub struct OpsecScrubber;

impl OpsecScrubber {
    /// Mask internal classified military IPs into safe deterministic asset identifiers
    pub fn mask_ip(ip: &str) -> (String, String) {
        if ip.starts_with("10.14.") {
            ("[ASSET_KODAM_IV_DIPONEGORO_GW]".to_string(), "Kodam IV/Diponegoro".to_string())
        } else if ip.starts_with("10.1.") {
            ("[ASSET_KODAM_I_BUKITBARISAN_GW]".to_string(), "Kodam I/Bukit Barisan".to_string())
        } else if ip.starts_with("10.0.") {
            ("[ASSET_PUSSIBERAD_HQ_DATACENTER]".to_string(), "Mabes Pussiberad".to_string())
        } else if ip.starts_with("10.5.") {
            ("[ASSET_KODAM_JAYA_COMMAND_GW]".to_string(), "Kodam Jaya".to_string())
        } else if ip.starts_with("10.") || ip.starts_with("172.16.") || ip.starts_with("192.168.") {
            ("[ASSET_TACTICAL_INTERNAL_NODE]".to_string(), "Jaringan Taktis Internal".to_string())
        } else {
            (ip.to_string(), "Zona Publik / Luar".to_string())
        }
    }

    /// Compute cryptographic SHA-256 hash for tamper evidence
    pub fn compute_hash(data: &str) -> String {
        let mut hasher = Sha256::new();
        hasher.update(data.as_bytes());
        format!("{:x}", hasher.finalize())
    }
}
