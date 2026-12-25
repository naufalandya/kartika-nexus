import random
import uuid
import hashlib
from datetime import datetime, timezone
from ..models.ontology import CyberAlert, AttackType, SeverityLevel

SECTORS = [
    "Mabes Pussiberad",
    "Kodam Iskandar Muda",
    "Kodam I/Bukit Barisan",
    "Kodam II/Sriwijaya",
    "Kodam Jaya",
    "Kodam III/Siliwangi",
    "Kodam IV/Diponegoro",
    "Kodam V/Brawijaya",
    "Kodam VI/Mulawarman",
    "Kodam IX/Udayana",
    "Kodam XII/Tanjungpura",
    "Kodam XIII/Merdeka",
    "Kodam XIV/Hasanuddin",
    "Kodam XV/Pattimura",
    "Kodam XVII/Cenderawasih",
    "Kodam XVIII/Kasuari"
]

ATTACK_SCENARIOS = [
    {
        "attack_type": AttackType.BRUTE_FORCE_SSH,
        "dest_port": 22,
        "signature": "ET ATTACK_RESPONSE SSH Brute Force Potential Compromise on Kodam Gateway",
        "severity": SeverityLevel.HIGH,
        "sources": ["185.220.101.45", "194.26.29.112", "45.154.255.89"]
    },
    {
        "attack_type": AttackType.SQL_INJECTION,
        "dest_port": 502,
        "signature": "ICS MODBUS Unauthorized Coil Write (Port 502) on Base Substation SCADA",
        "severity": SeverityLevel.CRITICAL,
        "sources": ["185.220.101.45", "203.0.113.88", "198.51.100.24"]
    },
    {
        "attack_type": AttackType.DDOS_SYN_FLOOD,
        "dest_port": 80,
        "signature": "COMMUNITY INBOUND Flood SYN Packets Detected on Regional Command Node",
        "severity": SeverityLevel.CRITICAL,
        "sources": ["45.142.212.10", "185.191.171.4", "91.240.118.172"]
    },
    {
        "attack_type": AttackType.C2_BEACONING,
        "dest_port": 4444,
        "signature": "SUSPICIOUS APT-STORM-0492 Cobalt Strike C2 Beacon Traffic Detected",
        "severity": SeverityLevel.CRITICAL,
        "sources": ["195.123.245.8", "185.143.223.19"]
    },
    {
        "attack_type": AttackType.PORT_SCAN,
        "dest_port": 0,
        "signature": "SCAN Nmap TCP Reconnaissance Sweep on Regional Military Perimeter",
        "severity": SeverityLevel.MEDIUM,
        "sources": ["194.38.20.5", "89.248.165.74"]
    }
]

def generate_mock_cyber_alert(force_sector: str = None, force_attack: AttackType = None) -> CyberAlert:
    scenario = random.choice(ATTACK_SCENARIOS)
    if force_sector and force_sector not in ("NASIONAL", "Seluruh Indonesia (15 Kodam)"):
        sector = force_sector
    else:
        sector = random.choice(SECTORS)
    
    event_id = f"CYB-{uuid.uuid4().hex[:8].upper()}"
    src_ip = random.choice(scenario["sources"])
    port = scenario["dest_port"] if scenario["dest_port"] != 0 else random.randint(1, 1024)
    sig = scenario["signature"]
    
    now_utc = datetime.now(timezone.utc)
    hash_seed = f"{src_ip}:{sector}:{sig}:{now_utc.isoformat()}"
    sha256 = hashlib.sha256(hash_seed.encode()).hexdigest()
    
    clean_sector = sector.replace('/', '_').replace(' ', '_').upper()
    return CyberAlert(
        event_id=event_id,
        timestamp=now_utc,
        source_ip=src_ip,
        target_asset_masked=f"[ROUTER_{clean_sector}_GW]",
        target_sector=sector,
        dest_port=port,
        attack_type=scenario["attack_type"],
        severity=scenario["severity"],
        signature=sig,
        sha256_hash=sha256
    )
