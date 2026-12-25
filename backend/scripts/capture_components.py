import os
import time
from playwright.sync_api import sync_playwright

edge_path = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
chrome_path = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
browser_path = edge_path if os.path.exists(edge_path) else chrome_path

out_dir = r'd:\Andya\Lomba\kartikacyber\frontend\public\screenshots'
os.makedirs(out_dir, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=browser_path,
        args=['--window-size=1600,1100', '--force-device-scale-factor=1.5']
    )
    context = browser.new_context(viewport={'width': 1600, 'height': 1100})
    page = context.new_page()

    # 1. PETA KOMANDO
    page.goto('http://localhost:5173/#/peta-komando')
    page.wait_for_timeout(2500)

    # 01: Header
    page.locator('header').screenshot(path=os.path.join(out_dir, '01_tactical_header.png'))
    print("OK: 01_tactical_header.png")

    # 02: Status overview cards
    cards = page.locator('div.grid.grid-cols-1.md\\:grid-cols-3.gap-5').first
    if cards.count() > 0:
        cards.screenshot(path=os.path.join(out_dir, '02_status_overview_cards.png'))
        print("OK: 02_status_overview_cards.png")

    # 03: Peta 15 Kodam
    peta = page.locator('div.tactical-card').first
    if peta.count() > 0:
        peta.screenshot(path=os.path.join(out_dir, '03_peta_15_kodam.png'))
        print("OK: 03_peta_15_kodam.png")

    # 04: Inspector Panel
    inspector = page.locator('div.lg\\:col-span-1').first
    if inspector.count() > 0:
        inspector.screenshot(path=os.path.join(out_dir, '04_kodam_inspector_panel.png'))
        print("OK: 04_kodam_inspector_panel.png")

    # 2. SUMBER DATA CRUD
    page.goto('http://localhost:5173/#/sumber-data')
    page.wait_for_timeout(1500)
    
    # 05: Table CRUD
    table_card = page.locator('div.space-y-6').first
    if table_card.count() > 0:
        table_card.screenshot(path=os.path.join(out_dir, '05_sumber_data_crud_table.png'))
        print("OK: 05_sumber_data_crud_table.png")

    # 06: Modal Tambah Sumber Data
    btn_add = page.locator('button:has-text("Tambah Sumber Data")')
    if btn_add.count() > 0:
        btn_add.click()
        page.wait_for_timeout(700)
        modal_box = page.locator('div.relative.bg-white.rounded-2xl').first
        if modal_box.count() > 0:
            modal_box.screenshot(path=os.path.join(out_dir, '06_modal_tambah_sumber_data.png'))
            print("OK: 06_modal_tambah_sumber_data.png")
        btn_cancel = page.locator('button:has-text("Batal")')
        if btn_cancel.count() > 0:
            btn_cancel.click()
            page.wait_for_timeout(400)

    # 3. STREAM TELEMETRI LIVE
    page.goto('http://localhost:5173/#/eksplorasi-data')
    page.wait_for_timeout(1500)
    stream_card = page.locator('div.space-y-6').first
    if stream_card.count() > 0:
        stream_card.screenshot(path=os.path.join(out_dir, '07_stream_telemetri_live.png'))
        print("OK: 07_stream_telemetri_live.png")

    # 4. KORELASI & GRAF
    page.goto('http://localhost:5173/#/korelasi-graf')
    page.wait_for_timeout(2000)
    
    # 08: Graph canvas container
    graph_box = page.locator('div.space-y-5').first
    if graph_box.count() > 0:
        graph_box.screenshot(path=os.path.join(out_dir, '08_palantir_ontology_graph.png'))
        print("OK: 08_palantir_ontology_graph.png")

    # 09: Modal Link Inspector (click on evidence card)
    ev_card = page.locator('div[title*="Inspeksi Rantai Keterkaitan"]').first
    if ev_card.count() > 0:
        ev_card.click()
        page.wait_for_timeout(800)
        link_modal = page.locator('div.relative.bg-white.rounded-2xl').first
        if link_modal.count() > 0:
            link_modal.screenshot(path=os.path.join(out_dir, '09_modal_inspeksi_rantai_graf.png'))
            print("OK: 09_modal_inspeksi_rantai_graf.png")
        close_btn = page.locator('button:has-text("Tutup Inspeksi")')
        if close_btn.count() > 0:
            close_btn.click()
            page.wait_for_timeout(400)

    # 5. MEJA KOMANDO
    page.goto('http://localhost:5173/#/meja-komando')
    page.wait_for_timeout(1500)
    
    # 10: Action Desk Controls
    action_panel = page.locator('div.space-y-6').first
    if action_panel.count() > 0:
        action_panel.screenshot(path=os.path.join(out_dir, '10_meja_komando_actions.png'))
        print("OK: 10_meja_komando_actions.png")

    # 11: Audit log table
    audit_table = page.locator('div:has-text("BUKU KAS AUDIT AKSI KOMANDO WILAYAH")').locator('..').locator('..').first
    if audit_table.count() > 0:
        audit_table.screenshot(path=os.path.join(out_dir, '11_receipt_audit_log_table.png'))
        print("OK: 11_receipt_audit_log_table.png")

    # 6. SITREP MILITER MODAL
    page.goto('http://localhost:5173/#/peta-komando')
    page.wait_for_timeout(1000)
    sitrep_nav = page.locator('button:has-text("SITREP")').first
    if sitrep_nav.count() > 0:
        sitrep_nav.click()
        page.wait_for_timeout(1000)
        sitrep_box = page.locator('div.relative.bg-white.rounded-2xl').first
        if sitrep_box.count() > 0:
            sitrep_box.screenshot(path=os.path.join(out_dir, '12_sitrep_militer_official.png'))
            print("OK: 12_sitrep_militer_official.png")

    browser.close()
    print("CAPTURE FINISHED SUCCESSFULLY!")
