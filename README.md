# RapidAI Sales Demo

Minimal Turkish voice-first sales assistant demo for a retail sales representative.

The demo has two paired screens:

- Sales representative: `http://127.0.0.1:5173/rep`
- Customer onboarding: `http://127.0.0.1:5173/customer`

Open the customer screen from the link in the representative header. The link includes the terminal pairing ID, and both screens receive live sale-session updates from the server.

The representative toolbar lets you compare browser Turkish speech recognition, a persistent local Whisper worker, and OpenAI transcription. Browser recognition is the default. Local deterministic parsing fills form/product fields, so no OpenAI API key is required for the default setup.

## Prerequisites

- Node.js 20+
- npm
- Python 3.10+
- A browser with microphone permission enabled for `http://127.0.0.1:5173`

Local Whisper model files are downloaded on first transcription and cached outside the repo by Whisper.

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
python3 -m venv .venv
.venv/bin/python -m pip install --upgrade pip setuptools wheel
.venv/bin/python -m pip install -r requirements.txt
cp .env.example .env
npm run dev
```

## Environment

Default `.env.example`:

```env
OPENAI_API_KEY=
TRANSCRIBE_PROVIDER=local
LOCAL_WHISPER_MODEL=small
LOCAL_WHISPER_TIMEOUT_MS=120000
INTERPRET_PROVIDER=local
OPENAI_TRANSCRIBE_MODEL=whisper-1
OPENAI_INTERPRET_MODEL=gpt-4o-mini
PORT=5173
HOST=127.0.0.1
```

Useful options:

- `LOCAL_WHISPER_MODEL=tiny|base|small|medium|large` (`small` is the default for better Turkish names and addresses; use `base` for a lighter first run)
- `LOCAL_WHISPER_TIMEOUT_MS=120000` to control the local Whisper fallback timeout
- `LOCAL_WHISPER_PYTHON=/path/to/python` if you do not use `.venv/bin/python`
- `TRANSCRIBE_PROVIDER=openai` to use OpenAI transcription instead of local Whisper
- `INTERPRET_PROVIDER=openai` to use OpenAI for structured field extraction and fuzzy catalog matching
- `HOST=0.0.0.0` to allow other devices on the same LAN to access the app

The toolbar selection overrides `TRANSCRIBE_PROVIDER` for that recording. Comparison mode does not silently switch providers: browser mode uses only browser recognition, while local and OpenAI modes send the recorded audio directly to the selected backend.

If using OpenAI providers, set:

```env
OPENAI_API_KEY=your_api_key
TRANSCRIBE_PROVIDER=openai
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

## Notes

- The local parser can extract product selection numbers and basic customer fields from Turkish text.
- Sale progress and customer-screen status use temporary server-side sessions rather than browser-only handoff state.
- Temporary sale sessions expire after 30 minutes, and identity/customer fields are removed when the sale is confirmed.
- With `INTERPRET_PROVIDER=openai`, product utterances are matched against the current catalog using code, brand, model, product type, and specs such as size, capacity, panel type, and refresh rate.
- Microphone capture works best in Chrome or Safari opened directly, not embedded browser views.
- Browsers require HTTPS for microphone access on most LAN addresses. `localhost` is the development exception.
- Local Whisper can be slow on first run because it downloads and loads the selected model.
