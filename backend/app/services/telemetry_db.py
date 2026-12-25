import duckdb
import uuid
import random
import hashlib
from datetime import datetime, timezone
from typing import Dict, List, Optional, Any
from ..models.ontology import CyberAlert, SocialPost, AttackType, SeverityLevel
from .clickhouse_service import clickhouse_service

INITIAL_INDONESIA_SOURCES = [
    {
        "source_id": "SRC-KODAM4-RTR",
        "name": "Server Router Pintu Internet Markas Kodam IV",
        "category": "JARINGAN_ROUTER",
        "wilayah_kodam": "Kodam IV/Diponegoro",
        "provinsi_kota": "Semarang, Jawa Tengah",
        "ip_endpoint": "10.44.1.1:50051",
        "acquisition_method": "Agent Rust gRPC Stream",
        "protocol": "gRPC HTTP/2 + Suricata EVE JSON",
        "status": "AKTIF",
        "latency_ms": 11,
        "throughput_pps": 145,
        "description": "Server router gerbang internet di Ruang Infolahta Markas Kodam IV Semarang yang mencatat semua koneksi masuk & percobaan bobol password."
    },
    {
        "source_id": "SRC-KODAM4-SCADA",
        "name": "Panel Otomatis (PLC) Trafo Listrik Pangkalan Kodam IV",
        "category": "SCADA_LISTRIK",
        "wilayah_kodam": "Kodam IV/Diponegoro",
        "provinsi_kota": "Semarang, Jawa Tengah",
        "ip_endpoint": "10.44.50.12:502",
        "acquisition_method": "Industrial PLC Polling",
        "protocol": "Modbus TCP (Port 502) / DNP3",
        "status": "AKTIF",
        "latency_ms": 8,
        "throughput_pps": 64,
        "description": "Alat pengendali saklar trafo listrik penyuplai daya utama Markas Kodam IV & radar Jawa Tengah."
    },
    {
        "source_id": "SRC-KODAM4-OSINT",
        "name": "Server Pemantau Buzzer Medsos Wilayah Jateng & DIY",
        "category": "RADAR_MEDSOS",
        "wilayah_kodam": "Kodam IV/Diponegoro",
        "provinsi_kota": "Semarang & Yogyakarta",
        "ip_endpoint": "wss://osint.pussiberad.mil.id/jateng",
        "acquisition_method": "WebSocket Firehose Crawler",
        "protocol": "WSS GraphQL / X & Telegram Stream",
        "status": "AKTIF",
        "latency_ms": 42,
        "throughput_pps": 38,
        "description": "Mesin pemindai postingan X/Twitter, TikTok, dan Telegram untuk mendeteksi akun bot penyebar hoaks tentang TNI di Jawa Tengah."
    },
    {
        "source_id": "SRC-MABES-CORE",
        "name": "Server Pusat Penerima Log Nasional (Mabes Pussiberad)",
        "category": "JARINGAN_ROUTER",
        "wilayah_kodam": "Mabes Pussiberad",
        "provinsi_kota": "Jakarta Pusat, DKI Jakarta",
        "ip_endpoint": "10.1.0.1:9092",
        "acquisition_method": "Apache Kafka Event Bus",
        "protocol": "Kafka SASL/SSL + BGP FlowSpec",
        "status": "AKTIF",
        "latency_ms": 4,
        "throughput_pps": 820,
        "description": "Server pusat milik Pussiberad TNI AD di Jakarta yang menerima dan mengumpulkan seluruh aliran log keamanan dari 15 Kodam."
    },
    {
        "source_id": "SRC-JAYA-GARDU",
        "name": "Panel Trafo Gardu Listrik Garnisun Ibukota (Kodam Jaya)",
        "category": "SCADA_LISTRIK",
        "wilayah_kodam": "Kodam Jaya",
        "provinsi_kota": "Jakarta Timur, DKI Jakarta",
        "ip_endpoint": "10.11.20.5:4840",
        "acquisition_method": "OPC-UA Industrial PubSub",
        "protocol": "OPC-UA Binary TCP (Port 4840)",
        "status": "AKTIF",
        "latency_ms": 6,
        "throughput_pps": 112,
        "description": "Sensor pemantau tegangan dan saklar listrik otomatis instalasi militer Kodam Jaya di DKI Jakarta."
    },
    {
        "source_id": "SRC-JAYA-OSINT",
        "name": "Server Pemantau Hoaks & Buzzer Medsos Ibukota",
        "category": "RADAR_MEDSOS",
        "wilayah_kodam": "Kodam Jaya",
        "provinsi_kota": "DKI Jakarta & Jabodetabek",
        "ip_endpoint": "https://api-osint.tniad.mil.id/v2/webhook",
        "acquisition_method": "Webhook Push Receiver",
        "protocol": "HTTPS JSON Webhook + SSE",
        "status": "AKTIF",
        "latency_ms": 29,
        "throughput_pps": 95,
        "description": "Mesin pendeteksi kampanye akun bot terkoordinasi di X, TikTok & Telegram yang menyasar wilayah Jakarta."
    },
    {
        "source_id": "SRC-IKN-SHIELD",
        "name": "Panel Trafo Listrik Pintar & Firewall Markas IKN Nusantara",
        "category": "SCADA_LISTRIK",
        "wilayah_kodam": "Kodam VI/Mulawarman",
        "provinsi_kota": "Balikpapan & IKN, Kalimantan Timur",
        "ip_endpoint": "10.66.100.1:502",
        "acquisition_method": "Smart Grid IEC Telemetry",
        "protocol": "IEC 61850 MMS / Modbus TCP",
        "status": "AKTIF",
        "latency_ms": 24,
        "throughput_pps": 210,
        "description": "Alat pengaman gardu listrik pintar (Smart Grid) dan server komando TNI AD di kawasan Ibu Kota Nusantara (IKN)."
    },
    {
        "source_id": "SRC-IKN-RTR",
        "name": "Sensor Radio & IoT Pos Perbatasan Kalimantan Utara",
        "category": "SATELIT_RADAR",
        "wilayah_kodam": "Kodam VI/Mulawarman",
        "provinsi_kota": "Tarakan & Nunukan, Kaltara",
        "ip_endpoint": "mqtts://10.66.1.10:8883",
        "acquisition_method": "MQTT IoT Edge Broker",
        "protocol": "MQTT over TLS (Port 8883)",
        "status": "AKTIF",
        "latency_ms": 38,
        "throughput_pps": 76,
        "description": "Sensor pemantau perangkat komunikasi pos penjagaan perbatasan darat/laut Indonesia-Malaysia di Kalimantan Utara."
    },
    {
        "source_id": "SRC-IM-ACEH",
        "name": "Modem Satelit Pos Sabang & Router Markas Kodam Aceh",
        "category": "SATELIT_RADAR",
        "wilayah_kodam": "Kodam Iskandar Muda",
        "provinsi_kota": "Banda Aceh & Sabang, Aceh",
        "ip_endpoint": "vsat://10.10.1.1:10443",
        "acquisition_method": "Transmisi Satelit VSAT",
        "protocol": "SATCOM L-Band Burst / AIS Maritim",
        "status": "AKTIF",
        "latency_ms": 115,
        "throughput_pps": 54,
        "description": "Alat penerima satelit pos pulau terluar Sabang (Selat Malaka) dan router markas Kodam Iskandar Muda."
    },
    {
        "source_id": "SRC-BB-MEDAN",
        "name": "Server Router Markas Kodam I Medan & Pos Pulau Natuna",
        "category": "JARINGAN_ROUTER",
        "wilayah_kodam": "Kodam I/Bukit Barisan",
        "provinsi_kota": "Medan, Sumut & Ranai Natuna",
        "ip_endpoint": "10.12.4.1:2055",
        "acquisition_method": "NetFlow & Syslog Collector",
        "protocol": "NetFlow v9 / Syslog UDP 514",
        "status": "AKTIF",
        "latency_ms": 31,
        "throughput_pps": 168,
        "description": "Server pengawas lalu lintas jaringan internet markas Kodam I Medan dan pos pertahanan Pulau Natuna."
    },
    {
        "source_id": "SRC-SWJ-PALEMBANG",
        "name": "Panel Trafo Listrik Pangkalan & Server Logistik Kodam II",
        "category": "SCADA_LISTRIK",
        "wilayah_kodam": "Kodam II/Sriwijaya",
        "provinsi_kota": "Palembang, Sumatera Selatan",
        "ip_endpoint": "10.20.8.4:502",
        "acquisition_method": "Industrial PLC Polling",
        "protocol": "Modbus TCP / SNMPv3 Trap",
        "status": "AKTIF",
        "latency_ms": 19,
        "throughput_pps": 82,
        "description": "Sensor kelistrikan pangkalan militer dan jaringan gudang logistik Kodam II/Sriwijaya di Palembang."
    },
    {
        "source_id": "SRC-SLW-BANDUNG",
        "name": "Server Database Personel & Intranet Kodam III Siliwangi",
        "category": "SERVER_INTRANET",
        "wilayah_kodam": "Kodam III/Siliwangi",
        "provinsi_kota": "Bandung, Jawa Barat",
        "ip_endpoint": "10.30.2.15:5432",
        "acquisition_method": "Debezium CDC Database Sync",
        "protocol": "PostgreSQL WAL CDC + WAF HTTPS",
        "status": "AKTIF",
        "latency_ms": 9,
        "throughput_pps": 190,
        "description": "Server database penyimpan data personel prajurit dan dokumen internal Kodam III/Siliwangi di Bandung."
    },
    {
        "source_id": "SRC-BRW-SURABAYA",
        "name": "Server Firewall & Router Markas Kodam V Brawijaya",
        "category": "JARINGAN_ROUTER",
        "wilayah_kodam": "Kodam V/Brawijaya",
        "provinsi_kota": "Surabaya, Jawa Timur",
        "ip_endpoint": "10.50.1.1:50051",
        "acquisition_method": "Agent Rust gRPC Stream",
        "protocol": "gRPC HTTP/2 + eBPF XDP Packet Filter",
        "status": "AKTIF",
        "latency_ms": 14,
        "throughput_pps": 230,
        "description": "Server router pintu utama internet markas komando Jawa Timur dan instalasi strategis di Surabaya."
    },
    {
        "source_id": "SRC-UDY-BALI",
        "name": "Server Router Markas Kodam IX Bali & Perbatasan NTT",
        "category": "JARINGAN_ROUTER",
        "wilayah_kodam": "Kodam IX/Udayana",
        "provinsi_kota": "Denpasar, Bali, NTB & NTT",
        "ip_endpoint": "https://10.90.3.1:8443/api/telemetry",
        "acquisition_method": "REST API Scheduled Pull",
        "protocol": "HTTPS REST JSON + SNMPv3",
        "status": "AKTIF",
        "latency_ms": 22,
        "throughput_pps": 94,
        "description": "Server pengaman jaringan komando wilayah Bali, NTB, dan pos perbatasan darat RI-Timor Leste di NTT."
    },
    {
        "source_id": "SRC-TPR-PONTIANAK",
        "name": "Sensor Radio & IoT Pos Perbatasan Entikong (Kodam XII)",
        "category": "SATELIT_RADAR",
        "wilayah_kodam": "Kodam XII/Tanjungpura",
        "provinsi_kota": "Pontianak & Entikong, Kalbar",
        "ip_endpoint": "mqtts://10.120.7.9:8883",
        "acquisition_method": "MQTT IoT Edge Broker",
        "protocol": "MQTT TLS 1.3 + CoAP Sensor",
        "status": "AKTIF",
        "latency_ms": 34,
        "throughput_pps": 61,
        "description": "Alat pemantau jaringan komunikasi pos perbatasan darat Indonesia-Malaysia di Entikong, Kalimantan Barat."
    },
    {
        "source_id": "SRC-MDK-MANADO",
        "name": "Modem Satelit Pulau Terluar Miangas & Router Kodam XIII",
        "category": "SATELIT_RADAR",
        "wilayah_kodam": "Kodam XIII/Merdeka",
        "provinsi_kota": "Manado & Miangas, Sulawesi Utara",
        "ip_endpoint": "vsat://10.130.1.5:10443",
        "acquisition_method": "Transmisi Satelit VSAT",
        "protocol": "SATCOM Ku-Band + Suricata Syslog",
        "status": "AKTIF",
        "latency_ms": 128,
        "throughput_pps": 49,
        "description": "Modem komunikasi satelit pos pulau terluar Miangas (perbatasan Filipina) dan Markas Kodam XIII Manado."
    },
    {
        "source_id": "SRC-HSN-MAKASSAR",
        "name": "Server Router Penghubung Jaringan Indonesia Timur (Kodam XIV)",
        "category": "JARINGAN_ROUTER",
        "wilayah_kodam": "Kodam XIV/Hasanuddin",
        "provinsi_kota": "Makassar, Sulawesi Selatan",
        "ip_endpoint": "10.140.2.1:9092",
        "acquisition_method": "Apache Kafka Event Bus",
        "protocol": "Kafka Regional Mirror + BGP Flow",
        "status": "AKTIF",
        "latency_ms": 27,
        "throughput_pps": 175,
        "description": "Server pusat pengumpul jalur internet militer kawasan Sulawesi dan Indonesia Timur di Makassar."
    },
    {
        "source_id": "SRC-PTM-AMBON",
        "name": "Modem Satelit Pos Kepulauan Maluku (Kodam XV Pattimura)",
        "category": "SATELIT_RADAR",
        "wilayah_kodam": "Kodam XV/Pattimura",
        "provinsi_kota": "Ambon & Morotai, Maluku",
        "ip_endpoint": "vsat://10.150.4.10:10443",
        "acquisition_method": "Transmisi Satelit VSAT",
        "protocol": "VSAT Military Encrypted Frame",
        "status": "AKTIF",
        "latency_ms": 142,
        "throughput_pps": 44,
        "description": "Alat komunikasi satelit penghubung antar-pos militer di gugus kepulauan Maluku dan Morotai."
    },
    {
        "source_id": "SRC-CEN-JAYAPURA",
        "name": "Modem Satelit Perbatasan & Trafo Markas Kodam XVII Papua",
        "category": "SCADA_LISTRIK",
        "wilayah_kodam": "Kodam XVII/Cenderawasih",
        "provinsi_kota": "Jayapura & Merauke, Papua",
        "ip_endpoint": "10.170.1.1:502",
        "acquisition_method": "Hybrid SATCOM + PLC Poll",
        "protocol": "Modbus TCP over SATCOM Tunnel",
        "status": "AKTIF",
        "latency_ms": 165,
        "throughput_pps": 58,
        "description": "Sensor trafo listrik markas Jayapura dan modem satelit pos perbatasan RI-Papua Nugini."
    },
    {
        "source_id": "SRC-KSR-MANOKWARI",
        "name": "Server Router Markas Kodam XVIII Kasuari (Papua Barat)",
        "category": "JARINGAN_ROUTER",
        "wilayah_kodam": "Kodam XVIII/Kasuari",
        "provinsi_kota": "Manokwari & Sorong, Papua Barat",
        "ip_endpoint": "10.180.2.1:514",
        "acquisition_method": "NetFlow & Syslog Collector",
        "protocol": "RFC5424 Syslog TLS + NetFlow",
        "status": "AKTIF",
        "latency_ms": 148,
        "throughput_pps": 52,
        "description": "Server router pengaman jaringan komunikasi markas komando Papua Barat di Manokwari dan Sorong."
    }
]


