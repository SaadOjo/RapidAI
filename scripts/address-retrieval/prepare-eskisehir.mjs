import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import {
  OUTPUT_DIR,
  UAVT_DIR,
  canonicalEmbeddingText,
  parseCsvLine,
  readCsv,
  seededRandom,
  shuffle,
  writeJson
} from "./common.mjs";

const TARGETS_PER_CATEGORY = 100;
const CALIBRATION_PER_CATEGORY = 60;
const SEED = 20260721;

const province = readCsv("uavt_il.csv").find((row) => row.adi === "ESKİŞEHİR");
if (!province) throw new Error("ESKİŞEHİR was not found in uavt_il.csv");

const districts = new Map(
  readCsv("uavt_ilce.csv")
    .filter((row) => row.il_kod === province.kodu)
    .map((row) => [row.kod, row])
);
const villages = new Map(
  readCsv("uavt_koy.csv")
    .filter((row) => districts.has(row.ilcekod))
    .map((row) => [row.koykod, row])
);
const neighborhoods = new Map(
  readCsv("uavt_mahalle.csv")
    .filter((row) => villages.has(row.koy_kod))
    .map((row) => [row.kod, row])
);

const streetsPath = path.join(UAVT_DIR, "uavt_sokak.csv");
const input = fs.createReadStream(streetsPath, { encoding: "utf8" });
const lines = readline.createInterface({ input, crlfDelay: Infinity });
let headers;
const canonicalByText = new Map();

for await (const rawLine of lines) {
  const line = rawLine.replace(/^\uFEFF/, "");
  if (!headers) {
    headers = parseCsvLine(line);
    continue;
  }
  if (!line) continue;
  const values = parseCsvLine(line);
  const street = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
  const neighborhood = neighborhoods.get(street.mahalle_kod);
  if (!neighborhood) continue;
  const village = villages.get(neighborhood.koy_kod);
  const district = districts.get(village.ilcekod);
  const address = {
    city: province.adi,
    district: district.ad,
    neighborhood: neighborhood.ad,
    street: `${street.ad} ${street.sokak_turu_aciklama}`
  };
  const canonicalText = canonicalEmbeddingText(address);
  if (!canonicalByText.has(canonicalText)) {
    canonicalByText.set(canonicalText, {
      id: street.kod,
      codes: {
        province: province.kodu,
        district: district.kod,
        neighborhood: neighborhood.kod,
        street: street.kod
      },
      address,
      embeddingText: canonicalText
    });
  }
}

const addresses = [...canonicalByText.values()].sort((left, right) =>
  Number(left.codes.street) - Number(right.codes.street)
);
const countBy = (keyFunction) => {
  const counts = new Map();
  for (const address of addresses) {
    const key = keyFunction(address);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
};
const key = (...values) => values.join("\u001f");
const neighborhoodStreetCounts = countBy(({ address }) => key(address.neighborhood, address.street));
const districtStreetCounts = countBy(({ address }) => key(address.district, address.street));
const streetCounts = countBy(({ address }) => address.street);
const random = seededRandom(SEED);

function makePositiveCategory(name, eligible, query) {
  const selected = shuffle(addresses.filter(eligible), random).slice(0, TARGETS_PER_CATEGORY);
  if (selected.length !== TARGETS_PER_CATEGORY) throw new Error(`Not enough targets for ${name}`);
  return selected.map((record, index) => ({
    id: `${name}-${String(index + 1).padStart(3, "0")}`,
    split: index < CALIBRATION_PER_CATEGORY ? "calibration" : "holdout",
    category: name,
    rawAddress: query(record.address),
    expectedSuccess: true,
    expectedStreetCode: record.codes.street,
    expectedAddress: record.address
  }));
}

const targets = [
  ...makePositiveCategory(
    "missing_district",
    ({ address }) => neighborhoodStreetCounts.get(key(address.neighborhood, address.street)) === 1,
    (address) => `${address.city}, ${address.neighborhood} MAHALLESİ, ${address.street}`
  ),
  ...makePositiveCategory(
    "missing_neighborhood",
    ({ address }) => districtStreetCounts.get(key(address.district, address.street)) === 1,
    (address) => `${address.city}, ${address.district}, ${address.street}`
  ),
  ...makePositiveCategory(
    "missing_city_and_district",
    ({ address }) => neighborhoodStreetCounts.get(key(address.neighborhood, address.street)) === 1,
    (address) => `${address.neighborhood} MAHALLESİ, ${address.street}`
  ),
  ...makePositiveCategory(
    "missing_district_reordered",
    ({ address }) => neighborhoodStreetCounts.get(key(address.neighborhood, address.street)) === 1,
    (address) => `${address.street}, ${address.neighborhood} MAHALLESİ, ${address.city}`
  )
];

const ambiguousByStreet = new Map();
for (const record of addresses) {
  if (streetCounts.get(record.address.street) <= 1) continue;
  if (!ambiguousByStreet.has(record.address.street)) ambiguousByStreet.set(record.address.street, record);
}
const ambiguousRecords = shuffle([...ambiguousByStreet.values()], random).slice(0, TARGETS_PER_CATEGORY);
for (const [index, record] of ambiguousRecords.entries()) {
  targets.push({
    id: `ambiguous_street_only-${String(index + 1).padStart(3, "0")}`,
    split: index < CALIBRATION_PER_CATEGORY ? "calibration" : "holdout",
    category: "ambiguous_street_only",
    rawAddress: `${record.address.street}, ${record.address.city}`,
    expectedSuccess: false,
    expectedStreetCode: null,
    expectedAddress: null,
    validRegistryCompletions: streetCounts.get(record.address.street)
  });
}

fs.mkdirSync(OUTPUT_DIR, { recursive: true });
writeJson("eskisehir-addresses.json", addresses);
writeJson("eskisehir-targets.json", targets);
writeJson("eskisehir-preparation-summary.json", {
  seed: SEED,
  uniqueAddresses: addresses.length,
  targets: targets.length,
  calibrationTargets: targets.filter((target) => target.split === "calibration").length,
  holdoutTargets: targets.filter((target) => target.split === "holdout").length,
  categories: Object.fromEntries(
    [...new Set(targets.map((target) => target.category))].map((category) => [
      category,
      targets.filter((target) => target.category === category).length
    ])
  )
});

console.log(`Prepared ${addresses.length} Eskişehir addresses and ${targets.length} targets.`);
