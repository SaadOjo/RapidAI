import "dotenv/config";
import express from "express";
import multer from "multer";
import OpenAI, { toFile } from "openai";
import { createServer as createViteServer } from "vite";
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }
});

app.use(express.json({ limit: "1mb" }));

const defaultLocalWhisperPython =
  process.platform === "win32"
    ? path.join(__dirname, ".venv", "Scripts", "python.exe")
    : path.join(__dirname, ".venv", "bin", "python");
const localWhisperPython = process.env.LOCAL_WHISPER_PYTHON || defaultLocalWhisperPython;
const localWhisperScript = path.join(__dirname, "scripts", "local-whisper.py");

function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function normalizeTurkish(value) {
  return value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/ç/g, "c")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o");
}

function parseSelectionNumber(text) {
  const normalized = normalizeTurkish(text);
  const numbers = {
    birinci: 1,
    bir: 1,
    "1": 1,
    ikinci: 2,
    iki: 2,
    "2": 2,
    ucuncu: 3,
    uc: 3,
    "3": 3,
    dorduncu: 4,
    dort: 4,
    "4": 4
  };

  for (const [word, number] of Object.entries(numbers)) {
    if (new RegExp(`(^|\\s)${word}(\\s|$)`).test(normalized)) return number;
  }
  return 0;
}

function extractIdNumber(text) {
  const numericId = text.match(/\b\d{11}\b/)?.[0];
  if (numericId) return numericId;

  const digitWords = {
    sifir: "0",
    sıfır: "0",
    bir: "1",
    iki: "2",
    uc: "3",
    üç: "3",
    dort: "4",
    dört: "4",
    bes: "5",
    beş: "5",
    alti: "6",
    altı: "6",
    yedi: "7",
    sekiz: "8",
    dokuz: "9"
  };

  const normalized = normalizeTurkish(text)
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  const digits = [];

  for (const token of normalized) {
    if (/^\d$/.test(token)) {
      digits.push(token);
    } else if (digitWords[token]) {
      digits.push(digitWords[token]);
    } else if (digits.length && digits.length < 11) {
      digits.length = 0;
    }

    if (digits.length === 11) return digits.join("");
  }

  return "";
}

function fallbackInterpret(text) {
  const idNumber = extractIdNumber(text);
  const name =
    text.match(/(?:ad(?:im|ım)?|ad soyad(?:im|ım)?|isim)\s+([a-zA-ZçğıöşüÇĞİÖŞÜ\s]+?)(?:\s+adres|\s+ables|\s*$)/)
      ?.[1]
      ?.trim() || "";
  const address = text.match(/(?:adres|ables)(?:im|ım)?\s+(.+)$/i)?.[1]?.trim() || "";
  const selectionNumber = parseSelectionNumber(text);

  return {
    source: "local_fallback",
    intent: selectionNumber ? "product_select" : "unknown",
    productQuery: text,
    selectionNumber,
    customer: { idNumber, name, address },
    confidence: 0.4
  };
}

async function transcribeLocally(file) {
  if (file.size < 2048) {
    throw new Error("Kayıt çok kısa veya boş. Biraz daha uzun basılı tutun.");
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "sales-audio-"));
  const extension = file.mimetype?.includes("webm") ? ".webm" : ".audio";
  const audioPath = path.join(tmpDir, `speech${extension}`);

  try {
    await fs.writeFile(audioPath, file.buffer);
    return await new Promise((resolve, reject) => {
      const child = spawn(localWhisperPython, [localWhisperScript, audioPath], {
        env: {
          ...process.env,
          LOCAL_WHISPER_MODEL: process.env.LOCAL_WHISPER_MODEL || "tiny"
        },
        cwd: __dirname
      });

      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
      });
      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });
      child.on("error", reject);
      child.on("close", (code) => {
        if (code !== 0) {
          const rawError = stderr || stdout || `Local Whisper exited with ${code}`;
          const failedAudio = /Failed to load audio|Error opening input|invalid as first byte|End of file|EBML/i.test(rawError);
          reject(
            new Error(
              failedAudio
                ? "Ses kaydı okunamadı. Kayıt çok kısa, boş veya bozuk olabilir."
                : rawError.split("\n").slice(-4).join("\n")
            )
          );
          return;
        }

        try {
          const lastLine = stdout.trim().split("\n").at(-1) || "{}";
          resolve(JSON.parse(lastLine));
        } catch (error) {
          reject(new Error(`Invalid local Whisper output: ${stdout || error.message}`));
        }
      });
    });
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    localWhisperConfigured: true,
    localWhisperModel: process.env.LOCAL_WHISPER_MODEL || "tiny",
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    interpretProvider: process.env.INTERPRET_PROVIDER || "local",
    transcriptionModel: process.env.OPENAI_TRANSCRIBE_MODEL || "whisper-1",
    interpretModel: process.env.OPENAI_INTERPRET_MODEL || "gpt-4o-mini"
  });
});

