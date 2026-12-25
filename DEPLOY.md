# KARTIKA NEXUS — Deployment Produksi

**URL publik:** <https://andyateknologi.my.id/app/kartika-cyber/kartika-nexus/>

| Bagian | URL |
| --- | --- |
| Tactical Light UI (SPA) | `/app/kartika-cyber/kartika-nexus/` |
| Dek presentasi (pitch deck) | `/app/kartika-cyber/kartika-nexus/presentation/` |
| Health check | `/app/kartika-cyber/kartika-nexus/health` |
| REST API | `/app/kartika-cyber/kartika-nexus/api/v1/...` |

## Topologi di VPS (`sirkal@202.74.75.68`, Ubuntu 22.04)

```
nginx (443, vhost andyateknologi.my.id)
 ├── /app/kartika-cyber/kartika-nexus/      -> pm2 "kartika-nexus-web"      127.0.0.1:3007 (pm2 serve --spa)
 └── /app/kartika-cyber/kartika-nexus/api/  -> pm2 "kartika-nexus-backend"  127.0.0.1:8010 (FastAPI/uvicorn)
```

- Static root: `/var/www/apps/kartika-cyber/kartika-nexus/public` (Vite build output; `presentation/`
  subfolder is the standalone pitch-deck site — plain HTML/CSS/JS, no build step, GSAP +
  three.js loaded from CDN, map/colors/fonts copied 1:1 from the live app for continuity)
- Backend: `/var/www/apps/kartika-cyber/kartika-nexus/backend` (`app/`, `main.py`, `venv/`, `sample_telemetry_batch.json`)
- Env & rahasia (Gemini/Anthropic keys): `/home/sirkal/apps/kartika-nexus/kartika-nexus.env` (chmod 600),
  dimuat oleh `/home/sirkal/apps/kartika-nexus/ecosystem.config.js`
- Config nginx: blok `# ===== KARTIKA NEXUS Full Application =====` di
  `/etc/nginx/sites-available/andyateknologi` (backup: `*.pre-kartika-nexus-20261115`)

DuckDB (penyimpanan utama telemetri) berjalan in-process, tanpa dependensi eksternal.
ClickHouse & Qdrant (lihat `app/services/clickhouse_service.py`, `qdrant_store.py`) bersifat
opsional — jika tidak ada server ClickHouse/Qdrant yang aktif di VPS (saat ini belum ada),
keduanya *graceful fallback* otomatis ke DuckDB / jawaban statis, persis seperti saat dijalankan
lokal tanpa WSL Docker.

## Konfigurasi lewat environment variable

Default tetap sama dengan mode lokal, jadi tanpa env apa pun aplikasi tetap jalan di laptop
seperti biasa (`run_all.bat`).

| Variabel | Dipakai oleh |
| --- | --- |
| `GEMINI_API_KEY`, `GEMINI_API_KEY_1..3`, `GEMINI_MODEL` | backend (multi-key pool AI) |
| `ANTHROPIC_API_KEY` | backend (opsional, fallback ke Gemini jika kosong) |
| `VITE_PUBLIC_BASE`, `VITE_API_BASE` | build frontend (base path & API base saat production) |

## Redeploy

```bash
bash scripts/deploy_kartika_nexus.sh            # build + upload + restart (frontend + backend)
bash scripts/deploy_kartika_nexus.sh --web-only # hanya frontend
```

Operasi manual di server:

```bash
ssh -i /d/Bisnis/Sirkal/Credentials/sirkalssh.pem sirkal@202.74.75.68
pm2 restart kartika-nexus-backend kartika-nexus-web
pm2 logs kartika-nexus-backend --lines 50
```
