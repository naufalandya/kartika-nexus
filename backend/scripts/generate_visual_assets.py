import os
from PIL import Image, ImageDraw, ImageFont

frontend_dir = r"d:\Andya\Lomba\kartikacyber\frontend\public\images"
docs_dir = r"d:\Andya\Lomba\kartikacyber\docs\images"
os.makedirs(frontend_dir, exist_ok=True)
os.makedirs(docs_dir, exist_ok=True)

def get_font(size, bold=False):
    font_paths = [
        r"C:\Windows\Fonts\segoeuib.ttf" if bold else r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf"
    ]
    for p in font_paths:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

# -------------------------------------------------------------------
# SLIDE 1: MASALAH OPERASIONAL (FOTO GRAFIS DUA SILO & BAHAYA 23 MENIT)
# -------------------------------------------------------------------
def create_slide_1():
    W, H = 1200, 680
    img = Image.new("RGB", (W, H), "#F8FAFC")
    draw = ImageDraw.Draw(img)

    # Top Banner
    draw.rectangle([0, 0, W, 80], fill="#0F172A")
    draw.text((40, 25), "LATAR BELAKANG: DUA SILO PERTAHANAN SALING TIDAK TAHU", fill="#FFFFFF", font=get_font(22, True))
    draw.text((920, 30), "STUDI KASUS NYATA", fill="#EF4444", font=get_font(14, True))

    # Grid
    for x in range(0, W, 40):
        draw.line([(x, 80), (x, H)], fill="#E2E8F0", width=1)
    for y in range(80, H, 40):
        draw.line([(0, y), (W, y)], fill="#E2E8F0", width=1)

    # Silo 1: Tim Siber Militer
    draw.rounded_rectangle([60, 120, 420, 520], radius=16, fill="#FFFFFF", outline="#3B82F6", width=3)
    draw.rounded_rectangle([60, 120, 420, 180], radius=16, fill="#EFF6FF", outline="#93C5FD", width=1)
    draw.text((80, 135), "TIM SIBER / SOC MILITER", fill="#1E3A8A", font=get_font(18, True))
    draw.text((80, 158), "Hanya memantau router & server", fill="#3B82F6", font=get_font(13))

    draw.rounded_rectangle([80, 200, 400, 310], radius=10, fill="#F8FAFC", outline="#E2E8F0", width=1)
    draw.text((95, 215), "Data yang Dilihat:", fill="#475569", font=get_font(12, True))
    draw.text((95, 240), "[✓] Ada serangan ke Port 502", fill="#0F172A", font=get_font(14, True))
    draw.text((95, 270), "[✓] IP Asing: 185.220.101.45", fill="#0F172A", font=get_font(14))

    draw.rounded_rectangle([80, 330, 400, 500], radius=10, fill="#FEF2F2", outline="#FCA5A5", width=2)
    draw.text((95, 345), "MASALAH BESAR:", fill="#991B1B", font=get_font(13, True))
    draw.text((95, 375), "BUTA MEDIA SOSIAL!", fill="#DC2626", font=get_font(20, True))
    draw.text((95, 410), "Tidak tahu kalau musuh sedang\nmenggoreng isu ini di Twitter/X\nuntuk bikin rakyat panik!", fill="#7F1D1D", font=get_font(14))

    # Center Gap: 23 Menit
    draw.rounded_rectangle([440, 200, 760, 480], radius=16, fill="#FEF2F2", outline="#DC2626", width=3)
    draw.text((465, 225), "JENDELA KRITIS MUSUH", fill="#991B1B", font=get_font(16, True))
    draw.text((495, 260), "23 MENIT", fill="#DC2626", font=get_font(36, True))
    draw.text((475, 315), "Jeda Waktu Serangan Siber", fill="#7F1D1D", font=get_font(14, True))
    draw.text((475, 335), "ke Viralnya Hoaks Medsos", fill="#7F1D1D", font=get_font(14, True))
    draw.text((465, 375), "Jika klarifikasi terlambat\n23 menit, perang opini\nsudah kalah secara moral!", fill="#450A0A", font=get_font(13))

    # Silo 2: Tim Penerangan / Humas
    draw.rounded_rectangle([780, 120, 1140, 520], radius=16, fill="#FFFFFF", outline="#F59E0B", width=3)
    draw.rounded_rectangle([780, 120, 1140, 180], radius=16, fill="#FFFBEB", outline="#FDE68A", width=1)
    draw.text((800, 135), "TIM PENERANGAN (DISPENAD)", fill="#92400E", font=get_font(18, True))
    draw.text((800, 158), "Hanya memantau berita & medsos", fill="#D97706", font=get_font(13))

    draw.rounded_rectangle([800, 200, 1120, 310], radius=10, fill="#F8FAFC", outline="#E2E8F0", width=1)
    draw.text((815, 215), "Data yang Dilihat:", fill="#475569", font=get_font(12, True))
    draw.text((815, 240), "[✓] Tagar #ServerMiliterBobol", fill="#0F172A", font=get_font(14, True))
    draw.text((815, 270), "[✓] 500 Cuitan buzzer panik", fill="#0F172A", font=get_font(14))

    draw.rounded_rectangle([800, 330, 1120, 500], radius=10, fill="#FEF2F2", outline="#FCA5A5", width=2)
    draw.text((815, 345), "MASALAH BESAR:", fill="#991B1B", font=get_font(13, True))
    draw.text((815, 375), "BUTA LOG SERVER!", fill="#DC2626", font=get_font(20, True))
    draw.text((815, 410), "Tidak tahu apakah server\nmiliter beneran bobol atau\ncuma gertakan hoaks musuh!", fill="#7F1D1D", font=get_font(14))

    # Bottom summary
    draw.rounded_rectangle([60, 560, 1140, 640], radius=12, fill="#ECFDF5", outline="#10B981", width=2)
    draw.text((80, 582), "SOLUSI KARTIKA NEXUS:", fill="#065F46", font=get_font(18, True))
    draw.text((320, 584), "Melebur data teknis server militer + pantauan medsos ke 1 layar komando real-time!", fill="#047857", font=get_font(15, True))

    for path in [os.path.join(frontend_dir, "slide1_masalah_silo.png"), os.path.join(docs_dir, "slide1_masalah_silo.png")]:
        img.save(path, "PNG")
    print("Created slide1_masalah_silo.png")

