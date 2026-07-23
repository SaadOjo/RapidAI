# Eskişehir embedding retrieval experiment

## Scope

This experiment tests the address-retrieval module independently of transcription, customer interpretation, and the application UI. Its public result is either one canonical street-level address or failure.

The experiment uses 13,316 unique Eskişehir address paths from the locally downloaded UAVT-style dataset. No model training or fuzzy matching is involved.

## Representation

Model: `text-embedding-3-large`, using the full 3,072 dimensions.

One embedding is stored per canonical address. Exact canonical input format:

```text
Türkiye adresi. İl: ESKİŞEHİR. İlçe: ODUNPAZARI. Mahalle: SÜMER. Cadde veya sokak: CUMA SOKAK.
```

Exact runtime query wrapper:

```text
Türkiye adresi. Söylenen adres: <raw address>
```

Raw query text receives only NFC Unicode normalization, trimming, and whitespace collapsing. It is not parsed or reordered.

## Validation corpus

The deterministic corpus contains 500 registry-derived cases:

- 100 missing district
- 100 missing neighborhood
- 100 missing city and district
- 100 missing district with reordered components
- 100 ambiguous street-only inputs that should fail

Each category has 60 calibration and 40 holdout cases. Positive examples are selected only when the remaining registry components uniquely identify the original path. Ambiguous street-only examples have multiple valid registry completions.

The calibration set is used only to select the similarity threshold. The holdout remains untouched until evaluation.

## Result rule

Retrieve the top two vectors and apply one global cosine-similarity threshold:

- Exactly one candidate at or above the threshold: return that address.
- Zero candidates at or above the threshold: fail.
- Two or more candidates at or above the threshold: fail.

The calibration-selected threshold was `0.8594316244`.

## Results

Embedding usage was 740,110 tokens: 722,222 registry tokens and 17,888 query tokens. At $0.13 per million tokens, the run cost approximately $0.096.

### Aggregate retrieval

| Split | Positive cases | Top-1 exact | Top-2 contains expected |
|---|---:|---:|---:|
| Calibration | 240 | 189 (78.75%) | 203 (84.58%) |
| Holdout | 160 | 123 (76.88%) | 135 (84.38%) |

### Holdout boundary behavior

- Cases: 200
- Correct boundary outcomes: 66 (33.0%)
- Addresses returned: 27
- Correct returned addresses: 26
- Returned-address precision: 96.30%
- Positive-case coverage: 16.25%

### Holdout retrieval by category

| Category | Top-1 | Top-2 | Boundary coverage |
|---|---:|---:|---:|
| Missing district | 77.5% | 85.0% | 32.5% |
| Missing neighborhood | 67.5% | 72.5% | 22.5% |
| Missing city and district | 77.5% | 92.5% | 0.0% |
| Missing district, reordered | 85.0% | 87.5% | 10.0% |
| Ambiguous street only | N/A | N/A | Correctly failed 100% |

## Conclusion

The single-vector embedding retrieves the exact address as top-1 in roughly 77% of positive holdout cases and in the top two in roughly 84%. This is not sufficient for the pass/fail boundary.

The score distributions overlap heavily. Correct top results often have a second similar result above the threshold, causing failure. One holdout query also passed with the wrong address, so a global vector-similarity threshold does not provide a sufficiently safe guarantee.

This establishes that general semantic embeddings alone are useful for candidate generation, but not reliable enough to serve as the final address resolver under the current contract.

## Reproduction

```bash
python3 -m venv .venv
.venv/bin/pip install -r scripts/address-retrieval/requirements.txt
npm run address:prepare
npm run address:embed
npm run address:evaluate
```

Generated addresses, vectors, targets, and detailed top-1/top-2 results are kept under `data/address-retrieval/` and excluded from Git.
