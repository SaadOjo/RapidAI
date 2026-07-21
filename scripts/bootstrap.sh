#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if ! command -v npm >/dev/null 2>&1; then
  echo "npm is required. Install Node.js 20+ first." >&2
  exit 1
fi

npm install

if [ ! -f .env ]; then
  cp .env.example .env
fi

echo "Bootstrap complete."
echo "Run: npm run dev"
echo "Open: http://127.0.0.1:5173/rep"