# -------------------------------------------------------------------
# SLIDE 2: MULTI-SUMBER DATA (DARI MANA FISIK ASALNYA?)
# -------------------------------------------------------------------
def create_slide_2():
    W, H = 1200, 680
    img = Image.new("RGB", (W, H), "#F8FAFC")
    draw = ImageDraw.Draw(img)

    # Top Banner
    draw.rectangle([0, 0, W, 80], fill="#0F172A")
    draw.text((40, 25), "DARI MANA ASAL DATANYA? 3 SUMBER DATA FISIK MILITER NYATA", fill="#FFFFFF", font=get_font(22, True))
    draw.text((870, 30), "MULTI-SUMBER DATA", fill="#38BDF8", font=get_font(14, True))

    # Grid
    for x in range(0, W, 40):
        draw.line([(x, 80), (x, H)], fill="#E2E8F0", width=1)
    for y in range(80, H, 40):
        draw.line([(0, y), (W, y)], fill="#E2E8F0", width=1)

    sources = [
        {
            "badge": "SUMBER 1: JARINGAN MILITER",
            "title": "Gateway Router Kodam",
            "where": "Fisik: Router & Firewall di Markas Kodam/Korem",
            "data": "Isi Data: Paket lalu-lintas jaringan, upaya brute-force, traffic anomali dari IP asing.",
            "why": "Kenapa Penting: Mendeteksi penyusup yang mencoba masuk ke intranet TNI AD.",
            "box": [60, 120, 400, 480],
            "headerColor": "#EFF6FF",
            "textColor": "#1E3A8A",
            "borderColor": "#3B82F6"
        },
        {
            "badge": "SUMBER 2: INFRASTRUKTUR FISIK",
            "title": "SCADA & Gardu Daya",
            "where": "Fisik: Sensor listrik pangkalan & sistem radar",
            "data": "Isi Data: Perintah Modbus Port 502, status saklar daya, tegangan gardu listrik.",
            "why": "Kenapa Penting: Mencegah musuh mematikan listrik markas militer dari jarak jauh.",
            "box": [430, 120, 770, 480],
            "headerColor": "#FEF3C7",
            "textColor": "#92400E",
            "borderColor": "#F59E0B"
        },
        {
            "badge": "SUMBER 3: INTELIJEN SOSIAL",
            "title": "Radar Medsos X & Telegram",
            "where": "Fisik: Pantauan postingan publik di medsos & grup bot",
            "data": "Isi Data: Postingan tagar viral, persentase akun bot buzzer, sentimen provokasi.",
            "why": "Kenapa Penting: Mengetahui narasi hoaks apa yang sedang digoreng musuh ke publik.",
            "box": [800, 120, 1140, 480],
            "headerColor": "#EDE9FE",
            "textColor": "#5B21B6",
            "borderColor": "#8B5CF6"
        }
    ]

    for s in sources:
        bx = s["box"]
        draw.rounded_rectangle(bx, radius=16, fill="#FFFFFF", outline=s["borderColor"], width=2)
        draw.rounded_rectangle([bx[0], bx[1], bx[2], bx[1]+75], radius=16, fill=s["headerColor"], outline=s["borderColor"], width=1)
        draw.text((bx[0]+15, bx[1]+12), s["badge"], fill=s["textColor"], font=get_font(11, True))
        draw.text((bx[0]+15, bx[1]+32), s["title"], fill="#0F172A", font=get_font(18, True))

        # Content items
        draw.text((bx[0]+15, bx[1]+90), "Asal Fisik:", fill="#64748B", font=get_font(12, True))
        draw.text((bx[0]+15, bx[1]+110), s["where"], fill="#0F172A", font=get_font(13))

        draw.text((bx[0]+15, bx[1]+175), "Isi Data Mentah:", fill="#64748B", font=get_font(12, True))
        draw.text((bx[0]+15, bx[1]+195), s["data"], fill="#334155", font=get_font(13))

        draw.rounded_rectangle([bx[0]+12, bx[1]+300, bx[2]-12, bx[1]+430], radius=10, fill="#F8FAFC", outline="#E2E8F0", width=1)
        draw.text((bx[0]+22, bx[1]+315), "KENAPA HARUS DIPANTAU?", fill=s["textColor"], font=get_font(12, True))
        draw.text((bx[0]+22, bx[1]+340), s["why"], fill="#475569", font=get_font(13))

    # Big Arrow down to Unified Engine
    draw.rounded_rectangle([60, 520, 1140, 640], radius=14, fill="#0F172A", outline="#334155", width=2)
    draw.text((80, 545), "SEMUA DIKUMPULKAN KE DALAM KARTIKA NEXUS DALAM HITUNGAN MILIDETIK", fill="#38BDF8", font=get_font(17, True))
    draw.text((80, 580), "Pengguna tidak perlu pusing urusan database/server di belakang layar — yang penting: Anda tahu dari mana serangan berasal!", fill="#CBD5E1", font=get_font(14))

    for path in [os.path.join(frontend_dir, "slide2_multi_sumber_data.png"), os.path.join(docs_dir, "slide2_multi_sumber_data.png")]:
        img.save(path, "PNG")
    print("Created slide2_multi_sumber_data.png")

