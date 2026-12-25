import random
import uuid
import hashlib
from datetime import datetime, timezone
from ..models.ontology import SocialPost

COGNITIVE_TEMPLATES = [
    {
        "target": "Kodam IV/Diponegoro",
        "hashtags": ["#ServerMiliterBobol", "#TNIADGagalProteksi", "#JatengDaruratSiber"],
        "messages": [
            "Gawat! Server Komando Kodam IV Semarang baru saja jebol diretas asing, gardu listrik markas padam total!",
            "Kacau, sistem kendali di Kodam IV tidak bisa diakses sama sekali sejak sore tadi. Keamanan kita sangat lemah!",
            "Breaking: Dugaan kebocoran data rahasia personil Kodam IV Diponegoro diperjualbelikan di forum gelap!"
        ]
    },
    {
        "target": "Kodam Jaya",
        "hashtags": ["#IbukotaLumpuh", "#SiberJayaBobol", "#PusatKomandoDown"],
        "messages": [
            "Jaringan komando pertahanan ibukota Kodam Jaya dilaporkan mengalami gangguan fatal sore ini. Waspada!",
            "Klarifikasi dong @TNIAD, benarkah sistem koordinasi taktis Kodam Jaya kena serangan siber asing?"
        ]
    },
    {
        "target": "Mabes Pussiberad",
        "hashtags": ["#PussiberadDiserang", "#PertahananSiberLemah", "#NasionalDaruratSiber"],
        "messages": [
            "Ironis! Pusat Siber Angkatan Darat sendiri dikabarkan terkena intrusi serentak dari kelompok hacker APT luar!",
            "Serangan siber masif melumpuhkan simpul komunikasi pusat! Apakah pertahanan nasional kita siap?"
        ]
    },
    {
        "target": "Kodam VI/Mulawarman",
        "hashtags": ["#IKNSiberDown", "#KalimantanBlackout", "#RadarIKNLumpuh"],
        "messages": [
            "Gardu daya pertahanan di wilayah penyangga IKN Kodam VI Mulawarman dikabarkan padam akibat sabotase siber!",
            "Heboh! Sistem pengamanan objek vital nasional di Kalimantan Timur diretas sindikat luar negeri!"
        ]
    },
    {
        "target": "Kodam XVII/Cenderawasih",
        "hashtags": ["#PapuaPutusKoneksi", "#KomandoTimurDown", "#SabotaseJaringanPapua"],
        "messages": [
            "Jaringan komunikasi satelit markas Kodam XVII Cenderawasih Jayapura putus total! Diduga diserang hacker!",
            "Warga panik, listrik dan jaringan sekitar pangkalan di Jayapura padam bersamaan dengan isu peretasan data!"
        ]
    },
    {
        "target": "Kodam I/Bukit Barisan",
        "hashtags": ["#SumutDaruratSiber", "#BukitBarisanDown", "#ServerMedanBocoran"],
        "messages": [
            "Server logistik pertahanan wilayah Sumatera Utara Kodam I Bukit Barisan dikabarkan lumpuh mendadak!",
            "Beredar tangkapan layar data internal markas Medan di grup Telegram anonim!"
        ]
    },
    {
        "target": "Kodam V/Brawijaya",
        "hashtags": ["#JatimBlackout", "#BrawijayaDiretas", "#SurabayaSiberKrisis"],
        "messages": [
            "Sistem gardu listrik dan intranet komando di Surabaya mengalami anomali serentak malam ini!",
            "Benarkah jaringan pertahanan Jawa Timur sedang dilumpuhkan oleh operasi botnet asing?"
        ]
    },
    {
        "target": "Kodam XIV/Hasanuddin",
        "hashtags": ["#MakassarSiberLumpuh", "#SulawesiBlackout", "#DataTimurBocor"],
        "messages": [
            "Pusat kendali teritorial Makassar Kodam Hasanuddin dikabarkan tidak bisa diakses akibat serangan DDoS masif!"
        ]
    }
]

BOT_HANDLES = [
    "@oposisi_garis_depan", "@rakyat_kritis_88", "@anon_nusantara_01",
    "@patriot_palsu_99", "@kabar_tersembunyi_id", "@bocoran_fakta_net",
    "@radar_konspirasi_id", "@suara_netizen_panik"
]

def generate_mock_cognitive_post(force_target: str = None) -> SocialPost:
    if force_target and force_target not in ("NASIONAL", "Seluruh Indonesia (15 Kodam)"):
        template = next((t for t in COGNITIVE_TEMPLATES if t["target"] == force_target), None)
        if not template:
            clean_tag = force_target.replace("Kodam ", "").replace("/", "").replace(" ", "")
            template = {
                "target": force_target,
                "hashtags": [f"#{clean_tag}Diserang", "#ServerMiliterBobol", "#DaruratSiberNasional"],
                "messages": [
                    f"Gawat! Jaringan komunikasi dan gardu daya di markas {force_target} dilaporkan lumpuh akibat serangan siber asing!",
                    f"Beredar isu kebocoran data personil di wilayah {force_target}, masyarakat diminta waspada!"
                ]
            }
    else:
        template = random.choice(COGNITIVE_TEMPLATES)
        
    post_id = f"COG-{uuid.uuid4().hex[:8].upper()}"
    author = random.choice(BOT_HANDLES)
    content = random.choice(template["messages"])
    hashtags = template["hashtags"]
    target = template["target"]
    
    now_utc = datetime.now(timezone.utc)
    hash_seed = f"{author}:{target}:{content}:{now_utc.isoformat()}"
    sha256 = hashlib.sha256(hash_seed.encode()).hexdigest()
    
    return SocialPost(
        post_id=post_id,
        timestamp=now_utc,
        platform="X / Twitter" if random.random() > 0.3 else "Telegram Channel",
        author_masked=author,
        content=f"{content} {' '.join(hashtags)}",
        hashtags=hashtags,
        bot_probability=round(random.uniform(0.85, 0.98), 2),
        target_institution=target,
        sha256_hash=sha256
    )