app.post("/api/transcribe", upload.single("audio"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "audio dosyası gerekli." });
    return;
  }

  try {
    if (process.env.TRANSCRIBE_PROVIDER !== "openai") {
      const localResult = await transcribeLocally(req.file);
      res.json({ source: "local_whisper", text: localResult.text || "" });
      return;
    }

    const openai = getOpenAIClient();
    if (!openai) {
      res.status(503).json({ error: "OPENAI_API_KEY tanımlı değil." });
      return;
    }

    const file = await toFile(
      req.file.buffer,
      req.file.originalname || "speech.webm",
      { type: req.file.mimetype || "audio/webm" }
    );
    const transcription = await openai.audio.transcriptions.create({
      file,
      model: process.env.OPENAI_TRANSCRIBE_MODEL || "whisper-1",
      language: "tr",
      response_format: "json"
    });

    res.json({ source: "openai", text: transcription.text || "" });
  } catch (error) {
    res.status(500).json({ error: error.message || "Transkripsiyon başarısız." });
  }
});

app.post("/api/interpret", async (req, res) => {
  const text = String(req.body?.text || "").trim();
  const mode = String(req.body?.mode || "general");
  if (!text) {
    res.status(400).json({ error: "text gerekli." });
    return;
  }

  if (process.env.INTERPRET_PROVIDER !== "openai") {
    res.json(fallbackInterpret(text));
    return;
  }

  const openai = getOpenAIClient();
  if (!openai) {
    res.status(503).json({ error: "OPENAI_API_KEY tanımlı değil." });
    return;
  }

  try {
    const response = await openai.responses.create({
      model: process.env.OPENAI_INTERPRET_MODEL || "gpt-4o-mini",
      store: false,
      input: [
        {
          role: "system",
          content:
            "Türkçe perakende satış asistanı için kısa konuşmaları yapılandır. " +
            "Sadece söylenen bilgileri çıkar. Eksik alanları boş string veya 0 bırak."
        },
        {
          role: "user",
          content: JSON.stringify({ mode, text })
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "sales_voice_interpretation",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              intent: {
                type: "string",
                enum: ["product_search", "product_select", "customer_data", "unknown"]
              },
              productQuery: { type: "string" },
              selectionNumber: { type: "integer" },
              customer: {
                type: "object",
                additionalProperties: false,
                properties: {
                  idNumber: { type: "string" },
                  name: { type: "string" },
                  address: { type: "string" }
                },
                required: ["idNumber", "name", "address"]
              },
              confidence: { type: "number" }
            },
            required: ["intent", "productQuery", "selectionNumber", "customer", "confidence"]
          }
        }
      }
    });

    res.json({ source: "openai", ...JSON.parse(response.output_text) });
  } catch (error) {
    res.status(500).json({ error: error.message || "Yorumlama başarısız." });
  }
});

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "dist")));
  app.get(/.*/, (_req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
  });
} else {
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      watch: {
        ignored: ["**/.venv/**", "**/.venv/**/*"]
      }
    },
    appType: "spa"
  });
  app.use(vite.middlewares);
}

const port = Number(process.env.PORT || 5173);
app.listen(port, "127.0.0.1", () => {
  console.log(`Sales demo running at http://127.0.0.1:${port}`);
});
