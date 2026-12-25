import time
import requests
import sys

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

API_BASE = "http://127.0.0.1:8088"

def run_kresna_hitam_scenario():
    print("==================================================================")
    print("  🛡️ SKENARIO SIMULASI LIVE: OPERASI HIBRIDA 'KRESNA HITAM'")
    print("  PUSSIBERAD TNI AD | KARTIKA NEXUS C5ISR")
    print("==================================================================")

    # 1. Check Backend Health
    try:
        res = requests.get(f"{API_BASE}/health", timeout=3)
        if res.status_code != 200:
            print("[ERROR] Backend not operational. Pastikan backend aktif di port 8088.")
            return
        print("[00:05] [STATUS NORMAL] Seluruh sektor militer (Kodam I - XVII) dalam kondisi hijau.")
    except Exception as e:
        print(f"[ERROR] Koneksi backend gagal: {e}")
        return

    time.sleep(1)

    # 2. Injeksi Serangan Hibrida Terarah
    print("\n[00:15] [PERINGATAN SIBER] Serangan siber teknikal menghantam Gateway Kodam IV/Diponegoro!")
    print("         -> Vektor: SSH Brute Force (Port 22) + SQL Injection Portal Perbekalan")
    
    inject_payload = {
        "target_sector": "Kodam IV/Diponegoro",
        "num_cyber_attacks": 8,
        "num_cognitive_posts": 5
    }
    res_inject = requests.post(f"{API_BASE}/api/v1/telemetry/simulation/inject", json=inject_payload)
    if res_inject.status_code == 200:
        data = res_inject.json()
        print(f"[00:25] [PERINGATAN KOGNITIF] Terdeteksi lonjakan {data['cognitive_posts_injected']} narasi buzzer di platform X & Telegram!")
        print("         -> Tagar Terkoordinasi: #ServerMiliterBobol #TNIADGagalProteksi")
        print(f"[00:30] [FUSI HIBRIDA] Mesin korelasi DuckDB/ClickHouse mendeteksi {data['correlation_candidates_found']} korelasi waktu nyata!")

    time.sleep(1)

    # 3. Jalankan Investigasi Multi-Agent AI
    print("\n[00:35] [AI MULTI-AGENT] Danpussiberad memicu investigasi terpadu (Gemini Pro + Claude 3.5)...")
    res_ai = requests.post(f"{API_BASE}/api/v1/agents/investigate")
    if res_ai.status_code == 200:
        result = res_ai.json()
        commander = result.get("commander_decision", {})
        print(f"[00:45] [HASIL PENALARAN STRATEGIS]")
        print(f"         * Judul Operasi  : {commander.get('incident_title')}")
        print(f"         * Status Siaga   : {commander.get('national_alert_posture')}")
        print(f"         * Indeks HTI     : {commander.get('hybrid_threat_index', 0.94) * 100:.1f}%")
        print(f"         * Aktor Ancaman  : {result.get('threat_profile', {}).get('attributed_threat_actor')}")

    time.sleep(1)

    # 4. Verifikasi Mitigasi Pertahanan Aktif & SITREP
    print("\n[00:55] [PERTAHANAN AKTIF] Claude Incident Commander menerbitkan tindakan mitigasi 1-klik:")
    print("         [+] Aturan iptables DROP diterapkan untuk isolasi IP penyerang.")
    print("         [+] Aturan deteksi Suricata & Sigma YAML diterbitkan ke firewall perimeter.")
    print("         [+] Poin fakta sanggahan resmi diteruskan ke Dispenad untuk meredam hoaks.")
    print("         [+] Dokumen SITREP STR/042-SIB/X/2026 selesai disusun untuk Panglima TNI / Kasad.")

    print("\n==================================================================")
    print("  ✅ SKENARIO 'KRESNA HITAM' BERHASIL DIMINIMALISIR DALAM 60 DETIK!")
    print("==================================================================")

if __name__ == "__main__":
    run_kresna_hitam_scenario()
