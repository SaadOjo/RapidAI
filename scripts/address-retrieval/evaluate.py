#!/usr/bin/env python3
import json
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data" / "address-retrieval"
DIMENSIONS = 3072


def load_json(name):
    with (DATA / name).open(encoding="utf-8") as handle:
        return json.load(handle)


def address_label(record):
    address = record["address"]
    return f'{address["city"]}, {address["district"]}, {address["neighborhood"]} MAHALLESİ, {address["street"]}'


addresses = load_json("eskisehir-addresses.json")
targets = load_json("eskisehir-targets.json")
address_vectors = np.memmap(
    DATA / "eskisehir-address-vectors.f32", dtype="<f4", mode="r"
).reshape(len(addresses), DIMENSIONS)
query_vectors = np.memmap(
    DATA / "eskisehir-query-vectors.f32", dtype="<f4", mode="r"
).reshape(len(targets), DIMENSIONS)

# Normalize defensively even though OpenAI embedding vectors are normally unit length.
address_norms = np.linalg.norm(address_vectors, axis=1, keepdims=True)
normalized_addresses = np.asarray(address_vectors) / np.maximum(address_norms, 1e-12)
query_norms = np.linalg.norm(query_vectors, axis=1, keepdims=True)
normalized_queries = np.asarray(query_vectors) / np.maximum(query_norms, 1e-12)

top_indices = np.empty((len(targets), 2), dtype=np.int64)
top_scores = np.empty((len(targets), 2), dtype=np.float32)
for start in range(0, len(targets), 50):
    end = min(start + 50, len(targets))
    scores = normalized_queries[start:end] @ normalized_addresses.T
    indices = np.argpartition(scores, -2, axis=1)[:, -2:]
    selected_scores = np.take_along_axis(scores, indices, axis=1)
    order = np.argsort(selected_scores, axis=1)[:, ::-1]
    top_indices[start:end] = np.take_along_axis(indices, order, axis=1)
    top_scores[start:end] = np.take_along_axis(selected_scores, order, axis=1)
    print(f"Similarity: {end}/{len(targets)}")

expected_success = np.array([target["expectedSuccess"] for target in targets], dtype=bool)
top1_correct = np.array([
    target["expectedSuccess"]
    and addresses[top_indices[index, 0]]["codes"]["street"] == target["expectedStreetCode"]
    for index, target in enumerate(targets)
])
top2_hit = np.array([
    target["expectedSuccess"]
    and target["expectedStreetCode"]
    in {addresses[position]["codes"]["street"] for position in top_indices[index]}
    for index, target in enumerate(targets)
])
calibration = np.array([target["split"] == "calibration" for target in targets])
holdout = ~calibration


def threshold_metrics(threshold, mask):
    passed = (top_scores[:, 0] >= threshold) & (top_scores[:, 1] < threshold)
    correct = (expected_success & passed & top1_correct) | (~expected_success & ~passed)
    pass_count = int(np.sum(passed & mask))
    correct_passes = int(np.sum(passed & top1_correct & expected_success & mask))
    positives = int(np.sum(expected_success & mask))
    return {
        "threshold": float(threshold),
        "cases": int(np.sum(mask)),
        "contractCorrect": int(np.sum(correct & mask)),
        "contractAccuracy": float(np.mean(correct[mask])),
        "passes": pass_count,
        "correctPasses": correct_passes,
        "passPrecision": float(correct_passes / pass_count) if pass_count else None,
        "positiveCoverage": float(correct_passes / positives) if positives else None,
    }


# Threshold selection is calibration only. Candidate breakpoints are sufficient because
# pass/fail behavior changes only when the threshold crosses a top-1 or top-2 score.
score_values = np.unique(top_scores[calibration].reshape(-1))
thresholds = np.unique(np.concatenate((
    np.array([0.0, 1.0]),
    score_values,
    (score_values[:-1] + score_values[1:]) / 2,
)))
calibration_metrics = [threshold_metrics(value, calibration) for value in thresholds]
best = max(
    calibration_metrics,
    key=lambda item: (
        item["contractAccuracy"],
        item["passPrecision"] if item["passPrecision"] is not None else -1,
        item["positiveCoverage"] if item["positiveCoverage"] is not None else -1,
    ),
)
threshold = best["threshold"]
holdout_metrics = threshold_metrics(threshold, holdout)
passed = (top_scores[:, 0] >= threshold) & (top_scores[:, 1] < threshold)
contract_correct = (expected_success & passed & top1_correct) | (~expected_success & ~passed)

results = []
for index, target in enumerate(targets):
    candidates = []
    for rank in range(2):
        record = addresses[top_indices[index, rank]]
        candidates.append({
            "rank": rank + 1,
            "score": float(top_scores[index, rank]),
            "streetCode": record["codes"]["street"],
            "address": record["address"],
            "canonicalAddress": address_label(record),
            "isExpected": bool(
                target["expectedSuccess"]
                and record["codes"]["street"] == target["expectedStreetCode"]
            ),
        })
    results.append({
        **target,
        "topResults": candidates,
        "threshold": threshold,
        "passed": bool(passed[index]),
        "contractCorrect": bool(contract_correct[index]),
    })


def retrieval_metrics(mask):
    positive_mask = mask & expected_success
    positive_count = int(np.sum(positive_mask))
    top1_exact = int(np.sum(top1_correct & positive_mask))
    top2_exact = int(np.sum(top2_hit & positive_mask))
    return {
        "positiveCases": positive_count,
        "top1Exact": top1_exact,
        "top1Accuracy": float(top1_exact / positive_count) if positive_count else None,
        "top2Hit": top2_exact,
        "top2Accuracy": float(top2_exact / positive_count) if positive_count else None,
        "averageTop1Score": float(np.mean(top_scores[mask, 0])),
        "averageTop2Score": float(np.mean(top_scores[mask, 1])),
    }


category_metrics = {}
for category in sorted({target["category"] for target in targets}):
    mask = np.array([target["category"] == category and target["split"] == "holdout" for target in targets])
    category_metrics[category] = {
        **retrieval_metrics(mask),
        **threshold_metrics(threshold, mask),
    }

summary = {
    "addressCount": len(addresses),
    "targetCount": len(targets),
    "selectedThreshold": threshold,
    "calibration": {
        **retrieval_metrics(calibration),
        **best,
    },
    "holdout": {
        **retrieval_metrics(holdout),
        **holdout_metrics,
    },
    "holdoutByCategory": category_metrics,
}

with (DATA / "eskisehir-results.json").open("w", encoding="utf-8") as handle:
    json.dump(results, handle, ensure_ascii=False, indent=2)
    handle.write("\n")
with (DATA / "eskisehir-results-summary.json").open("w", encoding="utf-8") as handle:
    json.dump(summary, handle, ensure_ascii=False, indent=2)
    handle.write("\n")

print(json.dumps(summary, ensure_ascii=False, indent=2))
