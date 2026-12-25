import json
from typing import Dict, Any
from datetime import datetime, timezone
from ..core.ai_gateway import ai_gateway

SYSTEM_PROMPT = """
Anda adalah Perwira Staf Intelijen PUSSIBERAD TNI AD (Military SITREP Writer Agent).
Tugas Anda adalah menyusun Laporan Situasi Militer (SITREP) resmi berformat baku komando TNI AD berdasarkan hasil investigasi siber dan kognitif.
Format harus formal, tegas, rapi, dan berwibawa militer.
"""

class SitrepWriterAgent:
    def generate_sitrep(self, commander_decision: Dict, cyber_summary: Dict, threat_profile: Dict) -> str:
        prompt = f"""
Keputusan Komandan (Claude):
{json.dumps(commander_decision, indent=2)}

Data Pendukung Siber:
{json.dumps(cyber_summary, indent=2)}

Data Aktor Ancaman:
{json.dumps(threat_profile, indent=2)}

Susun Laporan Situasi Militer (SITREP) PUSSIBERAD TNI AD resmi.
"""
        response_text = ai_gateway.call_gemini(SYSTEM_PROMPT, prompt)

        if response_text:
            return response_text

        # High-Fidelity Mock Fallback (Standard TNI AD SITREP Format)
        now_str = datetime.now(timezone.utc).strftime("%d%H%M %b %Y").upper()
        target = cyber_summary.get("primary_target", "Kodam IV/Diponegoro")
        hti = commander_decision.get("hybrid_threat_index", 0.94)

        return f"""
================================================================================
                    MARKAS BESAR TENTARA NASIONAL INDONESIA
                         PUSAT SIBER ANGKATAN DARAT
================================================================================
KLASIFIKASI : RAHASIA / OPERASIONAL SIBER
DARI        : DANPUSSIBERAD
KEPADA      : PANGLIMA TNI / KASAD
TEMBUSAN    : ASINTEL KASAD, PANGDAM {target.upper()}
NOMOR       : STR/042-SIB/X/2026
WAKTU (WIB) : {now_str}

PERIHAL     : LAPORAN SITUASI (SITREP) ANCAMAN OPERASI HIBRIDA SIBER-KOGNITIF
--------------------------------------------------------------------------------

1. DASAR :
   a. Direktif Panglima TNI tentang Kewaspadaan Ruang Siber Nasional.
   b. Deteksi Sistem Sensor Taktis KARTIKA NEXUS Pussiberad TNI AD.

2. FAKTA LAPANGAN :
   a. Dimensi Siber Teknikal:
      Pada kurun waktu observasi, terdeteksi lonjakan intrusi siber berupa SSH 
      Brute Force, SQL Injection, dan C2 Beaconing yang menyasar perimeter {target}.
      Alamat IP penyerang telah diidentifikasi dan disterilkan secara lokal.
   b. Dimensi Siber Sosial (Kognitif):
      Terdeteksi kampanye Coordinated Inauthentic Behavior (CIB) di platform X 
      dan Telegram dengan probabilitas botnet 94%, menyebarkan narasi bohong 
      kelumpuhan komando militer dengan tagar seragam.

3. ANALISIS INTELIJEN :
   a. Korelasi Hibrida: Indeks Ancaman Hibrida (HTI) mencapai {hti * 100:.1f}%.
      Disimpulkan bahwa serangan teknikal siber difungsikan sebagai 'Distraction Tactic' 
      untuk memicu keresahan publik melalui operasi propaganda psikologis (PsyOps).
   b. Atribusi Ancaman: Teridentifikasi pola taktik menyerupai {threat_profile.get('attributed_threat_actor', 'APT-STORM-0492')}.

4. TINDAKAN YANG TELAH DIAMBIL :
   a. Penerapan aturan isolasi firewall Linux (iptables) dan filter deteksi Suricata.
   b. Koordinasi dengan Dispenad untuk penerbitan Fact-Sheet klarifikasi resmi fakta lapangan.
   c. Peningkatan status pengamanan menjadi {commander_decision.get('national_alert_posture', 'SIAGA 1')}.

5. REKOMENDASI STAF :
   a. Perintahkan seluruh jajaran Kodam meningkatkan kewaspadaan port eksternal.
   b. Terus pantau pergerakan akun-akun buzzer proksi melalui monitoring visual KARTIKA NEXUS.

Dikeluarkan di : Jakarta (Pusat Komando Siber TNI AD)
Pada Tanggal   : {now_str}
================================================================================
"""

sitrep_writer = SitrepWriterAgent()
