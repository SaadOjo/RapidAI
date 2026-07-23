import fs from "node:fs";
import path from "node:path";

export const ROOT = path.resolve(import.meta.dirname, "../..");
export const UAVT_DIR = path.join(ROOT, "data/uavt");
export const OUTPUT_DIR = path.join(ROOT, "data/address-retrieval");
export const MODEL = "text-embedding-3-large";
export const DIMENSIONS = 3072;

export function parseCsvLine(line) {
  const fields = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === ";" && !quoted) {
      fields.push(field);
      field = "";
    } else {
      field += character;
    }
  }
  fields.push(field);
  return fields;
}

export function readCsv(fileName) {
  const contents = fs.readFileSync(path.join(UAVT_DIR, fileName), "utf8").replace(/^\uFEFF/, "");
  const lines = contents.split(/\r?\n/).filter(Boolean);
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
  });
}

export function canonicalEmbeddingText(address) {
  return `Türkiye adresi. İl: ${address.city}. İlçe: ${address.district}. Mahalle: ${address.neighborhood}. Cadde veya sokak: ${address.street}.`;
}

export function queryEmbeddingText(rawAddress) {
  const normalized = rawAddress.normalize("NFC").trim().replace(/\s+/g, " ");
  return `Türkiye adresi. Söylenen adres: ${normalized}`;
}

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

export function shuffle(values, random) {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function writeJson(fileName, value) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUTPUT_DIR, fileName), `${JSON.stringify(value, null, 2)}\n`);
}
