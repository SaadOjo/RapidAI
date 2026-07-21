#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if ! command -v mkcert >/dev/null 2>&1; then
  echo "mkcert is required. On macOS, run: brew install mkcert" >&2
  exit 1
fi

LAN_IP="${1:-$(ipconfig getifaddr en0 2>/dev/null || true)}"
if [ -z "$LAN_IP" ]; then
  echo "No LAN IP found. Pass it explicitly: npm run setup:https -- 192.168.1.20" >&2
  exit 1
fi

mkdir -p .certs
mkcert \
  -cert-file .certs/lan-cert.pem \
  -key-file .certs/lan-key.pem \
  "$LAN_IP" localhost 127.0.0.1 ::1

CA_ROOT="$(mkcert -CAROOT)/rootCA.pem"
cp "$CA_ROOT" .certs/RapidAI-local-CA.pem
openssl x509 \
  -in .certs/RapidAI-local-CA.pem \
  -outform der \
  -out .certs/RapidAI-local-CA.cer

echo "LAN HTTPS certificate created for $LAN_IP."
echo "Start: npm run dev:https"
echo "Open: https://$LAN_IP:5173/customer"
echo "External devices must trust .certs/RapidAI-local-CA.cer once."
