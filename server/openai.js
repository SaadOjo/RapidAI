import OpenAI, { toFile } from "openai";
import path from "node:path";
function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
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

async function transcribeWithOpenAI(openai, file) {
  const apiFile = await toFile(file.buffer, openAIFileName(file), {
    type: file.mimetype || "application/octet-stream"
  });
  return openai.audio.transcriptions.create({
    file: apiFile,
    model: process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-transcribe",
    language: "tr",
    response_format: "json"
  });
}

export { getOpenAIClient, transcribeWithOpenAI };
