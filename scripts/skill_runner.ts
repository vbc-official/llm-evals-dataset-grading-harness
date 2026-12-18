import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
