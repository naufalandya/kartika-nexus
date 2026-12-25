import uuid
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/v1/webservers", tags=["webservers"])

GOV_SERVERS = [
    {
        "server_id": "SRV-MIL-01",
        "domain": "pussiberad.mil.id",
        "agency_name": "Pusat Siber TNI Angkatan Darat",
        "category": "MILITER",
        "ip_address": "103.14.88.2",
        "status": "AMAN",
        "http_code": 200,
        "latency_ms": 12,
        "integrity_checksum": "9f83a21b44c8... [VALID]",
        "last_checked": "Baru saja",
        "cms_stack": "Alpine Linux + Hardened Nginx + Rust WAF",
        "active_threat": None
    },
    {
        "server_id": "SRV-MIL-02",
        "domain": "tniad.mil.id",
        "agency_name": "Markas Besar TNI Angkatan Darat",
        "category": "MILITER",
        "ip_address": "103.14.88.10",
        "status": "AMAN",
        "http_code": 200,
        "latency_ms": 18,
        "integrity_checksum": "7c12d890fa33... [VALID]",
        "last_checked": "Baru saja",
        "cms_stack": "Enterprise Nginx + TLS 1.3 Strict",
        "active_threat": None
    },
    {
        "server_id": "SRV-MIL-03",
        "domain": "kodam4.mil.id",
        "agency_name": "Komando Daerah Militer IV/Diponegoro",
        "category": "MILITER",
        "ip_address": "103.14.92.45",
        "status": "ANOMALI_DEFACE",
        "http_code": 403,
        "latency_ms": 34,
        "integrity_checksum": "e3b0c44298fc... [MISMATCH_INTERCEPTED]",
        "last_checked": "12 detik lalu",
        "cms_stack": "Apache 2.4 + Custom Portal",
        "active_threat": "Percobaan injeksi web deface & file upload arbitrary (dicegah WAF lokal)"
    },
    {
        "server_id": "SRV-GOV-01",
        "domain": "kemhan.go.id",
        "agency_name": "Kementerian Pertahanan RI",
        "category": "KEMENTERIAN",
        "ip_address": "103.28.114.5",
        "status": "AMAN",
        "http_code": 200,
        "latency_ms": 28,
        "integrity_checksum": "4d99c7162b88... [VALID]",
        "last_checked": "Baru saja",
        "cms_stack": "Hardened Linux Web Core",
        "active_threat": None
    },
    {
        "server_id": "SRV-GOV-02",
        "domain": "kemenkeu.go.id",
        "agency_name": "Kementerian Keuangan RI",
        "category": "KEMENTERIAN",
        "ip_address": "103.12.180.22",
        "status": "MITIGASI_WAF",
        "http_code": 200,
        "latency_ms": 25,
        "integrity_checksum": "21bb990c74de... [VALID]",
        "last_checked": "1 menit lalu",
        "cms_stack": "Cloudflare Gov Defense + Nginx Reverse Proxy",
        "active_threat": "Upaya SQL Injection terblokir di lapisan filtering"
    },
    {
        "server_id": "SRV-GOV-03",
        "domain": "bkn.go.id",
        "agency_name": "Badan Kepegawaian Negara",
        "category": "LEMBAGA",
        "ip_address": "103.55.37.19",
        "status": "AMAN",
        "http_code": 200,
        "latency_ms": 42,
        "integrity_checksum": "ab65c4019283... [VALID]",
        "last_checked": "Baru saja",
        "cms_stack": "Kubernetes Microservices Gateway",
        "active_threat": None
    },
    {
        "server_id": "SRV-GOV-04",
        "domain": "polri.go.id",
        "agency_name": "Kepolisian Negara Republik Indonesia",
        "category": "LEMBAGA",
        "ip_address": "103.111.20.1",
        "status": "AMAN",
        "http_code": 200,
        "latency_ms": 31,
        "integrity_checksum": "cc318029de41... [VALID]",
        "last_checked": "Baru saja",
        "cms_stack": "Nginx Enterprise Web Farm",
        "active_threat": None
    },
    {
        "server_id": "SRV-GOV-05",
        "domain": "kpu.go.id",
        "agency_name": "Komisi Pemilihan Umum RI",
        "category": "LEMBAGA",
        "ip_address": "103.10.60.100",
        "status": "AMAN",
        "http_code": 200,
        "latency_ms": 37,
        "integrity_checksum": "88ef21aa0019... [VALID]",
        "last_checked": "Baru saja",
        "cms_stack": "Anti-DDoS Shielded Edge",
        "active_threat": None
    },
    {
        "server_id": "SRV-GOV-06",
        "domain": "kominfo.go.id",
        "agency_name": "Kementerian Komunikasi dan Informatika",
        "category": "KEMENTERIAN",
        "ip_address": "103.247.110.15",
        "status": "AMAN",
        "http_code": 200,
        "latency_ms": 29,
        "integrity_checksum": "35ff819c991a... [VALID]",
        "last_checked": "Baru saja",
        "cms_stack": "Gov Cloud Core Platform",
        "active_threat": None
    }
]

