#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="179"
SKILL_SLUG="llm-evals-dataset-grading-harness"
REPO_URL="https://github.com/vbc-official/llm-evals-dataset-grading-harness.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "System Under Test" "Prompt template, RAG pipeline, or agent endpoint with reproducible configuration."
  printf '  - %s: %s\n' "Task Success Criteria" "Exact functional, formatting, factual grounding, and safety requirements."
  printf '  - %s: %s\n' "Seed Production Traces" "Anonymized real user queries, edge cases, and historical bug reports."
  printf '  - %s: %s\n' "Release Thresholds" "Minimum pass rates and maximum latency/cost budgets required to merge."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Versioned golden eval dataset (JSONL) with category and severity tags."
  printf '%s\n' "2. [ ] Deterministic assertion suite for schema, tool calls, and policy checks."
  printf '%s\n' "3. [ ] Calibrated LLM-as-a-judge rubric scripts with human agreement metrics."
  printf '%s\n' "4. [ ] Automated CLI/CI runner outputting pass-rate deltas, latency, and cost."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --playbook)
    printf 'Workflow Playbook for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. Curate a Stratified Golden Dataset"
  printf '   - %s\n' "Collect 50 to 200+ representative test cases tagged by category (happy path, ambiguity, adversarial, out-of-scope, multi-turn)."
  printf '   - %s\n' "Store each case as versioned JSONL containing `id`, `input`, `context`, `expected_facts` or `expected_tool_calls`, and `tags`."
  printf '%s\n' "2. Implement Deterministic Code Graders"
  printf '   - %s\n' "Write fast, zero-cost assertions for JSON schema compliance, required citations, forbidden strings, tool-name selection, and token/latency limits."
  printf '   - %s\n' "Fail fast on deterministic violations before invoking any LLM judge."
  printf '%s\n' "3. Build Binary or 3-Point LLM-as-a-Judge Rubrics"
  printf '   - %s\n' "Write single-criterion judge prompts (for example, 'Faithfulness to Context') using binary PASS/FAIL or a clearly anchored 1-to-3 scale."
  printf '   - %s\n' "Require the judge to output a short justification before its verdict and use a pinned judge model at temperature 0."
  printf '%s\n' "4. Calibrate Judge Against Human Labels"
  printf '   - %s\n' "Have domain reviewers label a 30-to-50-item calibration slice independently."
  printf '   - %s\n' "Measure Cohen's kappa or percent agreement between human labels and the LLM judge; refine rubric wording until agreement >= 85%."
  printf '%s\n' "5. Automate Regression Runs and Diff Reporting"
  printf '   - %s\n' "Run the harness on every prompt or model change and compute per-tag pass rates, p50/p95 latency, and total eval cost."
  printf '   - %s\n' "Block deployment when critical safety or core accuracy tags regress beyond tolerance."
    printf '\nRules & Guardrails:\n'
  printf '  * %s\n' "Judge Bias Mitigation: When running pairwise A/B comparisons, evaluate both `(A, B)` and `(B, A)` orders and discard or flag position-inconsistent verdicts."
  printf '  * %s\n' "Single-Criterion Rule: Never ask one LLM judge prompt to score accuracy, tone, safety, and conciseness in a single combined number; score each dimension separately."
  printf '  * %s\n' "Train/Holdout Split: Keep a locked holdout eval slice that is never used to tune few-shot examples or prompt rules."
    ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
