import json
import random
import uuid
from datetime import datetime, timezone, timedelta
from typing import List, Optional
from fastapi import APIRouter, Query
from pydantic import BaseModel

router = APIRouter(prefix="/api/v1/sentiment", tags=["sentiment"])

TRENDING_HASHTAGS = [
    {"tag": "#DaruratMiliter", "count": 14280, "spike": "+340%", "sentiment": "PROVOKASI", "category": "HOAKS_VIRAL"},
    {"tag": "#ServerMiliterBobol", "count": 11200, "spike": "+210%", "sentiment": "PROVOKASI", "category": "HOAKS_VIRAL"},
    {"tag": "#WebGovDown", "count": 8650, "spike": "+85%", "sentiment": "WASPADA", "category": "ISU_TEKNIS"},
    {"tag": "#PusatKomando", "count": 7430, "spike": "+62%", "sentiment": "WASPADA", "category": "ISU_PUBLIK"},
    {"tag": "#TNIAD", "count": 18920, "spike": "+45%", "sentiment": "POSITIF", "category": "INSTITUSI"},
    {"tag": "#KedaulatanDigital", "count": 6540, "spike": "+115%", "sentiment": "POSITIF", "category": "DUKUNGAN"},
    {"tag": "#BongkarHoaks", "count": 9410, "spike": "+180%", "sentiment": "POSITIF", "category": "KLARIFIKASI"},
    {"tag": "#ListrikPadam", "count": 4320, "spike": "+20%", "sentiment": "NETRAL", "category": "LAPORAN_WARGA"},
    {"tag": "#JatengDaruratSiber", "count": 3890, "spike": "+140%", "sentiment": "PROVOKASI", "category": "BOTNET_CAMPAIGN"},
    {"tag": "#IKNSiberDown", "count": 2980, "spike": "+95%", "sentiment": "PROVOKASI", "category": "BOTNET_CAMPAIGN"},
]

