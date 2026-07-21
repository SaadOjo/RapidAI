import { customerIdCases } from "./fixtures/customer-id-cases.mjs";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:5173";
const allowedErrors = new Set([null, "INVALID_ID", "NO_ID_FOUND"]);
const requestedSet = argumentValue("--set", "all");
const requestedCategories = argumentList("--category");
const requestedCases = argumentList("--case");
const concurrency = Number(argumentValue("--concurrency", "4"));
const validateOnly = process.argv.includes("--validate-only");
const verbose = process.argv.includes("--verbose");
const summaryOnly = process.argv.includes("--summary-only");

function argumentValue(name, fallback) {
  const prefix = `${name}=`;
  const argument = process.argv.find((value) => value.startsWith(prefix));
  return argument ? argument.slice(prefix.length) : fallback;
}

function argumentList(name) {
  const value = argumentValue(name, "");
  return value ? new Set(value.split(",").map((item) => item.trim()).filter(Boolean)) : null;
}

function validateCases(cases) {
  const errors = [];
  const ids = new Set();
  const names = new Set();
  const texts = new Set();
  const categoryCounts = new Map();

  if (cases.length !== 200) errors.push(`Expected 200 cases, received ${cases.length}.`);

  for (const testCase of cases) {
    if (ids.has(testCase.id)) errors.push(`Duplicate id: ${testCase.id}`);
    if (names.has(testCase.name)) errors.push(`Duplicate name: ${testCase.name}`);
    if (texts.has(testCase.text)) errors.push(`Duplicate text: ${JSON.stringify(testCase.text)}`);
    ids.add(testCase.id);
    names.add(testCase.name);
    texts.add(testCase.text);

    const count = categoryCounts.get(testCase.category) || { tuning: 0, holdout: 0 };
    if (testCase.set === "tuning") count.tuning += 1;
    else if (testCase.set === "holdout") count.holdout += 1;
    else errors.push(`${testCase.id}: invalid set ${testCase.set}.`);
    categoryCounts.set(testCase.category, count);

    const expected = testCase.expected;
    if (!Number.isInteger(expected.status)) errors.push(`${testCase.id}: expected status must be an integer.`);
    if (!allowedErrors.has(expected.error)) errors.push(`${testCase.id}: unsupported error ${expected.error}.`);
    if (expected.success !== (expected.error === null)) errors.push(`${testCase.id}: success and error disagree.`);
    if (!/^\d*$/.test(expected.idNumber)) errors.push(`${testCase.id}: idNumber must contain only digits.`);
    if (expected.error === null && expected.idNumber.length !== 11) errors.push(`${testCase.id}: successful IDs must be 11 digits.`);
    if (expected.error === "INVALID_ID" && (!expected.idNumber || expected.idNumber.length === 11)) {
      errors.push(`${testCase.id}: INVALID_ID must preserve a non-11-digit candidate.`);
    }
    if (expected.error === "NO_ID_FOUND" && expected.idNumber !== "") {
      errors.push(`${testCase.id}: NO_ID_FOUND must have an empty idNumber.`);
    }
  }

  if (categoryCounts.size !== 20) errors.push(`Expected 20 categories, received ${categoryCounts.size}.`);
  for (const [category, counts] of categoryCounts) {
    if (counts.tuning !== 8 || counts.holdout !== 2) {
      errors.push(`${category}: expected 8 tuning and 2 holdout cases, received ${counts.tuning}/${counts.holdout}.`);
    }
  }

  return { errors, categoryCounts };
}

async function runCase(testCase, index) {
  const pipelineId = `prompt-test-${Date.now()}-${index}`;
  const startedAt = performance.now();
  const response = await fetch(`${baseUrl}/api/interpret/customer-id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pipelineId, text: testCase.text })
  });

  let result;
  try {
    result = await response.json();
  } catch {
    result = {};
  }

  const expected = testCase.expected;
  const passed =
    response.status === expected.status &&
    result.success === expected.success &&
    result.idNumber === expected.idNumber &&
    result.error === expected.error;

  return {
    id: testCase.id,
    case: testCase.name,
    category: testCase.category,
    set: testCase.set,
    passed,
    expected: JSON.stringify(expected),
    actual: JSON.stringify({
      status: response.status,
      success: result.success,
      idNumber: result.idNumber,
      error: result.error
    }),
    latencyMs: Math.round(performance.now() - startedAt),
    pipelineId
  };
}

function percentile(values, percentileValue) {
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.max(0, Math.ceil(percentileValue * sorted.length) - 1)];
}

function corpusSummary(cases, categoryCounts) {
  return {
    cases: cases.length,
    categories: categoryCounts.size,
    tuning: cases.filter((testCase) => testCase.set === "tuning").length,
    holdout: cases.filter((testCase) => testCase.set === "holdout").length,
    expectedValid: cases.filter((testCase) => testCase.expected.error === null).length,
    expectedInvalid: cases.filter((testCase) => testCase.expected.error === "INVALID_ID").length,
    expectedMissing: cases.filter((testCase) => testCase.expected.error === "NO_ID_FOUND").length
  };
}

const validation = validateCases(customerIdCases);
if (validation.errors.length) {
  console.error(validation.errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Customer-ID corpus is valid:", corpusSummary(customerIdCases, validation.categoryCounts));

  if (!validateOnly) {
    if (!new Set(["all", "tuning", "holdout"]).has(requestedSet)) {
      throw new Error(`Unsupported --set value: ${requestedSet}`);
    }
    if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 20) {
      throw new Error("--concurrency must be an integer from 1 to 20.");
    }

    const setCases = requestedSet === "all"
      ? customerIdCases
      : customerIdCases.filter((testCase) => testCase.set === requestedSet);
    const selectedCases = setCases.filter((testCase) =>
      (!requestedCategories || requestedCategories.has(testCase.category)) &&
      (!requestedCases || requestedCases.has(testCase.id))
    );
    if (!selectedCases.length) throw new Error("No test cases matched the requested filters.");
    const results = [];
    for (let index = 0; index < selectedCases.length; index += concurrency) {
      const batch = selectedCases.slice(index, index + concurrency);
      results.push(...await Promise.all(batch.map((testCase, offset) => runCase(testCase, index + offset))));
    }

    const failures = results.filter((result) => !result.passed);
    const categoryResults = [...new Set(results.map((result) => result.category))].map((category) => {
      const categoryCases = results.filter((result) => result.category === category);
      return {
        category,
        passed: categoryCases.filter((result) => result.passed).length,
        total: categoryCases.length
      };
    });

    console.table(categoryResults);
    if (verbose) console.table(results);
    else if (failures.length && !summaryOnly) console.table(failures);
    const latencies = results.map((result) => result.latencyMs);
    console.log("Request latency (ms):", {
      average: Math.round(latencies.reduce((total, latency) => total + latency, 0) / latencies.length),
      p50: percentile(latencies, 0.5),
      p95: percentile(latencies, 0.95),
      min: Math.min(...latencies),
      max: Math.max(...latencies)
    });
    console.log(`${results.length - failures.length}/${results.length} customer-ID ${requestedSet} cases passed.`);
    if (failures.length) process.exitCode = 1;
  }
}