# -------------------------------------------------------------------
# SLIDE 3: KORELASI GRAF PALANTIR (HUBUNGAN SIBER & MEDSOS)
# -------------------------------------------------------------------
def create_slide_3():
    W, H = 1200, 680
    img = Image.new("RGB", (W, H), "#F8FAFC")
    draw = ImageDraw.Draw(img)

    # Top Banner
    draw.rectangle([0, 0, W, 80], fill="#0F172A")
    draw.text((40, 25), "KORELASI PALANTIR: MEMBUKTIKAN SERANGAN FISIK & MEDSOS SATU DALANG", fill="#FFFFFF", font=get_font(22, True))
    draw.text((910, 30), "ANALISIS HUBUNGAN", fill="#F59E0B", font=get_font(14, True))

    # Grid
    for x in range(0, W, 40):
        draw.line([(x, 80), (x, H)], fill="#E2E8F0", width=1)
    for y in range(80, H, 40):
        draw.line([(0, y), (W, y)], fill="#E2E8F0", width=1)

    # Node: Threat Actor (Top)
    draw.rounded_rectangle([450, 110, 750, 195], radius=16, fill="#FEF2F2", outline="#EF4444", width=3)
    draw.text((470, 125), "DALANG UTAMA (APT ASING)", fill="#DC2626", font=get_font(13, True))
    draw.text((470, 148), "Kelompok: STORM-0492", fill="#7F1D1D", font=get_font(20, True))

    # Lines to left and right
    draw.line([(520, 195), (250, 260)], fill="#DC2626", width=4)
    draw.text((310, 210), "1. Melancarkan Serangan Teknis", fill="#B91C1C", font=get_font(13, True))

    draw.line([(680, 195), (950, 260)], fill="#7C3AED", width=4)
    draw.text((750, 210), "2. Menggerakkan Buzzer Bot", fill="#6D28D9", font=get_font(13, True))

    # Left: SCADA Gardu Listrik Kodam IV
    draw.rounded_rectangle([80, 260, 420, 420], radius=16, fill="#EFF6FF", outline="#3B82F6", width=2)
    draw.text((100, 280), "MEDAN SIBER TEKNIS", fill="#1D4ED8", font=get_font(13, True))
    draw.text((100, 305), "Eksploitasi SCADA Gardu Daya", fill="#1E3A8A", font=get_font(18, True))
    draw.text((100, 340), "Target: Gardu Listrik Kodam IV\nVektor: Modbus TCP Port 502\nTujuan: Mematikan pasokan listrik markas!", fill="#475569", font=get_font(13))

    # Right: Botnet Disinformasi
    draw.rounded_rectangle([780, 260, 1120, 420], radius=16, fill="#FFFBEB", outline="#F59E0B", width=2)
    draw.text((800, 280), "MEDAN KOGNITIF SOSIAL", fill="#B45309", font=get_font(13, True))
    draw.text((800, 305), "500 Akun Buzzer Terkoordinasi", fill="#78350F", font=get_font(18, True))
    draw.text((800, 340), "Tagar: #ServerMiliterBobol\nPlatform: X/Twitter & Telegram\nTujuan: Memicu kepanikan publik di medsos!", fill="#475569", font=get_font(13))

    # Gold Bar Correlation
    draw.line([(420, 340), (780, 340)], fill="#F59E0B", width=8)
    draw.rounded_rectangle([480, 305, 720, 375], radius=12, fill="#FEF3C7", outline="#D97706", width=3)
    draw.text((495, 318), "TERKORELASI 94%", fill="#92400E", font=get_font(16, True))
    draw.text((510, 342), "Jeda Waktu: < 15 Detik", fill="#78350F", font=get_font(12, True))

    # Bottom Explanation
    draw.rounded_rectangle([80, 470, 1120, 640], radius=14, fill="#F8FAFC", outline="#CBD5E1", width=2)
    draw.text((100, 495), "KENAPA KORELASI INI PENTING BAGI KOMANDAN?", fill="#0F172A", font=get_font(17, True))
    draw.text((100, 530), "Komandan sekarang punya BUKTI TELAK: Pemadaman listrik di markas bukan gangguan teknis biasa,\nmelainkan disengaja musuh agar postingan hoaks di medsos terlihat benar di mata publik!", fill="#334155", font=get_font(14))
    draw.text((100, 590), "Status Siaga dinaikkan ke SIAGA 1 secara otomatis oleh sistem.", fill="#DC2626", font=get_font(14, True))

    for path in [os.path.join(frontend_dir, "slide3_korelasi_graf.png"), os.path.join(docs_dir, "slide3_korelasi_graf.png")]:
        img.save(path, "PNG")
    print("Created slide3_korelasi_graf.png")

