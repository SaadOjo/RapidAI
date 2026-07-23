# Turkish address reconstruction and registry matching

Status: embedding-only Eskişehir proof of concept completed; application integration not implemented. See [`address-retrieval-experiment.md`](address-retrieval-experiment.md) for results.

## Goal

Improve self-service customer registration when a spoken Turkish address is incomplete or incorrectly transcribed. The system should use valid combinations from an address registry to propose missing administrative fields without inventing addresses.

## Local dataset

The UAVT-style hierarchy from `https://github.com/letreset/UAVT` was downloaded into `data/uavt/` from commit `ed81ece1ba7f9762ea708b50282bf0b8a82da8c8`.

It contains province, district, village/center, neighborhood, and street records. The upstream snapshot has 1,237,654 street rows, including 90,644 rows under Istanbul. Building, external-door, and independent-unit records are not included.

The upstream repository does not state the source snapshot date or provide an explicit data license. Raw CSV files remain local and are excluded from Git. Provenance, freshness, and reuse rights must be confirmed before production use.

## Proposed pipeline

1. Transcribe the recording in Turkish.
2. Extend the existing customer-details interpretation response with an address-only fragment and extracted components:
   - `addressText`
   - `city`
   - `district`
   - `neighborhood`
   - `street`
   - `addressNumber`
3. Construct one canonical searchable document per registry street, for example:
   `İstanbul | Maltepe | Gülsuyu Mahallesi | Burçak Sokak`.
4. Generate registry embeddings offline and store each vector with its hierarchy codes and canonical fields.
5. At runtime, embed the extracted address and retrieve the nearest complete address paths.
6. Rerank the top candidates using the complete combination and hierarchy. A neural cross-encoder or a constrained interpretation model may rerank only candidate IDs returned by retrieval.
7. Calculate confidence from the top score, the margin over the second candidate, hierarchy consistency, and uniqueness of the combination.
8. Populate only registry-backed fields and mark fields that were inferred.
9. Require customer confirmation. If candidates remain ambiguous, ask one targeted question instead of guessing.

## Candidate AI stack

Initial prototype:

- `text-embedding-3-large` at 3,072 dimensions for query and offline registry embeddings
- Exact local cosine-similarity search for the Eskişehir experiment
- One embedding per canonical address path

The completed embedding-only experiment found 76.88% top-1 and 84.38% top-2 holdout retrieval accuracy, but the thresholded pass/fail contract reached only 33% overall accuracy. A vector similarity threshold alone is therefore insufficient.

Potential later improvement:

- Fine-tune a multilingual dual encoder such as `BAAI/bge-m3` or `intfloat/multilingual-e5-base`
- Generate training pairs by omitting address fields and introducing common Turkish ASR variants
- Use hard negatives with repeated neighborhood and street names in different districts

## Safety rules

- The AI may select only records returned from the registry index.
- Never fabricate a street, district, or neighborhood.
- Never infer a building or apartment number from the current street-only dataset.
- Automatically propose a missing field only when the full combination is unique and confidence is above a benchmarked threshold.
- Preserve the original transcript and show inferred fields during confirmation.

## Evaluation

Create a fixed corpus containing complete, partial, misspelled, ASR-corrupted, ambiguous, and contradictory Turkish addresses. Report:

- Exact full-path accuracy
- Top-1 and top-3 retrieval accuracy
- Correct missing-field reconstruction rate
- Unsafe inference rate
- Clarification rate
- p50 and p95 matching latency

Keep tuning and holdout partitions separate before enabling automatic population in production.
