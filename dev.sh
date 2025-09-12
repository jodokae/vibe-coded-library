#!/usr/bin/env bash
set -euo pipefail

# Start Go service
(
	cd library-service
	PORT=8080 go run ./cmd/library-service
) &
GO_PID=$!

# Start Vite dev server
(
	cd library-web
	npm run dev -- --host --port 5173
) &
WEB_PID=$!

cleanup() {
	kill $GO_PID 2>/dev/null || true
	kill $WEB_PID 2>/dev/null || true
}
trap cleanup EXIT INT TERM

wait