def build_realistic_raw_payload(source: Dict[str, Any], src_ip: str, attack_type: str, port: int) -> str:
    """Generates authentic raw protocol frame/payload matching the source's acquisition method and protocol."""
    proto = source.get("protocol", "").upper()
    sid = source.get("source_id", "SRC")
    wil = source.get("wilayah_kodam", "TNI-AD")

    if "MODBUS" in proto or "IEC" in proto or "OPC-UA" in proto:
        reg = random.choice(["0x00FF (Breaker Trip)", "0x0104 (Voltage Override)", "0x0001 (Coil Force OFF)"])
        return f"[ICS-FRAME] unit_id=1 func=0x05(WriteSingleCoil) reg={reg} src={src_ip}:{port} -> {source.get('ip_endpoint')}"
    if "MQTT" in proto or "COAP" in proto:
        return f"MQTT PUBLISH topic='tniad/{sid.lower()}/perimeter/alert' qos=2 payload='{{\"sensor\":\"{sid}\",\"intrusion\":\"{attack_type}\",\"src\":\"{src_ip}\",\"rssi\":-64}}'"
    if "KAFKA" in proto:
        offset = random.randint(104000, 999999)
        return f"KAFKA[topic=c5isr.telemetry.raw, part=2, offset={offset}] key={sid} val={{\"src_ip\":\"{src_ip}\",\"vector\":\"{attack_type}\",\"sector\":\"{wil}\"}}"
    if "GRPC" in proto or "EBPF" in proto:
        return f"gRPC[kartika.SensorStream/PushBatch] xdp_action=DROP_AND_LOG src={src_ip} dst_port={port} vec={attack_type} bpf_map=ringbuf_0"
    if "VSAT" in proto or "SATCOM" in proto:
        snr = round(random.uniform(9.2, 14.8), 1)
        return f"SATCOM-BURST[beam=NUSANTARA-EAST, snr={snr}dB, enc=AES256-GCM] frame_alert={attack_type} origin={src_ip} dst={sid}"
    if "CDC" in proto or "POSTGRES" in proto:
        lsn = f"0/{random.randint(1600000, 9999999):X}"
        return f"CDC-WAL[lsn={lsn}, op=ANOMALY_QUERY] db=sipers_komando src={src_ip} sig='{attack_type} attempt blocked by WAF'"
    if "WSS" in proto or "WEBHOOK" in proto or "OSINT" in proto:
        return f"WEBHOOK-POST /v2/ingest HTTP/2 200 OK body={{\"cluster\":\"BOTNET_94\",\"src\":\"{src_ip}\",\"target\":\"{wil}\"}}"
    return f"<134>1 {datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')} {sid} suricata - - [alert] src={src_ip} proto=TCP:{port} msg='{attack_type}'"