class RestoreRequest(BaseModel):
    domain: str
    target_ip: Optional[str] = None
    backup_snapshot_tag: Optional[str] = "IMMUTABLE_CLEAN_BASELINE_V1"

@router.get("/list")
def list_webservers():
    return {
        "status": "MONITORING_ACTIVE",
        "total_monitored": len(GOV_SERVERS),
        "total_healthy": sum(1 for s in GOV_SERVERS if s["status"] == "AMAN"),
        "total_anomalies": sum(1 for s in GOV_SERVERS if s["status"] != "AMAN"),
        "servers": GOV_SERVERS
    }

@router.get("/stats")
def get_webserver_stats():
    return {
        "national_monthly_defacements": 1420,
        "avg_time_to_detect_min": 1.4,
        "avg_time_to_restore_sec": 8.2,
        "attack_vector_breakdown": [
            {"vector": "CMS & Plugin Rentan (WP / Laravel / Joomla)", "percentage": 48.0, "count": 682},
            {"vector": "Brute Force Kredensial & Admin Takeover", "percentage": 26.0, "count": 369},
            {"vector": "SQL Injection & Dump Basis Data", "percentage": 17.0, "count": 241},
            {"vector": "Serangan Volumetrik DDoS Layer 7", "percentage": 9.0, "count": 128}
        ],
        "global_comparative_benchmark": [
            {"country": "Indonesia (.go.id / .mil.id)", "monthly_attacks": 1420, "risk": "TINGGI"},
            {"country": "Ukraina (.gov.ua)", "monthly_attacks": 1310, "risk": "TINGGI"},
            {"country": "Amerika Serikat (.gov)", "monthly_attacks": 1180, "risk": "SEDANG"},
            {"country": "India (.gov.in)", "monthly_attacks": 980, "risk": "SEDANG"},
            {"country": "Brasil (.gov.br)", "monthly_attacks": 870, "risk": "SEDANG"},
            {"country": "Filipina (.gov.ph)", "monthly_attacks": 650, "risk": "SEDANG"}
        ]
    }

@router.post("/restore")
def restore_webserver(payload: RestoreRequest):
    receipt_id = f"RST-{uuid.uuid4().hex[:8].upper()}"
    target = next((s for s in GOV_SERVERS if s["domain"] == payload.domain), None)
    if not target:
        raise HTTPException(status_code=404, detail="Domain server tidak terdaftar di monitor perimetri")

    # In-memory simulate state update to AMAN
    target["status"] = "AMAN"
    target["http_code"] = 200
    target["integrity_checksum"] = "9f83a21b44c8... [RESTORED_VALID]"
    target["active_threat"] = "Terpulihkan ke baseline aman. Penyerang diisolasi WAF."

    return {
        "status": "RESTORE_SUCCESS",
        "receipt_id": receipt_id,
        "domain": payload.domain,
        "backup_applied": payload.backup_snapshot_tag,
        "execution_time_sec": 1.2,
        "waf_rules_applied": [
            f"DROP CIDR penyerang pada iptables gateway {payload.domain}",
            "Invalidate web cache & reload Nginx clean tree",
            "Lock filesystem root /var/www to read-only immutable bit"
        ],
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
