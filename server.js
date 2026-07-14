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
const audioConvertScript = path.join(__dirname, "scripts", "convert-audio.py");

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

function splitFullName(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" ") || ""
  };
}

function extractPhoneNumber(text, idNumber = "") {
  const labeled = text.match(/(?:telefon|telefonum|gsm|cep(?:\s+telefonu)?|numaram)\s*[:\-]?\s*([\d\s()+-]{10,})/i)?.[1];
  if (labeled) {
    const digits = labeled.replace(/\D/g, "");
    if (digits.length === 10 || digits.length === 11) return digits;
  }

  const digitGroups = text.match(/[\d\s()+-]{10,}/g) || [];
  for (const group of digitGroups) {
    const digits = group.replace(/\D/g, "");
    if ((digits.length === 10 || digits.length === 11) && digits !== idNumber) return digits;
  }

  return "";
}

function extractCustomerAddressFields(text) {
  const city = text.match(/(?:sehir|şehir)\s+([a-zA-ZçğıöşüÇĞİÖŞÜ\s]+?)(?=\s+(?:ilce|ilçe|mahalle|adres|no)\b|$)/i)?.[1]?.trim() || "";
  const district = text.match(/(?:ilce|ilçe)\s+([a-zA-ZçğıöşüÇĞİÖŞÜ\s]+?)(?=\s+(?:mahalle|adres|no|sehir|şehir)\b|$)/i)?.[1]?.trim() || "";
  const neighborhood = text.match(/mahalle\s+([a-zA-ZçğıöşüÇĞİÖŞÜ\s]+?)(?=\s+(?:adres|no|ilce|ilçe|sehir|şehir)\b|$)/i)?.[1]?.trim() || "";
  const addressLine = text.match(/adres(?:im|ım)?\s+(.+?)(?=\s+no\b|$)/i)?.[1]?.trim() || "";
  const buildingNo = text.match(/(?:\bno\b|numara(?:m|mız)?|kapı no)\s*:?-?\s*([a-zA-Z0-9/-]+)/i)?.[1]?.trim() || "";
  const address = [
    addressLine,
    buildingNo ? `No: ${buildingNo}` : "",
    neighborhood ? `${neighborhood} Mah.` : "",
    district,
    city
  ]
    .filter(Boolean)
    .join(", ");

  return { city, district, neighborhood, addressLine, buildingNo, address };
}

function fallbackInterpret(text, products = []) {
  const idNumber = extractIdNumber(text);
  const name =
    text.match(/(?:ad(?:im|ım)?|ad soyad(?:im|ım)?|isim)\s+([a-zA-ZçğıöşüÇĞİÖŞÜ\s]+?)(?:\s+adres|\s+ables|\s*$)/)
      ?.[1]
      ?.trim() || "";
  const splitName = splitFullName(name);
  const phoneNumber = extractPhoneNumber(text, idNumber);
  const address = text.match(/(?:adres|ables)(?:im|ım)?\s+(.+)$/i)?.[1]?.trim() || "";
  const addressFields = extractCustomerAddressFields(text);
  const selectionNumber = parseSelectionNumber(text);
  const normalizedText = normalizeTurkish(text);
  const matchedProduct =
    products.find((product) => normalizedText.includes(normalizeTurkish(product.code || ""))) ||
    products.find(
      (product) =>
        normalizedText.includes(normalizeTurkish(product.model || "")) ||
        normalizedText.includes(normalizeTurkish(product.name || ""))
    );

  return {
    source: "local_fallback",
    intent: selectionNumber ? "product_select" : "unknown",
    productQuery: text,
    selectionNumber,
    matchedProductCode: matchedProduct?.code || "",
    matchConfidence: matchedProduct ? 0.75 : 0,
    matchReason: matchedProduct ? "Local exact or model match." : "",
    customer: {
      idNumber,
      firstName: splitName.firstName,
      lastName: splitName.lastName,
      name,
      phoneNumber,
      city: addressFields.city,
      district: addressFields.district,
      neighborhood: addressFields.neighborhood,
      addressLine: addressFields.addressLine || address,
      buildingNo: addressFields.buildingNo,
      address: addressFields.address || address
    },
    confidence: 0.4
  };
}

function catalogFromRequest(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 50).map((product) => ({
    code: String(product?.code || "").slice(0, 80),
    name: String(product?.name || "").slice(0, 180),
    category: String(product?.category || "").slice(0, 80),
    brand: String(product?.brand || "").slice(0, 80),
    model: String(product?.model || "").slice(0, 80),
    specs: Array.isArray(product?.specs)
      ? product.specs.map((spec) => String(spec).slice(0, 80)).slice(0, 12)
      : []
  }));
}

function audioExtension(file) {
  const originalExtension = path.extname(file.originalname || "").toLowerCase();
  if (originalExtension) return originalExtension;
  const mimetype = file.mimetype || "";
  if (mimetype.includes("webm")) return ".webm";
  if (mimetype.includes("mp4")) return ".m4a";
  if (mimetype.includes("mpeg")) return ".mp3";
  if (mimetype.includes("wav")) return ".wav";
  if (mimetype.includes("ogg")) return ".ogg";
  return ".audio";
}

function openAIFileName(file) {
  const extension = audioExtension(file);
  return `speech${extension}`;
}

function isOpenAIUnsupportedAudioError(error) {
  const message = String(error?.message || "");
  return (
    error?.status === 400 ||
    /^400\b/.test(message) ||
    /corrupted|unsupported|invalid file|file format|audio file/i.test(message)
  );
}

