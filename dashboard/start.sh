#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${PORT:-4173}"

echo "Starting Engineering Learning Command Center on http://localhost:${PORT}"
exec node "${SCRIPT_DIR}/server.mjs"
