import "dotenv/config";
import express from "express";
import multer from "multer";
import OpenAI, { toFile } from "openai";
import { createServer as createViteServer } from "vite";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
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
const localWhisperWorkerScript = path.join(__dirname, "scripts", "local-whisper-worker.py");
const audioConvertScript = path.join(__dirname, "scripts", "convert-audio.py");
const localWhisperModel = process.env.LOCAL_WHISPER_MODEL || "small";
const localWhisperTimeoutMs = Number(process.env.LOCAL_WHISPER_TIMEOUT_MS || 120_000);
const salesSessions = new Map();
const terminalSessions = new Map();
const sessionStreams = new Map();
const terminalStreams = new Map();
const terminalDisplayConnections = new Map();
const sessionTtlMs = 30 * 60 * 1000;
const seedCustomers = [
  {
    idNumber: "12345678910",
    firstName: "Ayşe",
    lastName: "Yılmaz",
    phone: "05321234567",
    city: "İstanbul",
    state: "Kadıköy",
    neighborhood: "Moda",
    addressLine: "Bağdat Caddesi",
    addressNumber: "42"
  }
];
let localWhisperWorker = null;
let localWhisperWorkerBuffer = "";
let localWhisperWorkerReady = false;
let localWhisperWorkerError = "";
const localWhisperRequests = new Map();

function sanitizeTerminalId(value) {
  return String(value || "")
    .replace(/[^a-zA-Z0-9-]/g, "")
    .slice(0, 80);
}

function publicSession(session) {
  if (!session) return null;
  return {
    ...session,
    displayConnected: (terminalDisplayConnections.get(session.terminalId) || 0) > 0
  };
}

function splitCustomerName(value) {
  const parts = cleanCustomerField(value).split(/\s+/).filter(Boolean);
  if (!parts.length) return { firstName: "", lastName: "" };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" ")
  };
}

function sanitizePhoneNumber(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("5")) return `0${digits}`;
  if (digits.length === 12 && digits.startsWith("90")) return `0${digits.slice(2)}`;
  return digits.slice(0, 15);
}

function formatCustomerAddress(customer) {
  return [
    cleanCustomerField(customer.addressLine),
    cleanCustomerField(customer.addressNumber) ? `No: ${cleanCustomerField(customer.addressNumber)}` : "",
    cleanCustomerField(customer.neighborhood) ? `${cleanCustomerField(customer.neighborhood)} Mah.` : "",
    cleanCustomerField(customer.state),
    cleanCustomerField(customer.city)
  ]
    .filter(Boolean)
    .join(", ");
}

function sanitizeCustomerProfile(value) {
  if (!value) return null;
  const legacyName = cleanCustomerField(value.name).slice(0, 120);
  const legacyAddress = cleanCustomerField(value.address).slice(0, 500);
  const legacyNameParts = splitCustomerName(legacyName);
  const customer = {
    idNumber: String(value.idNumber || "").replace(/\D/g, "").slice(0, 11),
    firstName: (cleanCustomerField(value.firstName) || legacyNameParts.firstName).slice(0, 80),
    lastName: (cleanCustomerField(value.lastName) || legacyNameParts.lastName).slice(0, 80),
    phone: sanitizePhoneNumber(value.phone),
    city: cleanCustomerField(value.city).slice(0, 80),
    state: cleanCustomerField(value.state).slice(0, 80),
    neighborhood: cleanCustomerField(value.neighborhood).slice(0, 80),
    addressLine: (cleanCustomerField(value.addressLine) || legacyAddress).slice(0, 220),
    addressNumber: cleanCustomerField(value.addressNumber).slice(0, 40)
  };

  customer.name = [customer.firstName, customer.lastName].filter(Boolean).join(" ") || legacyName;
  customer.address = formatCustomerAddress(customer) || legacyAddress;

  if (customer.idNumber.length !== 11 || !customer.name || !customer.address) return null;
  return customer;
}

