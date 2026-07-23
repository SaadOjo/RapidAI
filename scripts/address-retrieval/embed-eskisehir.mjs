import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import "dotenv/config";
import OpenAI from "openai";
import { DIMENSIONS, MODEL, OUTPUT_DIR, queryEmbeddingText, writeJson } from "./common.mjs";

const BATCH_SIZE = 128;
const addresses = JSON.parse(fs.readFileSync(path.join(OUTPUT_DIR, "eskisehir-addresses.json"), "utf8"));
const targets = JSON.parse(fs.readFileSync(path.join(OUTPUT_DIR, "eskisehir-targets.json"), "utf8"));
const addressTexts = addresses.map((record) => record.embeddingText);
const queryTexts = targets.map((target) => queryEmbeddingText(target.rawAddress));

if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is required");
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function fingerprint(texts) {
  return crypto.createHash("sha256").update(`${MODEL}\n${texts.join("\n")}`).digest("hex");
}

async function requestBatch(inputs, attempt = 1) {
  try {
    const response = await openai.embeddings.create({
      model: MODEL,
      input: inputs,
      encoding_format: "float"
    });
    return response.data.sort((left, right) => left.index - right.index).map((item) => item.embedding);
  } catch (error) {
    if (attempt >= 5) throw error;
    const delay = 1000 * 2 ** (attempt - 1);
    console.warn(`Embedding request failed (attempt ${attempt}); retrying in ${delay}ms: ${error.message}`);
    await new Promise((resolve) => setTimeout(resolve, delay));
    return requestBatch(inputs, attempt + 1);
  }
}

async function embedToBinary(label, texts, outputName) {
  const outputPath = path.join(OUTPUT_DIR, outputName);
  const temporaryPath = `${outputPath}.tmp`;
  const handle = await fs.promises.open(temporaryPath, "w");
  let promptTokens = 0;
  try {
    for (let start = 0; start < texts.length; start += BATCH_SIZE) {
      const batch = texts.slice(start, start + BATCH_SIZE);
      const response = await openai.embeddings.create({
        model: MODEL,
        input: batch,
        encoding_format: "float"
      }).catch(async (error) => {
        console.warn(`Initial ${label} request failed: ${error.message}`);
        return { data: (await requestBatch(batch)).map((embedding, index) => ({ embedding, index })), usage: null };
      });
      const embeddings = response.data
        .sort((left, right) => left.index - right.index)
        .map((item) => item.embedding);
      if (embeddings.length !== batch.length) throw new Error(`Expected ${batch.length} embeddings, received ${embeddings.length}`);
      const buffer = Buffer.allocUnsafe(embeddings.length * DIMENSIONS * Float32Array.BYTES_PER_ELEMENT);
      let offset = 0;
      for (const embedding of embeddings) {
        if (embedding.length !== DIMENSIONS) {
          throw new Error(`Expected ${DIMENSIONS} dimensions, received ${embedding.length}`);
        }
        for (const value of embedding) {
          buffer.writeFloatLE(value, offset);
          offset += Float32Array.BYTES_PER_ELEMENT;
        }
      }
      await handle.write(buffer);
      promptTokens += response.usage?.prompt_tokens || 0;
      console.log(`${label}: ${Math.min(start + batch.length, texts.length)}/${texts.length}`);
    }
  } finally {
    await handle.close();
  }
  await fs.promises.rename(temporaryPath, outputPath);
  return { count: texts.length, promptTokens, fingerprint: fingerprint(texts), outputName };
}

const addressResult = await embedToBinary("addresses", addressTexts, "eskisehir-address-vectors.f32");
const queryResult = await embedToBinary("queries", queryTexts, "eskisehir-query-vectors.f32");
writeJson("eskisehir-embedding-manifest.json", {
  createdAt: new Date().toISOString(),
  model: MODEL,
  dimensions: DIMENSIONS,
  batchSize: BATCH_SIZE,
  addresses: addressResult,
  queries: queryResult,
  totalPromptTokens: addressResult.promptTokens + queryResult.promptTokens
});
console.log("Embedding complete.");