async function convertAudioToWav(file) {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "sales-audio-convert-"));
  const inputPath = path.join(tmpDir, `input${audioExtension(file)}`);
  const outputPath = path.join(tmpDir, "speech.wav");

  try {
    await fs.writeFile(inputPath, file.buffer);
    await new Promise((resolve, reject) => {
      const child = spawn(localWhisperPython, [audioConvertScript, inputPath, outputPath], {
        env: process.env,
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
        if (code === 0) {
          resolve();
          return;
        }

        const rawError = stderr || stdout || `Audio conversion exited with ${code}`;
        reject(new Error(rawError.split("\n").slice(-4).join("\n")));
      });
    });

    const buffer = await fs.readFile(outputPath);
    return {
      buffer,
      mimetype: "audio/wav",
      originalname: "speech.wav",
      size: buffer.length
    };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

async function transcribeWithOpenAI(openai, file) {
  const apiFile = await toFile(file.buffer, openAIFileName(file), {
    type: file.mimetype || "application/octet-stream"
  });
  return openai.audio.transcriptions.create({
    file: apiFile,
    model: process.env.OPENAI_TRANSCRIBE_MODEL || "whisper-1",
    language: "tr",
    response_format: "json"
  });
}

async function transcribeLocally(file) {
  if (file.size < 256) {
    throw new Error("Kayıt çok kısa veya boş. Biraz daha uzun basılı tutun.");
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "sales-audio-"));
  const extension = audioExtension(file);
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
      let localResult;
      try {
        localResult = await transcribeLocally(req.file);
      } catch (error) {
        const wavFile = await convertAudioToWav(req.file);
        localResult = await transcribeLocally(wavFile);
      }
      res.json({ source: "local_whisper", text: localResult.text || "" });
      return;
    }

    const openai = getOpenAIClient();
    if (!openai) {
      res.status(503).json({ error: "OPENAI_API_KEY tanımlı değil." });
      return;
    }

    let transcription;
    try {
      transcription = await transcribeWithOpenAI(openai, req.file);
    } catch (error) {
      if (!isOpenAIUnsupportedAudioError(error)) throw error;
      const wavFile = await convertAudioToWav(req.file);
      transcription = await transcribeWithOpenAI(openai, wavFile);
    }

    res.json({ source: "openai", text: transcription.text || "" });
  } catch (error) {
    res.status(500).json({ error: error.message || "Transkripsiyon başarısız." });
  }
});

app.post("/api/interpret", async (req, res) => {
  const text = String(req.body?.text || "").trim();
  const mode = String(req.body?.mode || "general");
  const productCatalog = catalogFromRequest(req.body?.products);
  if (!text) {
    res.status(400).json({ error: "text gerekli." });
    return;
  }

  if (process.env.INTERPRET_PROVIDER !== "openai") {
    res.json(fallbackInterpret(text, productCatalog));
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
            "Sadece söylenen bilgileri çıkar. Müşteri bilgisinde adı ve soyadı ayrı alanlara koy. Eksik alanları boş string veya 0 bırak. " +
            "Ürün modu için verilen katalogdan en yakın ürünü bul. Kod, marka, model, ekran boyutu, teknoloji, kapasite, devir ve ürün tipi ipuçlarını birlikte değerlendir. " +
            "selectionNumber sadece kullanıcı ekrandaki sonuçlardan birinci/ikinci/üçüncü/dördüncü gibi bir seçenek seçiyorsa dolsun; 55 inç, 120 Hz, 9 kg gibi ürün özelliklerinden selectionNumber çıkarma. " +
            "Belirsizse matchedProductCode boş kalsın ve matchConfidence düşük olsun. Katalogda olmayan ürün kodu uydurma."
        },
        {
          role: "user",
          content: JSON.stringify({ mode, text, products: productCatalog })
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
              matchedProductCode: { type: "string" },
              matchConfidence: { type: "number" },
              matchReason: { type: "string" },
              customer: {
                type: "object",
                additionalProperties: false,
                properties: {
                  idNumber: { type: "string" },
                  firstName: { type: "string" },
                  lastName: { type: "string" },
                  name: { type: "string" },
                  phoneNumber: { type: "string" },
                  city: { type: "string" },
                  district: { type: "string" },
                  neighborhood: { type: "string" },
                  addressLine: { type: "string" },
                  buildingNo: { type: "string" },
                  address: { type: "string" }
                },
                required: ["idNumber", "firstName", "lastName", "name", "phoneNumber", "city", "district", "neighborhood", "addressLine", "buildingNo", "address"]
              },
              confidence: { type: "number" }
            },
            required: [
              "intent",
              "productQuery",
              "selectionNumber",
              "matchedProductCode",
              "matchConfidence",
              "matchReason",
              "customer",
              "confidence"
            ]
          }
        }
      }
    });

    const interpreted = JSON.parse(response.output_text);
    interpreted.selectionNumber = parseSelectionNumber(text);
    const fallbackIdNumber = extractIdNumber(text);
    const interpretedIdNumber = String(interpreted.customer?.idNumber || "").replace(/\D/g, "").slice(0, 11);
    if (fallbackIdNumber.length === 11 && interpretedIdNumber.length !== 11) {
      interpreted.customer.idNumber = fallbackIdNumber;
    }
    res.json({ source: "openai", ...interpreted });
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
const host = process.env.HOST || "127.0.0.1";
app.listen(port, host, () => {
  console.log(`Sales demo running at http://${host}:${port}`);
});
