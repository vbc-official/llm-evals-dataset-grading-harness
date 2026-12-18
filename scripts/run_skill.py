#!/usr/bin/env python3
"""Python runner and input validator for llm-evals-dataset-grading-harness."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "179",
  "slug": "llm-evals-dataset-grading-harness",
  "title": "Building Automated LLM Evaluation Datasets and Grading Harnesses",
  "description": "Builds reproducible LLM evaluation harnesses featuring curated golden datasets, deterministic code assertions, calibrated LLM-as-a-judge rubrics, and CI regression gates.",
  "category": "AI, LLM & Agent Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "System Under Test",
      "detail": "Prompt template, RAG pipeline, or agent endpoint with reproducible configuration."
    },
    {
      "field": "Task Success Criteria",
      "detail": "Exact functional, formatting, factual grounding, and safety requirements."
    },
    {
      "field": "Seed Production Traces",
      "detail": "Anonymized real user queries, edge cases, and historical bug reports."
    },
    {
      "field": "Release Thresholds",
      "detail": "Minimum pass rates and maximum latency/cost budgets required to merge."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Curate a Stratified Golden Dataset",
      "actions": [
        "Collect 50 to 200+ representative test cases tagged by category (happy path, ambiguity, adversarial, out-of-scope, multi-turn).",
        "Store each case as versioned JSONL containing `id`, `input`, `context`, `expected_facts` or `expected_tool_calls`, and `tags`."
      ]
    },
    {
      "stepTitle": "Implement Deterministic Code Graders",
      "actions": [
        "Write fast, zero-cost assertions for JSON schema compliance, required citations, forbidden strings, tool-name selection, and token/latency limits.",
        "Fail fast on deterministic violations before invoking any LLM judge."
      ]
    },
    {
      "stepTitle": "Build Binary or 3-Point LLM-as-a-Judge Rubrics",
      "actions": [
        "Write single-criterion judge prompts (for example, 'Faithfulness to Context') using binary PASS/FAIL or a clearly anchored 1-to-3 scale.",
        "Require the judge to output a short justification before its verdict and use a pinned judge model at temperature 0."
      ]
    },
    {
      "stepTitle": "Calibrate Judge Against Human Labels",
      "actions": [
        "Have domain reviewers label a 30-to-50-item calibration slice independently.",
        "Measure Cohen's kappa or percent agreement between human labels and the LLM judge; refine rubric wording until agreement >= 85%."
      ]
    },
    {
      "stepTitle": "Automate Regression Runs and Diff Reporting",
      "actions": [
        "Run the harness on every prompt or model change and compute per-tag pass rates, p50/p95 latency, and total eval cost.",
        "Block deployment when critical safety or core accuracy tags regress beyond tolerance."
      ]
    }
  ],
  "rules": [
    "Judge Bias Mitigation: When running pairwise A/B comparisons, evaluate both `(A, B)` and `(B, A)` orders and discard or flag position-inconsistent verdicts.",
    "Single-Criterion Rule: Never ask one LLM judge prompt to score accuracy, tone, safety, and conciseness in a single combined number; score each dimension separately.",
    "Train/Holdout Split: Keep a locked holdout eval slice that is never used to tune few-shot examples or prompt rules."
  ],
  "pitfalls": [
    "Using the exact same model and prompt phrasing to generate and judge outputs without human calibration.",
    "Asking an LLM judge for a vague 1-to-10 score, which produces noisy, unrepeatable ratings.",
    "Testing only clean synthetic inputs and missing real-world typos, partial data, and hostile prompts."
  ],
  "checklist": [
    "Versioned golden eval dataset (JSONL) with category and severity tags.",
    "Deterministic assertion suite for schema, tool calls, and policy checks.",
    "Calibrated LLM-as-a-judge rubric scripts with human agreement metrics.",
    "Automated CLI/CI runner outputting pass-rate deltas, latency, and cost."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
