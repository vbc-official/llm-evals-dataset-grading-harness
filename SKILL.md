---
name: llm-evals-dataset-grading-harness
description: >-
  Use when: Comparing prompts, models, chunking strategies, or temperature settings objectively before shipping changes. Builds reproducible LLM evaluation harnesses featuring curated golden datasets, deterministic code assertions, calibrated LLM-as-a-judge rubrics, and CI regression gates. Produces: Versioned golden eval dataset (JSONL) with category and severity tags. | Kích hoạt khi cần: Xây dựng bộ dữ liệu đánh giá LLM và khung chấm điểm tự động - Xây dựng hệ thống đánh giá LLM tái lập được gồm bộ dữ liệu chuẩn, assertion mã nguồn tất định, thang chấm LLM-as-a-judge hiệu chuẩn và cổng kiểm tra hồi quy CI..
---

# Building Automated LLM Evaluation Datasets and Grading Harnesses (Xây dựng bộ dữ liệu đánh giá LLM và khung chấm điểm tự động)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** AI, LLM & Agent Engineering | **Repository:** `vbc-official/llm-evals-dataset-grading-harness`
> **VI Summary:** Xây dựng hệ thống đánh giá LLM tái lập được gồm bộ dữ liệu chuẩn, assertion mã nguồn tất định, thang chấm LLM-as-a-judge hiệu chuẩn và cổng kiểm tra hồi quy CI.

## 1. When to Use / Khi nào kích hoạt
- Comparing prompts, models, chunking strategies, or temperature settings objectively before shipping changes.
- Replacing ad-hoc 'vibe checks' with repeatable pass/fail metrics in CI/CD.
- Diagnosing where an agent fails across accuracy, formatting, latency, and safety dimensions.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Separate evaluation into deterministic checks (schema, regex, tool args, latency) and semantic checks (rubric-based grading).
- Curate datasets from real production failures and edge cases rather than only happy-path examples.
- Calibrate LLM-as-a-judge prompts against human-labeled ground truth to measure judge agreement before trusting scores.
- Track cost, p95 latency, and pass rate together so quality gains do not hide unacceptable regressions.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **System Under Test** | Prompt template, RAG pipeline, or agent endpoint with reproducible configuration. |
| **Task Success Criteria** | Exact functional, formatting, factual grounding, and safety requirements. |
| **Seed Production Traces** | Anonymized real user queries, edge cases, and historical bug reports. |
| **Release Thresholds** | Minimum pass rates and maximum latency/cost budgets required to merge. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Curate a Stratified Golden Dataset
  - Collect 50 to 200+ representative test cases tagged by category (happy path, ambiguity, adversarial, out-of-scope, multi-turn).
  - Store each case as versioned JSONL containing `id`, `input`, `context`, `expected_facts` or `expected_tool_calls`, and `tags`.

### Step 2: Implement Deterministic Code Graders
  - Write fast, zero-cost assertions for JSON schema compliance, required citations, forbidden strings, tool-name selection, and token/latency limits.
  - Fail fast on deterministic violations before invoking any LLM judge.

### Step 3: Build Binary or 3-Point LLM-as-a-Judge Rubrics
  - Write single-criterion judge prompts (for example, 'Faithfulness to Context') using binary PASS/FAIL or a clearly anchored 1-to-3 scale.
  - Require the judge to output a short justification before its verdict and use a pinned judge model at temperature 0.

### Step 4: Calibrate Judge Against Human Labels
  - Have domain reviewers label a 30-to-50-item calibration slice independently.
  - Measure Cohen's kappa or percent agreement between human labels and the LLM judge; refine rubric wording until agreement >= 85%.

### Step 5: Automate Regression Runs and Diff Reporting
  - Run the harness on every prompt or model change and compute per-tag pass rates, p50/p95 latency, and total eval cost.
  - Block deployment when critical safety or core accuracy tags regress beyond tolerance.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Judge Bias Mitigation: When running pairwise A/B comparisons, evaluate both `(A, B)` and `(B, A)` orders and discard or flag position-inconsistent verdicts.
- Single-Criterion Rule: Never ask one LLM judge prompt to score accuracy, tone, safety, and conciseness in a single combined number; score each dimension separately.
- Train/Holdout Split: Keep a locked holdout eval slice that is never used to tune few-shot examples or prompt rules.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Using the exact same model and prompt phrasing to generate and judge outputs without human calibration.
- [!] Asking an LLM judge for a vague 1-to-10 score, which produces noisy, unrepeatable ratings.
- [!] Testing only clean synthetic inputs and missing real-world typos, partial data, and hostile prompts.

### Verification Checklist
- [ ] Versioned golden eval dataset (JSONL) with category and severity tags.
- [ ] Deterministic assertion suite for schema, tool calls, and policy checks.
- [ ] Calibrated LLM-as-a-judge rubric scripts with human agreement metrics.
- [ ] Automated CLI/CI runner outputting pass-rate deltas, latency, and cost.
