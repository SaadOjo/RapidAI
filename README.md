# RapidAI Sales Demo

Minimal Turkish voice-first sales assistant demo for a retail sales representative.

The demo has two paired screens:

- Sales representative: `http://127.0.0.1:5173/rep`
- Customer onboarding: `http://127.0.0.1:5173/customer`

Open the customer screen from the link in the representative header. The link includes the terminal pairing ID, and both screens receive live sale-session updates from the server.

Voice recordings are transcribed through the OpenAI API. Structured customer and product fields are also extracted through the OpenAI API.

## Prerequisites

- Node.js 20+
- npm
- An OpenAI API key with API billing enabled
- A browser with microphone permission enabled for `http://127.0.0.1:5173`

## Quick Start

```bash
git clone git@github.com:SaadOjo/RapidAI.git
cd RapidAI
./scripts/bootstrap.sh
npm run dev
```

Open:

```text
http://127.0.0.1:5173/rep
```

For the customer-facing screen:

```text
http://127.0.0.1:5173/customer
```

## Manual Setup

```bash
npm install
cp .env.example .env
npm run dev
```

## Environment

Default `.env.example`:

```env
OPENAI_API_KEY=
INTERPRET_PROVIDER=openai
OPENAI_TRANSCRIBE_MODEL=gpt-4o-transcribe
OPENAI_INTERPRET_MODEL=gpt-5.4-mini-2026-03-17
OPENAI_REASONING_EFFORT=none
PORT=5173
HOST=127.0.0.1
```

Configuration:

- `OPENAI_TRANSCRIBE_MODEL` selects the OpenAI transcription model.
- `INTERPRET_PROVIDER=openai` is required for structured field extraction and fuzzy catalog matching
- `PIPELINE_DEBUG=true` records exact development pipeline inputs and responses. These logs can contain sensitive customer data.
- `HOST=0.0.0.0` to allow other devices on the same LAN to access the app
- `TLS_CERT_FILE` and `TLS_KEY_FILE` enable HTTPS when both are configured

In development, recent pipeline events are printed as structured JSON in the server terminal and are available from localhost at `GET /api/debug/pipeline`. Use `?pipelineId=<id>` to filter one recording. The browser developer console logs the same correlation ID and stage responses.

OpenAI is the only transcription provider. A transcription or interpretation error stops the flow and is shown to the user.

If using OpenAI providers, set:

```env
OPENAI_API_KEY=your_api_key
INTERPRET_PROVIDER=openai
```

## Production Build

```bash
npm run build
npm start
```

Then open:

```text
http://127.0.0.1:5173/rep
```

## Cloudflare Workers

Cloudflare Workers serves the Vite build and API from one HTTPS origin:

```bash
npm install
npx wrangler login
npx wrangler secret put OPENAI_API_KEY
npm run deploy
```

Use `npm run dev:worker` to test the Worker runtime locally. The OpenAI key is stored as a Cloudflare secret and is not included in `wrangler.jsonc`.

The Worker stores sale sessions and customer profiles in a Durable Object so the representative and customer screens share one consistent state owner. The OpenAI interpretation and transcription routes remain stateless Worker API routes.

## LAN Access

To access the demo from another device on the same Wi-Fi/LAN, set:

```env
HOST=0.0.0.0
PORT=5173
```

Start the app:

```bash
npm run dev
```

Find your Mac's LAN IP:

```bash
ipconfig getifaddr en0
```

Then open this from the other device:

```text
http://YOUR_LAN_IP:5173/rep
```

If it still does not load, allow incoming connections for Node/Codex in macOS Firewall.

### LAN HTTPS and microphone access

Browsers require a trusted HTTPS origin for microphone access from another device. On the Mac:

```bash
brew install mkcert
npm run setup:https
npm run dev:https
```

Then open:

```text
https://YOUR_LAN_IP:5173/customer
```

The external device must trust `.certs/RapidAI-local-CA.cer` once. Transfer only this public CA certificate, never `.certs/lan-key.pem`.

On iPhone or iPad, install the transferred profile and enable it under **Settings > General > About > Certificate Trust Settings**. On Android, install it as a CA certificate under the device security or credential settings. Device-management policies may prevent installing local CAs.

## Prompt Evaluation

Customer-ID and customer-details extraction use validated 200-case corpora. Each corpus contains 160 tuning cases and 40 holdout cases.

```bash
npm run test:customer-id:validate
npm run test:customer-id:tuning
npm run test:customer-id:holdout
npm run test:customer-details:validate
npm run test:customer-details:tuning
npm run test:customer-details:holdout
```

Validation commands do not call OpenAI. Tuning and holdout commands require the app to be running and make billed model requests. Set `BASE_URL` to evaluate another deployment.

## Address matching research

The registry-backed Turkish address reconstruction plan is documented in [`docs/address-matching-plan.md`](docs/address-matching-plan.md). Results from the completed Eskişehir embedding-only proof of concept are in [`docs/address-retrieval-experiment.md`](docs/address-retrieval-experiment.md). Raw UAVT-style street data and generated vectors are kept locally under `data/` and excluded from Git.

## Notes

- Sale progress and customer-screen status use temporary server-side sessions rather than browser-only handoff state.
- Temporary sale sessions expire after 30 minutes, and identity/customer fields are removed when the sale is confirmed.
- With `INTERPRET_PROVIDER=openai`, product utterances are matched against the current catalog using code, brand, model, product type, and specs such as size, capacity, panel type, and refresh rate.
- Microphone capture works best in Chrome or Safari opened directly, not embedded browser views.
- Browsers require HTTPS for microphone access on most LAN addresses. `localhost` is the development exception.
