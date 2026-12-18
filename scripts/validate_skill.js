#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