SAMPLE_POSTS_POOL = [
    {
        "platform": "X / Twitter",
        "author": "@oposisi_garis_depan",
        "author_type": "BOTNET_SWARM",
        "content": "Gawat! Dikabarkan pusat data komando militer lumpuh total diretas kelompok teroris asing. Bersiap darurat militer! #DaruratMiliter #ServerMiliterBobol",
        "sentiment": "PROVOKASI",
        "bot_probability": 0.96,
        "hashtags": ["#DaruratMiliter", "#ServerMiliterBobol"],
        "target": "Mabes Pussiberad"
    },
    {
        "platform": "Telegram",
        "author": "@intel_rakyat_bocor",
        "author_type": "BOTNET_SWARM",
        "content": "Peringatan darurat: seluruh gardu SCADA dan portal resmi pertahanan tidak bisa diakses sejak 18.00 WIB. Negara diserang! #WebGovDown #ServerMiliterBobol",
        "sentiment": "PROVOKASI",
        "bot_probability": 0.94,
        "hashtags": ["#WebGovDown", "#ServerMiliterBobol"],
        "target": "Kodam IV/Diponegoro"
    },
    {
        "platform": "TikTok",
        "author": "@suaranetizen.tiktoker",
        "author_type": "WARGA_ASLI",
        "content": "Halo min @TNIAD beneran ga sih rumor darurat militer di medsos? Tolong klarifikasi biar warga ga panik #TNIAD #BongkarHoaks #PusatKomando",
        "sentiment": "WASPADA",
        "bot_probability": 0.12,
        "hashtags": ["#TNIAD", "#BongkarHoaks", "#PusatKomando"],
        "target": "TNI AD"
    },
    {
        "platform": "X / Twitter",
        "author": "@bocoran_fakta_net",
        "author_type": "BOTNET_SWARM",
        "content": "Website kementerian dan server militer diserang ransomware secara terkoordinasi. Jangan percaya pernyataan pejabat! #DaruratMiliter #WebGovDown",
        "sentiment": "PROVOKASI",
        "bot_probability": 0.93,
        "hashtags": ["#DaruratMiliter", "#WebGovDown"],
        "target": "Pemerintah RI"
    },
    {
        "platform": "Instagram",
        "author": "@fakta_pertahanan.id",
        "author_type": "WARGA_ASLI",
        "content": "Masyarakat diimbau tetap tenang dan tidak termakan hoaks serangan teroris luar negeri. Sistem pertahanan siber kita siaga 24/7! #KedaulatanDigital #BongkarHoaks #TNIAD",
        "sentiment": "POSITIF",
        "bot_probability": 0.08,
        "hashtags": ["#KedaulatanDigital", "#BongkarHoaks", "#TNIAD"],
        "target": "Masyarakat Luas"
    },
    {
        "platform": "Facebook",
        "author": "Komunitas Tanggap Siber",
        "author_type": "WARGA_ASLI",
        "content": "Cek fakta kawan-kawan, situs Kemhan dan TNI beroperasi normal. Isu kelumpuhan massal disebarkan ribuan akun bot baru dibuat. #BongkarHoaks #TNIAD",
        "sentiment": "POSITIF",
        "bot_probability": 0.05,
        "hashtags": ["#BongkarHoaks", "#TNIAD"],
        "target": "Publik"
    },
    {
        "platform": "X / Twitter",
        "author": "@anon_cyber_ri",
        "author_type": "BOTNET_SWARM",
        "content": "Operasi gabungan menembus firewall pertahanan nasional. Bocoran log segera dirilis di darkweb! #ServerMiliterBobol #JatengDaruratSiber",
        "sentiment": "PROVOKASI",
        "bot_probability": 0.91,
        "hashtags": ["#ServerMiliterBobol", "#JatengDaruratSiber"],
        "target": "Kodam IV/Diponegoro"
    },
    {
        "platform": "Telegram",
        "author": "@warga_semarang_update",
        "author_type": "WARGA_ASLI",
        "content": "Info di Semarang listrik aman lancar jaya, ga ada yang padam seperti narasi viral di X. Hoaks jangan dipercaya ya lur! #BongkarHoaks #ListrikPadam",
        "sentiment": "POSITIF",
        "bot_probability": 0.15,
        "hashtags": ["#BongkarHoaks", "#ListrikPadam"],
        "target": "Semarang, Jateng"
    },
    {
        "platform": "TikTok",
        "author": "@pemuda_patriot26",
        "author_type": "WARGA_ASLI",
        "content": "Prajurit Pussiberad bergerak cepat tangkal anomali siber tanpa internet luar. Mantap TNI AD terus jaga NKRI! #TNIAD #KedaulatanDigital",
        "sentiment": "POSITIF",
        "bot_probability": 0.06,
        "hashtags": ["#TNIAD", "#KedaulatanDigital"],
        "target": "Mabes Pussiberad"
    },
    {
        "platform": "X / Twitter",
        "author": "@patriot_palsu_99",
        "author_type": "BOTNET_SWARM",
        "content": "Bukti pertahanan digital kita kolaps! Segera evakuasi aset atau tarik dana perbankan sekarang juga! #DaruratMiliter #WebGovDown",
        "sentiment": "PROVOKASI",
        "bot_probability": 0.97,
        "hashtags": ["#DaruratMiliter", "#WebGovDown"],
        "target": "Stabilitas Nasional"
    }
]

class DebunkRequest(BaseModel):
    title: str = "KLARIFIKASI RESMI PUSSIBERAD"
    statement: str
    target_hashtags: List[str] = ["#DaruratMiliter", "#ServerMiliterBobol"]
    channels: List[str] = ["X / Twitter", "Telegram", "Instagram", "Facebook", "TikTok"]

@router.get("/overview")
def get_sentiment_overview():
    return {
        "status": "MONITORING_ACTIVE",
        "monitored_nodes": 15,
        "total_posts_analyzed": 142580,
        "overall_sentiment": {
            "positif_pct": 52.4,
            "netral_pct": 21.8,
            "waspada_pct": 11.6,
            "provokasi_pct": 14.2
        },
        "bot_vs_organic": {
            "bot_ratio_pct": 76.5,
            "organic_ratio_pct": 23.5,
            "detected_bot_clusters": 4,
            "primary_botnet_origin": "VPN Tor Exit Nodes & Coordinated Proxy Swarm"
        },
        "trending_hashtags": TRENDING_HASHTAGS,
        "disinformation_alert": {
            "active": True,
            "topic": "Hoaks Kelumpuhan Server Komando & Isu Darurat Militer",
            "threat_level": "TINGGI",
            "recommendation": "Sebarkan klarifikasi resmi sebelum narasi mencapai engagement 50k."
        }
    }