const customerProfiles = new Map(
  seedCustomers
    .map((customer) => sanitizeCustomerProfile(customer))
    .filter(Boolean)
    .map((customer) => [customer.idNumber, customer])
);

function upsertCustomerProfile(value) {
  const customer = sanitizeCustomerProfile(value);
  if (!customer) return null;
  customerProfiles.set(customer.idNumber, customer);
  return { ...customer };
}

function customerProfileList() {
  return Array.from(customerProfiles.values()).sort((left, right) =>
    left.name.localeCompare(right.name, "tr-TR")
  );
}

function writeEvent(response, payload) {
  response.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function addStream(collection, key, response) {
  const streams = collection.get(key) || new Set();
  streams.add(response);
  collection.set(key, streams);
  return () => {
    streams.delete(response);
    if (!streams.size) collection.delete(key);
  };
}

function broadcastSession(session) {
  const payload = publicSession(session);
  for (const response of sessionStreams.get(session.id) || []) writeEvent(response, payload);
  for (const response of terminalStreams.get(session.terminalId) || []) writeEvent(response, payload);
}

function createSalesSession(terminalId) {
  const now = new Date();
  const session = {
    id: randomUUID(),
    terminalId,
    status: "customer_lookup",
    product: null,
    customerLookupId: "",
    customer: null,
    displayProgress: "waiting",
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + sessionTtlMs).toISOString()
  };
  salesSessions.set(session.id, session);
  terminalSessions.set(terminalId, session.id);
  return session;
}

function currentTerminalSession(terminalId) {
  const sessionId = terminalSessions.get(terminalId);
  return sessionId ? salesSessions.get(sessionId) || null : null;
}

setInterval(() => {
  const now = Date.now();
  for (const [id, session] of salesSessions) {
    if (new Date(session.expiresAt).getTime() > now) continue;
    salesSessions.delete(id);
    if (terminalSessions.get(session.terminalId) === id) terminalSessions.delete(session.terminalId);
  }
}, 60_000).unref();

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