# -------------------------------------------------------------------
# SLIDE 4: SOLUSI AKSI 1-KLIK (FIREWALL + RILIS PERS + TELEGRAM)
# -------------------------------------------------------------------
def create_slide_4():
    W, H = 1200, 680
    img = Image.new("RGB", (W, H), "#F8FAFC")
    draw = ImageDraw.Draw(img)

    # Top Banner
    draw.rectangle([0, 0, W, 80], fill="#0F172A")
    draw.text((40, 25), "SOLUSI INSTAN: 3 AKSI 1-KLIK UNTUK MENANGKAN PERANG HIBRIDA", fill="#FFFFFF", font=get_font(22, True))
    draw.text((930, 30), "AKSI MITIGASI", fill="#10B981", font=get_font(14, True))

    # Grid
    for x in range(0, W, 40):
        draw.line([(x, 80), (x, H)], fill="#E2E8F0", width=1)
    for y in range(80, H, 40):
        draw.line([(0, y), (W, y)], fill="#E2E8F0", width=1)

    steps = [
        {
            "num": "1",
            "title": "ISOLASI FIREWALL",
            "sub": "Tindakan Tim Siber (SOC)",
            "desc": "Sistem otomatis membuatkan kode blokir iptables & Suricata.\n\nTinggal salin 1-klik untuk menutup akses IP penyerang di router Kodam.",
            "color": "#10B981",
            "box": [60, 130, 400, 510]
        },
        {
            "num": "2",
            "title": "RILIS KLARIFIKASI",
            "sub": "Tindakan Tim Humas (Dispenad)",
            "desc": "Sistem otomatis membuatkan Fact-Sheet siaran pers resmi.\n\nBisa langsung diunggah ke publik dalam 5 menit sebelum hoaks viral!",
            "color": "#F59E0B",
            "box": [430, 130, 770, 510]
        },
        {
            "num": "3",
            "title": "TELEGRAM RAHASIA",
            "sub": "Laporan ke Panglima TNI",
            "desc": "Sistem otomatis menyusun dokumen SITREP militer lengkap.\n\nSiap cetak atau dikirim via jalur sandi ke meja KASAD dan Panglima.",
            "color": "#3B82F6",
            "box": [800, 130, 1140, 510]
        }
    ]

    for s in steps:
        bx = s["box"]
        draw.rounded_rectangle(bx, radius=16, fill="#FFFFFF", outline="#CBD5E1", width=2)
        draw.rounded_rectangle([bx[0], bx[1], bx[2], bx[1]+80], radius=16, fill="#F8FAFC", outline="#E2E8F0", width=1)

        draw.ellipse([bx[0]+15, bx[1]+15, bx[0]+60, bx[1]+60], fill=s["color"])
        draw.text((bx[0]+30, bx[1]+22), s["num"], fill="#FFFFFF", font=get_font(24, True))

        draw.text((bx[0]+75, bx[1]+20), s["title"], fill="#0F172A", font=get_font(18, True))
        draw.text((bx[0]+75, bx[1]+48), s["sub"], fill="#64748B", font=get_font(12))

        draw.text((bx[0]+20, bx[1]+110), s["desc"], fill="#334155", font=get_font(14))

        # Big Ready Button
        draw.rounded_rectangle([bx[0]+20, bx[3]-65, bx[2]-20, bx[3]-20], radius=10, fill=s["color"])
        draw.text((bx[0]+65, bx[3]-50), "SIAP PAKAI 1-KLIK", fill="#FFFFFF", font=get_font(14, True))

    # Bottom summary
    draw.rounded_rectangle([60, 550, 1140, 630], radius=12, fill="#ECFDF5", outline="#10B981", width=2)
    draw.text((80, 575), "HASIL AKHIR:", fill="#065F46", font=get_font(18, True))
    draw.text((220, 577), "Jendela kerentanan 23 menit dipangkas jadi 30 detik. Serangan terisolasi, hoaks mati sebelum viral!", fill="#047857", font=get_font(15, True))

    for path in [os.path.join(frontend_dir, "slide4_aksi_solusi.png"), os.path.join(docs_dir, "slide4_aksi_solusi.png")]:
        img.save(path, "PNG")
    print("Created slide4_aksi_solusi.png")

if __name__ == "__main__":
    create_slide_1()
    create_slide_2()
    create_slide_3()
    create_slide_4()
    print("Clean visual slides generated!")