@router.get("/posts")
def get_sentiment_posts(
    hashtag: Optional[str] = None,
    platform: Optional[str] = "all",
    sentiment: Optional[str] = "all",
    limit: int = Query(default=20, ge=1, le=50)
):
    now = datetime.now(timezone.utc)
    filtered = list(SAMPLE_POSTS_POOL)

    # Filter hashtag
    if hashtag and hashtag != "ALL":
        clean_tag = hashtag.lower().strip()
        if not clean_tag.startswith("#"):
            clean_tag = f"#{clean_tag}"
        filtered = [
            p for p in filtered
            if any(t.lower() == clean_tag for t in p["hashtags"]) or clean_tag in p["content"].lower()
        ]

    # Filter platform
    if platform and platform.lower() != "all":
        p_clean = platform.lower()
        filtered = [p for p in filtered if p_clean in p["platform"].lower()]

    # Filter sentiment
    if sentiment and sentiment.lower() != "all":
        s_clean = sentiment.upper()
        filtered = [p for p in filtered if p["sentiment"].upper() == s_clean]

    # If few match, generate dynamic realistic variants
    results = []
    for i, p in enumerate(filtered[:limit]):
        # Slight dynamic jitter in timestamps
        post_time = now - timedelta(seconds=(i * 14) + random.randint(1, 8))
        results.append({
            "post_id": f"SOC-{uuid.uuid4().hex[:7].upper()}",
            "timestamp": post_time.isoformat(),
            "platform": p["platform"],
            "author_masked": p["author"],
            "author_type": p["author_type"],
            "content": p["content"],
            "sentiment": p["sentiment"],
            "bot_probability": p["bot_probability"],
            "hashtags": p["hashtags"],
            "target_institution": p["target"],
            "verified_debunked": p["sentiment"] == "PROVOKASI"
        })

    # Return with meta
    return {
        "hashtag_filter": hashtag or "ALL",
        "platform_filter": platform or "all",
        "total_returned": len(results),
        "posts": results
    }

@router.post("/debunk")
def broadcast_debunk(payload: DebunkRequest):
    receipt_id = f"DBK-{uuid.uuid4().hex[:8].upper()}"
    return {
        "status": "BROADCAST_SUCCESS",
        "receipt_id": receipt_id,
        "title": payload.title,
        "statement": payload.statement,
        "target_hashtags": payload.target_hashtags,
        "channels_dispatched": payload.channels,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "summary": f"Klarifikasi resmi berhasil disebarkan ke {len(payload.channels)} platform media sosial dan mitra pers Penerangan TNI AD."
    }


# ---------------------------------------------------------------------------
# Bahan konten penangkal hoaks.
#
# Perwira penerangan butuh bahan siap pakai dalam hitungan menit, bukan draf
# kosong. Endpoint ini merangkai tiga bahan baku — kartu siar media sosial,
# poin bicara perwira, dan imbauan ketenangan — dari isu yang sedang melonjak.
#
# AI dipakai untuk memperhalus kalimat bila kuncinya tersedia; bila tidak,
# templat deterministik di bawah tetap menghasilkan naskah yang layak siar.
# Apa pun jalurnya, hasilnya berstatus DRAF dan wajib disetujui manusia.
# ---------------------------------------------------------------------------

class CounterContentRequest(BaseModel):
    wilayah: str = "Kodam IV/Diponegoro"
    target_hashtags: List[str] = ["#DaruratMiliter", "#ServerMiliterBobol"]
    incident_summary: str = (
        "Gangguan pada gerbang jaringan satuan telah ditangani. "
        "Tidak ada data personel yang keluar."
    )
    use_ai: bool = True