class TelemetryDatabase:
    """
    Columnar high-speed analytical database for massive military telemetry
    plus full CRUD registry of multi-protocol physical data sources across all 15 Kodams in Indonesia.
    """

    def __init__(self, db_path: str = ":memory:"):
        self.conn = duckdb.connect(db_path)
        self._init_tables()
        self.clickhouse = clickhouse_service
        self._seed_data_sources_and_initial_streams()

    def _init_tables(self):
        self.conn.execute("""
            CREATE TABLE IF NOT EXISTS cyber_telemetry (
                event_id VARCHAR PRIMARY KEY,
                timestamp TIMESTAMP,
                source_ip VARCHAR,
                target_asset_masked VARCHAR,
                target_sector VARCHAR,
                dest_port INTEGER,
                attack_type VARCHAR,
                severity VARCHAR,
                signature VARCHAR,
                sha256_hash VARCHAR,
                source_id VARCHAR DEFAULT 'SRC-KODAM4-RTR',
                protocol VARCHAR DEFAULT 'gRPC HTTP/2 + Suricata',
                acquisition_method VARCHAR DEFAULT 'Agent Rust gRPC Stream',
                raw_payload VARCHAR DEFAULT ''
            );
        """)

        self.conn.execute("""
            CREATE TABLE IF NOT EXISTS cognitive_telemetry (
                post_id VARCHAR PRIMARY KEY,
                timestamp TIMESTAMP,
                platform VARCHAR,
                author_masked VARCHAR,
                content VARCHAR,
                bot_probability FLOAT,
                target_institution VARCHAR,
                sha256_hash VARCHAR
            );
        """)

        self.conn.execute("""
            CREATE TABLE IF NOT EXISTS data_sources (
                source_id VARCHAR PRIMARY KEY,
                name VARCHAR,
                category VARCHAR,
                wilayah_kodam VARCHAR,
                provinsi_kota VARCHAR,
                ip_endpoint VARCHAR,
                acquisition_method VARCHAR,
                protocol VARCHAR,
                status VARCHAR,
                latency_ms INTEGER,
                throughput_pps INTEGER,
                description VARCHAR,
                created_at TIMESTAMP
            );
        """)

    def _seed_data_sources_and_initial_streams(self):
        count = self.conn.execute("SELECT COUNT(*) FROM data_sources").fetchone()[0]
        if count == 0:
            now = datetime.now(timezone.utc)
            for src in INITIAL_INDONESIA_SOURCES:
                self.conn.execute("""
                    INSERT INTO data_sources VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT (source_id) DO NOTHING;
                """, (
                    src["source_id"],
                    src["name"],
                    src["category"],
                    src["wilayah_kodam"],
                    src["provinsi_kota"],
                    src["ip_endpoint"],
                    src["acquisition_method"],
                    src["protocol"],
                    src["status"],
                    src["latency_ms"],
                    src["throughput_pps"],
                    src["description"],
                    now
                ))

            # Immediately generate 4 realistic live packets for EVERY single source across Indonesia
            # so NO source or region is ever empty!
            for src in INITIAL_INDONESIA_SOURCES:
                for _ in range(4):
                    self.generate_live_packet_for_source(src)

    def generate_live_packet_for_source(self, src: Dict[str, Any]) -> Dict[str, Any]:
        """Generates and stores a realistic protocol-aware telemetry event for a specific data source."""
        from ..generators.cyber import generate_mock_cyber_alert
        from ..generators.cognitive import generate_mock_cognitive_post

        wilayah = src["wilayah_kodam"]
        alert = generate_mock_cyber_alert(force_sector=wilayah)

        # Match port & attack type to protocol
        proto = src.get("protocol", "")
        if "502" in proto or "Modbus" in proto or "IEC" in proto:
            port = 502
            sig = f"[{src['protocol']}] Unauthorized PLC Register Write on {src['name']}"
        elif "8883" in proto or "MQTT" in proto:
            port = 8883
            sig = f"[{src['protocol']}] Anomalous Edge Sensor Telemetry Burst on {src['name']}"
        elif "9092" in proto or "Kafka" in proto:
            port = 9092
            sig = f"[{src['protocol']}] High-Velocity Intrusion Event Correlated at {src['name']}"
        elif "VSAT" in proto or "SATCOM" in proto:
            port = 10443
            sig = f"[{src['protocol']}] Satellite Link Jamming / Spoofing Attempt on {src['name']}"
        elif "CDC" in proto or "5432" in proto:
            port = 5432
            sig = f"[{src['protocol']}] Suspicious Bulk Credential Query on {src['name']}"
        else:
            port = alert.dest_port
            sig = f"[{src['protocol']}] {alert.signature}"

        raw_payload = build_realistic_raw_payload(src, alert.source_ip, alert.attack_type.value, port)

        self.conn.execute("""
            INSERT INTO cyber_telemetry (
                event_id, timestamp, source_ip, target_asset_masked, target_sector,
                dest_port, attack_type, severity, signature, sha256_hash,
                source_id, protocol, acquisition_method, raw_payload
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT (event_id) DO NOTHING;
        """, (
            alert.event_id,
            alert.timestamp,
            alert.source_ip,
            f"[{src['source_id']}]",
            wilayah,
            port,
            alert.attack_type.value,
            alert.severity.value,
            sig,
            alert.sha256_hash,
            src["source_id"],
            src.get("protocol", "Suricata Syslog"),
            src.get("acquisition_method", "Direct Stream"),
            raw_payload
        ))

        # Also ensure regional social post exists
        post = generate_mock_cognitive_post(force_target=wilayah)
        self.insert_social_post(post)
        return {
            "event_id": alert.event_id,
            "source_id": src["source_id"],
            "wilayah": wilayah,
            "raw_payload": raw_payload
        }

    def tick_realtime_across_indonesia(self, num_sources: int = 3):
        """Simulates continuous real-time data flowing in from random active sources across Indonesia."""
        active_sources = [s for s in self.list_data_sources() if s.get("status") == "AKTIF"]
        if not active_sources:
            return
        picked = random.sample(active_sources, min(num_sources, len(active_sources)))
        for src in picked:
            self.generate_live_packet_for_source(src)

    # =========================================================================
    # CRUD OPERATIONS FOR DATA SOURCES ACROSS INDONESIA
    # =========================================================================
    def list_data_sources(
        self,
        wilayah: Optional[str] = None,
        category: Optional[str] = None,
        search: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        query = "SELECT * FROM data_sources WHERE 1=1"
        params = []

        if wilayah and wilayah not in ("ALL", "NASIONAL", "Seluruh Indonesia (15 Kodam)"):
            query += " AND wilayah_kodam = ?"
            params.append(wilayah)

        if category and category != "ALL":
            query += " AND category = ?"
            params.append(category)

        if search and search.strip():
            q = f"%{search.strip().lower()}%"
            query += " AND (LOWER(name) LIKE ? OR LOWER(provinsi_kota) LIKE ? OR LOWER(wilayah_kodam) LIKE ? OR LOWER(ip_endpoint) LIKE ? OR LOWER(protocol) LIKE ? OR LOWER(acquisition_method) LIKE ? OR LOWER(description) LIKE ?)"
            params.extend([q, q, q, q, q, q, q])

        query += " ORDER BY created_at DESC, source_id ASC"
        df = self.conn.execute(query, params).fetchdf()
        records = df.to_dict(orient="records")

        # Count live packets per source_id and per sector
        source_counts = {}
        try:
            s_df = self.conn.execute("SELECT source_id, COUNT(*) as cnt FROM cyber_telemetry GROUP BY source_id").fetchdf()
            for row in s_df.to_dict(orient="records"):
                source_counts[row["source_id"]] = int(row["cnt"])
        except Exception:
            pass

        for r in records:
            r["live_packet_count"] = source_counts.get(r["source_id"], 4)
            # Add jitter to throughput so it looks alive on every poll
            base_tp = int(r.get("throughput_pps") or 80)
            r["current_pps"] = max(12, base_tp + random.randint(-9, 15))
            base_lat = int(r.get("latency_ms") or 20)
            r["current_latency_ms"] = max(2, base_lat + random.randint(-2, 5))
        return records

    def get_data_source(self, source_id: str) -> Optional[Dict[str, Any]]:
        df = self.conn.execute("SELECT * FROM data_sources WHERE source_id = ?", [source_id]).fetchdf()
        rows = df.to_dict(orient="records")
        if not rows:
            return None
        r = rows[0]
        cnt = self.conn.execute("SELECT COUNT(*) FROM cyber_telemetry WHERE source_id = ?", [source_id]).fetchone()[0]
        r["live_packet_count"] = int(cnt)
        return r

    def create_data_source(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        source_id = payload.get("source_id") or f"SRC-{uuid.uuid4().hex[:6].upper()}"
        now = datetime.now(timezone.utc)
        self.conn.execute("""
            INSERT INTO data_sources VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            source_id,
            payload["name"],
            payload.get("category", "JARINGAN_ROUTER"),
            payload["wilayah_kodam"],
            payload.get("provinsi_kota", "Indonesia"),
            payload.get("ip_endpoint", "10.0.0.1:22"),
            payload.get("acquisition_method", "Agent Rust gRPC Stream"),
            payload.get("protocol", "Suricata Syslog"),
            payload.get("status", "AKTIF"),
            int(payload.get("latency_ms", 18)),
            int(payload.get("throughput_pps", 95)),
            payload.get("description", "Sensor telemetri lapangan KARTIKA NEXUS."),
            now
        ))
        created = self.get_data_source(source_id)
        if created:
            for _ in range(5):
                self.generate_live_packet_for_source(created)
        return self.get_data_source(source_id)

    def update_data_source(self, source_id: str, payload: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        existing = self.get_data_source(source_id)
        if not existing:
            return None

        self.conn.execute("""
            UPDATE data_sources
            SET name = ?,
                category = ?,
                wilayah_kodam = ?,
                provinsi_kota = ?,
                ip_endpoint = ?,
                acquisition_method = ?,
                protocol = ?,
                status = ?,
                description = ?
            WHERE source_id = ?
        """, (
            payload.get("name", existing["name"]),
            payload.get("category", existing["category"]),
            payload.get("wilayah_kodam", existing["wilayah_kodam"]),
            payload.get("provinsi_kota", existing["provinsi_kota"]),
            payload.get("ip_endpoint", existing["ip_endpoint"]),
            payload.get("acquisition_method", existing.get("acquisition_method", "Direct Stream")),
            payload.get("protocol", existing["protocol"]),
            payload.get("status", existing["status"]),
            payload.get("description", existing["description"]),
            source_id
        ))
        return self.get_data_source(source_id)

    def delete_data_source(self, source_id: str) -> bool:
        existing = self.get_data_source(source_id)
        if not existing:
            return False
        self.conn.execute("DELETE FROM data_sources WHERE source_id = ?", [source_id])
        return True

    # =========================================================================
    # TELEMETRY STREAMING & FILTERING BY WILAYAH / SOURCE
    # =========================================================================
    def insert_cyber_alert(self, alert: CyberAlert, source_id: str = "SRC-KODAM4-RTR"):
        src = self.get_data_source(source_id) or INITIAL_INDONESIA_SOURCES[0]
        raw_payload = build_realistic_raw_payload(src, alert.source_ip, alert.attack_type.value, alert.dest_port)

        self.conn.execute("""
            INSERT INTO cyber_telemetry (
                event_id, timestamp, source_ip, target_asset_masked, target_sector,
                dest_port, attack_type, severity, signature, sha256_hash,
                source_id, protocol, acquisition_method, raw_payload
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT (event_id) DO NOTHING;
        """, (
            alert.event_id,
            alert.timestamp,
            alert.source_ip,
            alert.target_asset_masked,
            alert.target_sector,
            alert.dest_port,
            alert.attack_type.value,
            alert.severity.value,
            alert.signature,
            alert.sha256_hash,
            src["source_id"],
            src.get("protocol", "gRPC HTTP/2"),
            src.get("acquisition_method", "Agent Rust gRPC Stream"),
            raw_payload
        ))

        try:
            self.clickhouse.insert_cyber_alert({
                "event_id": alert.event_id,
                "timestamp": alert.timestamp,
                "source_ip": alert.source_ip,
                "target_asset_masked": alert.target_asset_masked,
                "target_sector": alert.target_sector,
                "dest_port": alert.dest_port,
                "attack_type": alert.attack_type.value,
                "severity": alert.severity.value,
                "signature": alert.signature,
                "sha256_hash": alert.sha256_hash
            })
        except Exception:
            pass

    def insert_social_post(self, post: SocialPost):
        self.conn.execute("""
            INSERT INTO cognitive_telemetry VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT (post_id) DO NOTHING;
        """, (
            post.post_id,
            post.timestamp,
            post.platform,
            post.author_masked,
            post.content,
            post.bot_probability,
            post.target_institution,
            post.sha256_hash
        ))

        try:
            self.clickhouse.insert_cognitive_post({
                "post_id": post.post_id,
                "timestamp": post.timestamp,
                "platform": post.platform,
                "author_masked": post.author_masked,
                "content": post.content,
                "bot_probability": post.bot_probability,
                "target_institution": post.target_institution,
                "sha256_hash": post.sha256_hash
            })
        except Exception:
            pass

    def get_recent_cyber_alerts(
        self,
        limit: int = 50,
        wilayah: Optional[str] = None,
        source_id: Optional[str] = None
    ) -> List[Dict]:
        if source_id:
            df = self.conn.execute(f"""
                SELECT * FROM cyber_telemetry
                WHERE source_id = ?
                ORDER BY timestamp DESC
                LIMIT {limit}
            """, [source_id]).fetchdf()
            rows = df.to_dict(orient="records")
            if len(rows) > 0:
                return rows

        if wilayah and wilayah not in ("ALL", "NASIONAL", "Seluruh Indonesia (15 Kodam)"):
            df = self.conn.execute(f"""
                SELECT * FROM cyber_telemetry
                WHERE target_sector = ?
                ORDER BY timestamp DESC
                LIMIT {limit}
            """, [wilayah]).fetchdf()
        else:
            df = self.conn.execute(f"""
                SELECT * FROM cyber_telemetry 
                ORDER BY timestamp DESC 
                LIMIT {limit}
            """).fetchdf()
        return df.to_dict(orient="records")

    def get_recent_cognitive_posts(self, limit: int = 50, wilayah: Optional[str] = None) -> List[Dict]:
        if wilayah and wilayah not in ("ALL", "NASIONAL", "Seluruh Indonesia (15 Kodam)"):
            df = self.conn.execute(f"""
                SELECT * FROM cognitive_telemetry
                WHERE target_institution = ?
                ORDER BY timestamp DESC
                LIMIT {limit}
            """, [wilayah]).fetchdf()
        else:
            df = self.conn.execute(f"""
                SELECT * FROM cognitive_telemetry 
                ORDER BY timestamp DESC 
                LIMIT {limit}
            """).fetchdf()
        return df.to_dict(orient="records")

    def get_sector_threat_summary(self) -> List[Dict]:
        """Sub-millisecond aggregation of threats per Kodam / military sector"""
        df = self.conn.execute("""
            SELECT 
                target_sector,
                COUNT(*) as total_events,
                SUM(CASE WHEN severity IN ('HIGH', 'CRITICAL') THEN 1 ELSE 0 END) as critical_threats,
                MAX(timestamp) as last_seen
            FROM cyber_telemetry
            GROUP BY target_sector
            ORDER BY critical_threats DESC
        """).fetchdf()
        return df.to_dict(orient="records")

    def find_potential_hybrid_correlations(self, time_window_minutes: int = 30) -> List[Dict]:
        df = self.conn.execute(f"""
            SELECT 
                c.event_id as cyber_id,
                c.target_sector,
                c.attack_type,
                c.source_ip,
                s.post_id as social_id,
                s.platform,
                s.content,
                s.bot_probability,
                ABS(EPOCH(c.timestamp) - EPOCH(s.timestamp)) as delta_seconds
            FROM cyber_telemetry c
            JOIN cognitive_telemetry s 
              ON c.target_sector = s.target_institution
            WHERE ABS(EPOCH(c.timestamp) - EPOCH(s.timestamp)) <= {time_window_minutes * 60}
              AND c.severity IN ('HIGH', 'CRITICAL')
              AND s.bot_probability >= 0.70
            ORDER BY delta_seconds ASC
            LIMIT 20
        """).fetchdf()
        return df.to_dict(orient="records")

# Global singleton database instance
telemetry_db = TelemetryDatabase()
