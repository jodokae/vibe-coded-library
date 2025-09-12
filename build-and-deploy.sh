#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "$0")" && pwd)
cd "$ROOT_DIR"

# Colors
GREEN="\033[0;32m"; YELLOW="\033[1;33m"; RED="\033[0;31m"; NC="\033[0m"
log() { echo -e "${GREEN}==>${NC} $*"; }
warn() { echo -e "${YELLOW}==>${NC} $*"; }
err() { echo -e "${RED}==>${NC} $*" >&2; }

# Optional: switch to Node LTS if nvm is available
if [ -z "${CI:-}" ]; then
  export NVM_DIR="$HOME/.nvm"
  if [ -s "$NVM_DIR/nvm.sh" ]; then
    . "$NVM_DIR/nvm.sh"
    if command -v nvm >/dev/null 2>&1; then
      warn "Using Node LTS via nvm (if installed)"
      nvm use --lts || warn "nvm use --lts failed; continuing with current Node"
    fi
  fi
fi

log "Building frontend (library-web)"
(
  cd library-web
  if [ -f package-lock.json ]; then npm ci; else npm install; fi
  npm run build
)

log "Building backend (library-service)"
(
  cd library-service
  make -s test
  make -s build
)

log "Building Docker images"
docker compose build

warn "If using Colima on macOS and localhost is unreachable:"
warn "  colima stop && colima start --network-address"

log "Starting stack"
docker compose up -d

log "Done. App: http://localhost:5173  |  API: http://localhost:8080/healthz"
