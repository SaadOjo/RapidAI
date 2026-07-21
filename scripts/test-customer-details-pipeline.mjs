import { customerDetailFields, customerDetailsCases } from "./fixtures/customer-details-cases.mjs";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:5173";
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
    if (texts.has(testCase.text) && testCase.text) errors.push(`Duplicate text: ${JSON.stringify(testCase.text)}`);
    ids.add(testCase.id);
    names.add(testCase.name);
    if (testCase.text) texts.add(testCase.text);

    const count = categoryCounts.get(testCase.category) || { tuning: 0, holdout: 0 };
    if (testCase.set === "tuning") count.tuning += 1;
    else if (testCase.set === "holdout") count.holdout += 1;
    else errors.push(`${testCase.id}: invalid set ${testCase.set}.`);
    categoryCounts.set(testCase.category, count);

    const expected = testCase.expected;
    if (!Number.isInteger(expected.status)) errors.push(`${testCase.id}: expected status must be an integer.`);
    if (![null, "NO_DETAILS_FOUND"].includes(expected.error)) errors.push(`${testCase.id}: unsupported error ${expected.error}.`);
    if (expected.success !== (expected.error === null)) errors.push(`${testCase.id}: success and error disagree.`);
    if (Object.keys(expected.details).join(",") !== customerDetailFields.join(",")) {
      errors.push(`${testCase.id}: details fields or field order are invalid.`);
    }
    for (const field of customerDetailFields) {
      if (typeof expected.details[field] !== "string") errors.push(`${testCase.id}: ${field} must be a string.`);
    }
    const hasDetail = customerDetailFields.some((field) => expected.details[field]);
    if (expected.success !== hasDetail) errors.push(`${testCase.id}: success does not match extracted details.`);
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
  const pipelineId = `details-test-${Date.now()}-${index}`;
  try {
    const response = await fetch(`${baseUrl}/api/interpret/customer-details`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pipelineId, text: testCase.text })
    });
    const result = await response.json().catch(() => ({}));
    const actual = {
      status: response.status,
      success: result.success,
      details: result.details,
      error: result.error
    };
    const passed =
      actual.status === testCase.expected.status &&
      actual.success === testCase.expected.success &&
      actual.error === testCase.expected.error &&
      JSON.stringify(actual.details) === JSON.stringify(testCase.expected.details);

    return {
      id: testCase.id,
      case: testCase.name,
      category: testCase.category,
      set: testCase.set,
      passed,
      expected: JSON.stringify(testCase.expected),
      actual: JSON.stringify(actual),
      pipelineId
    };
  } catch (error) {
    return {
      id: testCase.id,
      case: testCase.name,
      category: testCase.category,
      set: testCase.set,
      passed: false,
      expected: JSON.stringify(testCase.expected),
      actual: JSON.stringify({ networkError: error.message }),
      pipelineId
    };
  }
}

function corpusSummary(cases, categoryCounts) {
  return {
    cases: cases.length,
    categories: categoryCounts.size,
    tuning: cases.filter((testCase) => testCase.set === "tuning").length,
    holdout: cases.filter((testCase) => testCase.set === "holdout").length,
    expectedSuccess: cases.filter((testCase) => testCase.expected.success).length,
    expectedMissing: cases.filter((testCase) => !testCase.expected.success).length
  };
}

const validation = validateCases(customerDetailsCases);
if (validation.errors.length) {
  console.error(validation.errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Customer-details corpus is valid:", corpusSummary(customerDetailsCases, validation.categoryCounts));

  if (!validateOnly) {
    if (!new Set(["all", "tuning", "holdout"]).has(requestedSet)) {
      throw new Error(`Unsupported --set value: ${requestedSet}`);
    }
    if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 20) {
      throw new Error("--concurrency must be an integer from 1 to 20.");
    }

    const setCases = requestedSet === "all"
      ? customerDetailsCases
      : customerDetailsCases.filter((testCase) => testCase.set === requestedSet);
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
    console.log(`${results.length - failures.length}/${results.length} customer-details ${requestedSet} cases passed.`);
    if (failures.length) process.exitCode = 1;
  }
}
