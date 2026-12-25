#!/usr/bin/env bash
# Redeploy KARTIKA NEXUS ke https://andyateknologi.my.id/app/kartika-cyber/kartika-nexus/
# Jalankan dari Git Bash di root repo:  bash scripts/deploy_kartika_nexus.sh [--web-only]
set -euo pipefail

KEY="${KARTIKA_SSH_KEY:-/d/Bisnis/Sirkal/Credentials/sirkalssh.pem}"
HOST="${KARTIKA_SSH_HOST:-sirkal@202.74.75.68}"
REMOTE=/var/www/apps/kartika-cyber/kartika-nexus
BASE_PATH=/app/kartika-cyber/kartika-nexus
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

WEB_ONLY=0
[[ "${1:-}" == "--web-only" ]] && WEB_ONLY=1

echo "==> Regenerasi seed telemetry (kartika-sensor)"
( cd "$ROOT/kartika-sensor" && cargo build --release && ./target/release/kartika-sensor* ) >/dev/null

echo "==> Build frontend (base=$BASE_PATH/)"
cd "$ROOT/frontend"
# MSYS mem-mangle nilai env yang berbentuk path, jadi matikan konversinya.
MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL='*' \
  VITE_PUBLIC_BASE="$BASE_PATH/" VITE_API_BASE="$BASE_PATH" npm run build

mkdir -p "$TMP/public"
cp -r "$ROOT/frontend/dist/." "$TMP/public/"
mkdir -p "$TMP/public/presentation"
cp -r "$ROOT/presentation/." "$TMP/public/presentation/"
tar -czf "$TMP/public.tgz" -C "$TMP/public" .

if [[ $WEB_ONLY -eq 0 ]]; then
  echo "==> Paket backend (FastAPI + seed JSON)"
  mkdir -p "$TMP/backend"
  tar -C "$ROOT/backend" \
    --exclude='__pycache__' --exclude='.pytest_cache' --exclude='tests' \
    --exclude='test_pipeline.py' --exclude='.env' --exclude='scripts' --exclude='venv' \
    -cf - app main.py requirements.txt sample_telemetry_batch.json | tar -C "$TMP/backend" -xf -
  tar -czf "$TMP/backend.tgz" -C "$TMP/backend" .
  scp -i "$KEY" "$TMP/public.tgz" "$TMP/backend.tgz" "$HOST:/tmp/"
else
  scp -i "$KEY" "$TMP/public.tgz" "$HOST:/tmp/"
fi

echo "==> Pasang di server"
ssh -i "$KEY" "$HOST" "set -e
  rm -rf $REMOTE/public && mkdir -p $REMOTE/public
  tar -xzf /tmp/public.tgz -C $REMOTE/public
  chmod -R a+rX $REMOTE/public
  rm -f /tmp/public.tgz
  if [ -f /tmp/backend.tgz ]; then
    rm -rf $REMOTE/backend_new && mkdir -p $REMOTE/backend_new
    tar -xzf /tmp/backend.tgz -C $REMOTE/backend_new
    rm -f /tmp/backend.tgz
    rsync -a --delete --exclude venv $REMOTE/backend_new/ $REMOTE/backend/
    rm -rf $REMOTE/backend_new
    $REMOTE/backend/venv/bin/pip install -q -r $REMOTE/backend/requirements.txt
    pm2 restart kartika-nexus-backend --update-env >/dev/null
    pm2 save >/dev/null
  fi
  pm2 restart kartika-nexus-web >/dev/null
  sleep 3
  echo -n 'health: '; curl -s https://andyateknologi.my.id$BASE_PATH/health; echo
  for p in / /health /api/v1/telemetry/sectors /api/v1/webservers/list; do
    printf '%-40s %s\n' \"\$p\" \"\$(curl -s -o /dev/null -w '%{http_code}' https://andyateknologi.my.id$BASE_PATH\$p)\"
  done"

echo "==> Selesai: https://andyateknologi.my.id$BASE_PATH/"
