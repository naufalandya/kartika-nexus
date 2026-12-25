import os
import shutil
from playwright.sync_api import sync_playwright

edge_path = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
chrome_path = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
browser_path = edge_path if os.path.exists(edge_path) else chrome_path

exports_dir = r'd:\Andya\Lomba\kartikacyber\exports'
os.makedirs(exports_dir, exist_ok=True)
pdf_dir = r'd:\Andya\Lomba\kartikacyber\proposal-dossier\pdf'
os.makedirs(pdf_dir, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=browser_path,
        args=['--window-size=1600,1200']
    )
    context = browser.new_context(viewport={'width': 1600, 'height': 1200})
    page = context.new_page()

    # 1. GENERATE PROPOSAL PDF FROM A4 OVERLAY
    print("Generating Professional Proposal PDF from A4 Overlay...")
    page.goto('http://127.0.0.1:8899/')
    page.wait_for_timeout(1500)
    
    # Open A4 Preview for Proposal
    page.locator('text=Preview Fullscreen A4').first.click()
    page.wait_for_timeout(1000)

    proposal_pdf = os.path.join(exports_dir, 'PROPOSAL_KARTIKA_NEXUS_2026.pdf')
    page.pdf(
        path=proposal_pdf,
        format='A4',
        print_background=True,
        margin={'top': '10mm', 'bottom': '10mm', 'left': '10mm', 'right': '10mm'}
    )
    shutil.copy2(proposal_pdf, os.path.join(pdf_dir, 'PROPOSAL_KARTIKA_NEXUS_2026.pdf'))
    print(f"SUCCESS: {proposal_pdf}")

    # 2. GENERATE GUIDE PDF (LANDSCAPE A4)
    print("Generating Professional Guide PDF (Landscape A4)...")
    page.locator('#btn-toggle-doc-text').click()
    page.wait_for_timeout(1000)

    guide_pdf = os.path.join(exports_dir, 'PANDUAN_KOMPONEN_KARTIKA_NEXUS_2026.pdf')
    page.pdf(
        path=guide_pdf,
        format='A4',
        landscape=True,
        print_background=True,
        margin={'top': '8mm', 'bottom': '8mm', 'left': '8mm', 'right': '8mm'}
    )
    shutil.copy2(guide_pdf, os.path.join(pdf_dir, 'PANDUAN_KOMPONEN_KARTIKA_NEXUS_2026.pdf'))
    print(f"SUCCESS: {guide_pdf}")

    browser.close()
    print("ALL UPDATED CANVA-GRADE PDFS GENERATED SUCCESSFULLY!")