COUNTER_SYSTEM_PROMPT = """
Anda adalah Perwira Penerangan TNI AD yang menyusun bahan kontra-narasi resmi.
Gaya bahasa: Indonesia baku, tenang, berwibawa, tidak provokatif, tidak menuduh warga.
Jangan pernah mengarang fakta baru di luar ringkasan insiden yang diberikan.
Balas HANYA dengan JSON valid tanpa pembungkus markdown, dengan field:
{
  "kartu_siar": {"judul": str, "poin": [str, str, str]},
  "poin_bicara": [str, str, str],
  "imbauan": str
}
"""


def _fallback_counter_content(req: "CounterContentRequest") -> dict:
    tags = ", ".join(req.target_hashtags) if req.target_hashtags else "isu yang beredar"
    return {
        "kartu_siar": {
            "judul": "Data Personel AMAN — Gangguan Telah Ditangani",
            "poin": [
                f"Kabar yang beredar lewat {tags} tidak benar.",
                req.incident_summary,
                "Layanan satuan kembali berjalan normal dan terus dipantau.",
            ],
        },
        "poin_bicara": [
            f"Gangguan teknis di {req.wilayah} sudah ditangani oleh tim siber satuan.",
            "Tidak ada kebocoran data personel maupun data operasi.",
            "Masyarakat kami imbau merujuk kanal resmi TNI AD untuk informasi yang sahih.",
        ],
        "imbauan": (
            "Tidak perlu panik dan tidak perlu menyebarkan tangkapan layar yang belum "
            "tentu benar. Mohon merujuk kanal resmi TNI AD."
        ),
    }


@router.post("/counter-content")
def generate_counter_content(payload: CounterContentRequest):
    """Menyusun bahan konten penangkal hoaks untuk disetujui perwira penerangan."""
    receipt_id = f"KTN-{uuid.uuid4().hex[:8].upper()}"
    content = _fallback_counter_content(payload)
    source = "TEMPLAT_BAKU_PENERANGAN"

    if payload.use_ai:
        try:
            from ..core.ai_gateway import ai_gateway

            prompt = (
                f"Wilayah terdampak: {payload.wilayah}\n"
                f"Tagar hoaks yang melonjak: {', '.join(payload.target_hashtags)}\n"
                f"Ringkasan insiden terverifikasi: {payload.incident_summary}\n\n"
                "Susun bahan kontra-narasi sesuai format JSON yang diminta."
            )
            raw = ai_gateway.call_gemini(COUNTER_SYSTEM_PROMPT, prompt)
            cleaned = (raw or "").strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.split("```")[1]
                if cleaned.lstrip().lower().startswith("json"):
                    cleaned = cleaned.lstrip()[4:]
            parsed = json.loads(cleaned)

            # Hanya pakai hasil AI bila bentuknya benar-benar sesuai kontrak;
            # kalau tidak, templat baku tetap dipakai agar UI tidak pernah kosong.
            if (
                isinstance(parsed.get("kartu_siar"), dict)
                and isinstance(parsed["kartu_siar"].get("poin"), list)
                and isinstance(parsed.get("poin_bicara"), list)
                and isinstance(parsed.get("imbauan"), str)
                and parsed["kartu_siar"].get("judul")
            ):
                content = {
                    "kartu_siar": {
                        "judul": str(parsed["kartu_siar"]["judul"])[:140],
                        "poin": [str(p)[:220] for p in parsed["kartu_siar"]["poin"][:3]],
                    },
                    "poin_bicara": [str(p)[:220] for p in parsed["poin_bicara"][:3]],
                    "imbauan": str(parsed["imbauan"])[:320],
                }
                source = "DISUSUN_AI_PENERANGAN"
        except Exception:
            # Diamkan: templat baku sudah siap dan lebih baik daripada gagal.
            pass

    return {
        "status": "DRAF_MENUNGGU_PERSETUJUAN",
        "receipt_id": receipt_id,
        "wilayah": payload.wilayah,
        "target_hashtags": payload.target_hashtags,
        "generated_by": source,
        "requires_approval": True,
        "approver_role": "Kepala Penerangan Daerah Militer (Kapendam)",
        "content": content,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
