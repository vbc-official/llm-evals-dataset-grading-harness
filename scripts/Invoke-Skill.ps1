<#
.SYNOPSIS
PowerShell runner for standalone skill repository llm-evals-dataset-grading-harness.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/llm-evals-dataset-grading-harness'
)

$ErrorActionPreference = 'Stop'
$SkillId = '179'
$SkillSlug = 'llm-evals-dataset-grading-harness'
$RepoUrl = 'https://github.com/vbc-official/llm-evals-dataset-grading-harness.git'

$RequiredInputs = @(
    @{ Field = 'System Under Test'; Detail = 'Prompt template, RAG pipeline, or agent endpoint with reproducible configuration.' },
    @{ Field = 'Task Success Criteria'; Detail = 'Exact functional, formatting, factual grounding, and safety requirements.' },
    @{ Field = 'Seed Production Traces'; Detail = 'Anonymized real user queries, edge cases, and historical bug reports.' },
    @{ Field = 'Release Thresholds'; Detail = 'Minimum pass rates and maximum latency/cost budgets required to merge.' }
)
$Checklist = @(
    'Versioned golden eval dataset (JSONL) with category and severity tags.',
    'Deterministic assertion suite for schema, tool calls, and policy checks.',
    'Calibrated LLM-as-a-judge rubric scripts with human agreement metrics.',
    'Automated CLI/CI runner outputting pass-rate deltas, latency, and cost.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Building Automated LLM Evaluation Datasets and Grading Harnesses'
            Category = 'AI, LLM & Agent Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