function cleanCustomerField(value) {
  return String(value || "")
    .replace(/^[,.:;\s-]+|[,.:;\s-]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stripCustomerIdentity(value, idNumber = "") {
  let next = String(value || "");
  const digitWord = "(?:sıfır|sifir|bir|iki|üç|uc|dört|dort|beş|bes|altı|alti|yedi|sekiz|dokuz)";
  const spokenId = `(?:(?:\\d|${digitWord})\\s*){11}`;
  const idMarker = "(?:t\\.?\\s*c\\.?|tc|kimlik)";

  next = next.replace(new RegExp(`\\b${idMarker}\\s*(?:kimlik)?\\s*(?:numarası|numarasi|numaram|no)?\\s+${spokenId}`, "giu"), " ");
  if (idNumber) next = next.replace(new RegExp(idNumber.split("").join("\\s*"), "g"), " ");
  next = next.replace(/\b\d{11}\b/g, " ");
  next = next.replace(/\b(?:t\.?\s*c\.?|tc)\s*(?:kimlik)?\s*(?:numarası|numarasi|numaram|no)?\b/giu, " ");
  next = next.replace(/\bkimlik\s*(?:numarası|numarasi|numaram|no)?\b/giu, " ");
  return cleanCustomerField(next);
}

function extractCustomerPhone(text) {
  const source = String(text || "");
  const markedPhone = source.match(/\b(?:telefon|tel|gsm)\s*(?:numarası|numarasi|no)?\s*[:：-]?\s*((?:\+?90[\s.-]*)?0?5(?:[\s.-]*\d){9})/iu);
  const loosePhone = source.match(/(?:^|[^\d])((?:\+?90[\s.-]*)?0?5(?:[\s.-]*\d){9})(?!\d)/u);
  return sanitizePhoneNumber(markedPhone?.[1] || loosePhone?.[1]);
}

function extractMarkedCustomerField(text, marker) {
  const stopMarkers =
    "(?:t\\.?\\s*c\\.?|tc|kimlik|ad\\s+soyad|adım|adim|ad|soyad|telefon|tel|gsm|şehir|sehir|ilçe|ilce|state|mahalle|mahallesi|adres\\s+satırı|adres\\s+satiri|adres|no|numara|kapı|kapi)";
  const match = String(text || "").match(
    new RegExp(`(?:^|[\\s,;])(?:${marker})\\s*(?:[:：-]?\\s*)(.+?)(?=\\s*(?:[,;]|\\b${stopMarkers}\\b)|$)`, "iu")
  );
  return cleanCustomerField(match?.[1]);
}

function parseCustomerDetails(text) {
  const cleaned = cleanCustomerField(text);
  if (!cleaned) {
    return {
      idNumber: "",
      firstName: "",
      lastName: "",
      phone: "",
      city: "",
      state: "",
      neighborhood: "",
      addressLine: "",
      addressNumber: "",
      name: "",
      address: ""
    };
  }

  const idNumber = extractIdNumber(cleaned);
  const searchable = stripCustomerIdentity(cleaned, idNumber);
  const addressMarker = "(?:(?:ev\\s+)?adres(?:im|ım)?|ikametgah(?:ım|im)?|oturduğum\\s+adres|oturdugum\\s+adres)";
  const nameMarker = "(?:benim\\s+)?(?:ad\\s+soyad(?:ım|im)?|ad(?:ım|im)?|adim|ismim|isim|ben)";

  const nameMatch = searchable.match(new RegExp(`${nameMarker}\\s+(.+?)(?=\\s+${addressMarker}\\b|$)`, "iu"));
  const addressMatch = searchable.match(new RegExp(`${addressMarker}\\s+(.+)$`, "iu"));

  let name = cleanCustomerField(nameMatch?.[1]);
  let address = cleanCustomerField(addressMatch?.[1]);

  if ((!name || !address) && /[,;]\s*/.test(cleaned)) {
    const parts = cleaned
      .split(/[,;\n]+/)
      .map((part) => stripCustomerIdentity(part, idNumber))
      .filter(Boolean);
    let nameIndex = -1;

    if (!name) {
      nameIndex = parts.findIndex((part) => /\p{L}/u.test(part) && part.split(/\s+/).length <= 5);
      if (nameIndex >= 0) name = parts[nameIndex];
    }

    if (!address) {
      const addressParts = parts.filter((_, index) => index !== nameIndex);
      if (addressParts.length) address = addressParts.join(", ");
    }
  }

  const fullName = cleanCustomerField(extractMarkedCustomerField(searchable, "ad\\s+soyad(?:ım|im)?|\\bisim\\b|\\bismim\\b")) || name;
  const splitName = splitCustomerName(fullName);
  const firstName = cleanCustomerField(extractMarkedCustomerField(searchable, "\\bad(?:ım|im)?\\b|\\badim\\b")) || splitName.firstName;
  const lastName = cleanCustomerField(extractMarkedCustomerField(searchable, "\\bsoyad(?:ım|im)?\\b|\\bsoyadim\\b")) || splitName.lastName;
  const phone = extractCustomerPhone(cleaned);
  const city = extractMarkedCustomerField(searchable, "şehir|sehir|il(?=\\s|[:：-])");
  const state = extractMarkedCustomerField(searchable, "\\bilçe\\b|\\bilce\\b|\\bstate\\b");
  const neighborhood = extractMarkedCustomerField(searchable, "\\bmahalle\\b|\\bmahallesi\\b|\\bneighborhood\\b");
  const addressNumber = extractMarkedCustomerField(searchable, "adres\\s+no|\\bno\\b|\\bnumara\\b|kapı\\s+no|kapi\\s+no");
  const addressWithoutNumber = addressNumber
    ? address.replace(new RegExp(`\\b(?:no|numara)\\s*:?\\s*${escapeRegExp(addressNumber)}\\b`, "iu"), "")
    : address;
  const addressLine =
    extractMarkedCustomerField(searchable, "adres\\s+satırı|adres\\s+satiri|\\badres\\b") ||
    cleanCustomerField(addressWithoutNumber);
  const next = {
    idNumber,
    firstName,
    lastName,
    phone,
    city,
    state,
    neighborhood,
    addressLine,
    addressNumber
  };

  return {
    ...next,
    name: [firstName, lastName].filter(Boolean).join(" ") || fullName,
    address: formatCustomerAddress(next) || address
  };
}

function fallbackInterpret(text, products = []) {
  const customer = parseCustomerDetails(text);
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
    customer,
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

function rejectLocalWhisperRequests(error) {
  for (const request of localWhisperRequests.values()) {
    clearTimeout(request.timer);
    request.reject(error);
  }
  localWhisperRequests.clear();
}

function handleLocalWhisperLine(line) {
  if (!line.trim()) return;

  let payload;
  try {
    payload = JSON.parse(line);
  } catch {
    localWhisperWorkerError = line.slice(0, 1000);
    return;
  }

  if (payload.type === "ready") {
    localWhisperWorkerReady = true;
    localWhisperWorkerError = "";
    return;
  }

  if (!payload.id || !localWhisperRequests.has(payload.id)) return;
  const request = localWhisperRequests.get(payload.id);
  localWhisperRequests.delete(payload.id);
  clearTimeout(request.timer);

  if (payload.error) {
    request.reject(new Error(payload.error));
    return;
  }

  request.resolve({ text: String(payload.text || "") });
}

function ensureLocalWhisperWorker() {
  if (localWhisperWorker && !localWhisperWorker.killed) return localWhisperWorker;

  localWhisperWorkerReady = false;
  localWhisperWorkerError = "";
  localWhisperWorkerBuffer = "";
  localWhisperWorker = spawn(localWhisperPython, [localWhisperWorkerScript], {
    env: {
      ...process.env,
      LOCAL_WHISPER_MODEL: localWhisperModel
    },
    cwd: __dirname,
    stdio: ["pipe", "pipe", "pipe"]
  });

  localWhisperWorker.stdout.on("data", (chunk) => {
    localWhisperWorkerBuffer += chunk.toString();
    const lines = localWhisperWorkerBuffer.split("\n");
    localWhisperWorkerBuffer = lines.pop() || "";
    for (const line of lines) handleLocalWhisperLine(line);
  });

  localWhisperWorker.stderr.on("data", (chunk) => {
    localWhisperWorkerError = chunk.toString().split("\n").slice(-4).join("\n");
  });

  localWhisperWorker.on("error", (error) => {
    localWhisperWorker = null;
    localWhisperWorkerReady = false;
    rejectLocalWhisperRequests(error);
  });

  localWhisperWorker.on("close", (code) => {
    const errorMessage =
      localWhisperWorkerError ||
      (code === 0 ? "Local Whisper worker stopped." : `Local Whisper worker exited with ${code}.`);
    localWhisperWorker = null;
    localWhisperWorkerReady = false;
    rejectLocalWhisperRequests(new Error(errorMessage));
  });

  return localWhisperWorker;
}

async function transcribeWithLocalWorker(audioPath) {
  const worker = ensureLocalWhisperWorker();
  if (!worker.stdin?.writable) {
    throw new Error("Local Whisper worker başlatılamadı.");
  }

  return new Promise((resolve, reject) => {
    const id = randomUUID();
    const timer = setTimeout(() => {
      localWhisperRequests.delete(id);
      reject(new Error("Ses çözümleme zaman aşımına uğradı. Daha kısa bir kayıt deneyin."));
    }, localWhisperTimeoutMs);

    localWhisperRequests.set(id, { resolve, reject, timer });
    worker.stdin.write(`${JSON.stringify({ id, audioPath })}\n`, (error) => {
      if (!error) return;
      localWhisperRequests.delete(id);
      clearTimeout(timer);
      reject(error);
    });
  });
}

async function transcribeLocally(file) {
  if (file.size < 2048) {
    throw new Error("Kayıt çok kısa veya boş. Biraz daha uzun basılı tutun.");
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "sales-audio-"));
  const extension = audioExtension(file);
  const audioPath = path.join(tmpDir, `speech${extension}`);

  try {
    await fs.writeFile(audioPath, file.buffer);
    return await transcribeWithLocalWorker(audioPath);
  } catch (error) {
    const message = String(error?.message || "");
    const failedAudio = /Failed to load audio|Error opening input|invalid as first byte|End of file|EBML/i.test(message);
    throw new Error(
      failedAudio
        ? "Ses kaydı okunamadı. Kayıt çok kısa, boş veya bozuk olabilir."
        : message || "Ses çözümlenemedi."
    );
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

app.post("/api/sales-sessions", (req, res) => {
  const terminalId = sanitizeTerminalId(req.body?.terminalId);
  if (!terminalId) {
    res.status(400).json({ error: "terminalId gerekli." });
    return;
  }

  const session = createSalesSession(terminalId);
  broadcastSession(session);
  res.status(201).json(publicSession(session));
});

app.get("/api/customers", (_req, res) => {
  res.json(customerProfileList());
});

app.get("/api/customers/:idNumber", (req, res) => {
  const idNumber = String(req.params.idNumber || "").replace(/\D/g, "").slice(0, 11);
  const customer = customerProfiles.get(idNumber);
  if (!customer) {
    res.status(404).json({ error: "Müşteri bulunamadı." });
    return;
  }
  res.json({ ...customer });
});

app.post("/api/customers", (req, res) => {
  const customer = upsertCustomerProfile(req.body);
  if (!customer) {
    res.status(400).json({ error: "Kimlik, ad, soyad ve adres bilgileri gerekli." });
    return;
  }
  res.status(201).json(customer);
});

app.get("/api/sales-sessions/:id", (req, res) => {
  const session = salesSessions.get(req.params.id);
  if (!session) {
    res.status(404).json({ error: "Satış oturumu bulunamadı." });
    return;
  }
  res.json(publicSession(session));
});

app.patch("/api/sales-sessions/:id", (req, res) => {
  const session = salesSessions.get(req.params.id);
  if (!session) {
    res.status(404).json({ error: "Satış oturumu bulunamadı." });
    return;
  }

  const allowedStatuses = new Set([
    "product_input",
    "product_confirm",
    "customer_lookup",
    "customer_confirm",
    "customer_onboarding",
    "customer_review",
    "customer_complete",
    "sale_review",
    "sale_complete"
  ]);
  const next = req.body || {};
  if (allowedStatuses.has(next.status)) session.status = next.status;
  if (Object.hasOwn(next, "product")) session.product = next.product || null;
  if (Object.hasOwn(next, "customerLookupId")) {
    session.customerLookupId = String(next.customerLookupId || "").replace(/\D/g, "").slice(0, 11);
  }
  if (Object.hasOwn(next, "customer")) {
    session.customer = next.customer ? sanitizeCustomerProfile(next.customer) : null;
  }
  if (typeof next.displayProgress === "string") {
    session.displayProgress = next.displayProgress.slice(0, 40);
  }
  if (next.status === "sale_complete") {
    session.customerLookupId = "";
    session.customer = null;
  }
  if (next.status === "customer_complete" && session.customer) {
    session.customer = upsertCustomerProfile(session.customer) || session.customer;
  }
  session.updatedAt = new Date().toISOString();
  session.expiresAt = new Date(Date.now() + sessionTtlMs).toISOString();
  broadcastSession(session);
  res.json(publicSession(session));
});

app.get("/api/sales-sessions/:id/events", (req, res) => {
  const session = salesSessions.get(req.params.id);
  if (!session) {
    res.status(404).end();
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();
  const remove = addStream(sessionStreams, session.id, res);
  writeEvent(res, publicSession(session));
  req.on("close", remove);
});

app.get("/api/terminals/:terminalId/current", (req, res) => {
  const terminalId = sanitizeTerminalId(req.params.terminalId);
  res.json(publicSession(currentTerminalSession(terminalId)));
});

app.get("/api/terminals/:terminalId/events", (req, res) => {
  const terminalId = sanitizeTerminalId(req.params.terminalId);
  if (!terminalId) {
    res.status(400).end();
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();
  const removeStream = addStream(terminalStreams, terminalId, res);
  terminalDisplayConnections.set(terminalId, (terminalDisplayConnections.get(terminalId) || 0) + 1);
  const session = currentTerminalSession(terminalId);
  writeEvent(res, publicSession(session));
  if (session) broadcastSession(session);

  req.on("close", () => {
    removeStream();
    const count = Math.max(0, (terminalDisplayConnections.get(terminalId) || 1) - 1);
    if (count) terminalDisplayConnections.set(terminalId, count);
    else terminalDisplayConnections.delete(terminalId);
    const current = currentTerminalSession(terminalId);
    if (current) broadcastSession(current);
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    localWhisperConfigured: true,
    localWhisperModel,
    localWhisperWorkerReady,
    localWhisperWorkerRunning: Boolean(localWhisperWorker && !localWhisperWorker.killed),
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
    const requestedProvider = String(req.body?.provider || "").toLowerCase();
    const configuredProvider = process.env.TRANSCRIBE_PROVIDER === "openai" ? "openai" : "local";
    const provider = ["local", "openai"].includes(requestedProvider) ? requestedProvider : configuredProvider;

    if (provider === "local") {
      const localResult = await transcribeLocally(req.file);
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
            "Sadece söylenen bilgileri çıkar. Eksik alanları boş string veya 0 bırak. " +
            "Müşteri modunda ad, soyad, telefon, şehir, state/ilçe, mahalle, adres satırı ve adres numarasını ayrı alanlara böl. " +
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
                  phone: { type: "string" },
                  city: { type: "string" },
                  state: { type: "string" },
                  neighborhood: { type: "string" },
                  addressLine: { type: "string" },
                  addressNumber: { type: "string" },
                  name: { type: "string" },
                  address: { type: "string" }
                },
                required: [
                  "idNumber",
                  "firstName",
                  "lastName",
                  "phone",
                  "city",
                  "state",
                  "neighborhood",
                  "addressLine",
                  "addressNumber",
                  "name",
                  "address"
                ]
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
    const fallbackCustomer = parseCustomerDetails(text);
    const interpretedIdNumber = String(interpreted.customer?.idNumber || "").replace(/\D/g, "").slice(0, 11);
    if (fallbackIdNumber.length === 11 && interpretedIdNumber.length !== 11) {
      interpreted.customer.idNumber = fallbackIdNumber;
    }
    for (const field of [
      "firstName",
      "lastName",
      "phone",
      "city",
      "state",
      "neighborhood",
      "addressLine",
      "addressNumber",
      "name",
      "address"
    ]) {
      if (!cleanCustomerField(interpreted.customer?.[field])) interpreted.customer[field] = fallbackCustomer[field] || "";
    }
    interpreted.customer.phone = sanitizePhoneNumber(interpreted.customer.phone);
    if (!cleanCustomerField(interpreted.customer.name)) {
      interpreted.customer.name = [interpreted.customer.firstName, interpreted.customer.lastName].filter(Boolean).join(" ");
    }
    if (!cleanCustomerField(interpreted.customer.address)) {
      interpreted.customer.address = formatCustomerAddress(interpreted.customer);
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
