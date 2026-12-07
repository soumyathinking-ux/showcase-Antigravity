import { ProcessDataset } from '../types/studio';
import { formatCurrency } from '../data/models';

export function generateMermaidBpmn(dataset: ProcessDataset): string {
  const lines: string[] = [
    `flowchart LR`,
    `    %% Reinvention Deployed Engineering (RDE) — Target Agentic BPMN`,
    `    %% Value Stream: ${dataset.name}`,
    `    Start((Start)) --> ${dataset.activities[0]?.id || 'N1'}`,
  ];

  for (const act of dataset.activities) {
    const badge =
      act.recommendedArchetype === 'autonomous_agent'
        ? '🤖 Agent'
        : act.recommendedArchetype === 'hitl_copilot'
        ? '🛡️ HITL Copilot'
        : act.recommendedArchetype === 'deterministic_rpa'
        ? '⚡ RPA/API'
        : '👤 Human';
    const label = `${act.name}\\n[${badge} | ${act.system}]`;
    lines.push(`    ${act.id}["${label}"]`);
  }

  for (const edge of dataset.edges) {
    const arrow = edge.isRework ? '-.->' : '-->';
    const lbl = edge.isRework
      ? `|Rework ${edge.pctOfTotal}%|`
      : `|${edge.pctOfTotal}% (${edge.avgTransitionHrs}h)|`;
    lines.push(`    ${edge.from} ${arrow}${lbl} ${edge.to}`);
  }

  const last = dataset.activities[dataset.activities.length - 1];
  if (last) {
    lines.push(`    ${last.id} --> End((Complete))`);
  }

  return lines.join('\n');
}

export function generateAgenticSpecMarkdown(dataset: ProcessDataset): string {
  const agentSections = dataset.agents
    .map(
      (a, i) => `### ${i + 1}. ${a.name} (\`${a.id}\`)
- **Role:** ${a.role}
- **Model Tier & Selection:** \`${a.modelTier.toUpperCase()}\` — **${a.recommendedModel}** (Avg ${a.avgInputTokens} in / ${a.avgOutputTokens} out tokens, ~${a.avgLatencyMs}ms)
- **Triggers:** ${a.triggers.join(', ')}
- **RAG Grounding Sources:** ${a.ragSources.join(' | ')}
- **Tool Contracts:**
${a.tools.map((t) => `  - \`${t.name}\` (${t.system}): ${t.description}`).join('\n')}
- **Guardrails:**
${a.guardrails.map((g) => `  - ${g}`).join('\n')}
- **Human-in-the-Loop (HITL) Escalation Rule:** ${a.hitlEscalationCondition}

\`\`\`text
SYSTEM PROMPT:
${a.systemPrompt}
\`\`\`
`
    )
    .join('\n');

  return `# Agentic Solution Design Specification (RDE Handoff)

**Value Stream:** ${dataset.name}
**Industry / Client Archetype:** ${dataset.industry} — ${dataset.clientArchetype}
**Enterprise Stack:** ${dataset.erpStack.join(', ')}
**Regulatory & Control Scope:** ${dataset.regulatoryFrameworks.join(', ')}

---

## 1. Architectural Vision
${dataset.targetOperatingModel}

## 2. Multi-Agent Pod Architecture & Contracts
${agentSections}

## 3. Process Step Automation & HITL Boundary Matrix
| Step | ERP System | Bottleneck Severity | Target Archetype | HITL Governance Rule |
|---|---|---|---|---|
${dataset.activities
  .map(
    (act) =>
      `| ${act.name} | ${act.system} | ${act.bottleneckSeverity.toUpperCase()} | \`${act.recommendedArchetype}\` | ${act.hitlRule} |`
  )
  .join('\n')}
`;
}

export function generateExecutiveBriefMarkdown(dataset: ProcessDataset): string {
  const b = dataset.baseline;
  const baselineAnnualCost = b.annualCaseVolume * b.baselineCostPerCaseUsd;
  const targetAnnualCost = b.annualCaseVolume * b.targetCostPerCaseUsd;
  const annualSavings = baselineAnnualCost - targetAnnualCost - b.annualPlatformCostUsd;
  const paybackMonths = Math.max(1, Math.round((b.implementationCostUsd / Math.max(1, annualSavings)) * 12));
  const roi3Yr = Math.round(((annualSavings * 3 - b.implementationCostUsd) / b.implementationCostUsd) * 100);

  return `# Executive Value Realization Brief — ${dataset.name}

**Prepared by:** Strategy & Consulting — Process Excellence / Reinvention Deployed Engineering (RDE)
**Scope:** ${b.annualCaseVolume.toLocaleString()} annual transactions | ${dataset.erpStack.join(' + ')}

---

## 1. Executive Summary
${dataset.executiveSummary}

## 2. Baseline Diagnostic Findings
${dataset.problemStatement}

## 3. Quantified Value Realization Case (3-Year Horizon)
| Value Lever | Baseline | Target State | Delta / Impact |
|---|---|---|---|
| End-to-End Cycle Time | ${b.baselineCycleTimeHrs} hrs | ${b.targetCycleTimeHrs} hrs | **-${Math.round(((b.baselineCycleTimeHrs - b.targetCycleTimeHrs) / b.baselineCycleTimeHrs) * 100)}% faster** |
| Straight-Through Processing (STP) | ${b.baselineStpPct}% | ${b.targetStpPct}% | **+${b.targetStpPct - b.baselineStpPct} pts** |
| Fully-Loaded Cost per Case | ${formatCurrency(b.baselineCostPerCaseUsd)} | ${formatCurrency(b.targetCostPerCaseUsd)} | **-${Math.round(((b.baselineCostPerCaseUsd - b.targetCostPerCaseUsd) / b.baselineCostPerCaseUsd) * 100)}% unit cost** |
| Rework & Exception Loop Rate | ${b.baselineReworkPct}% | ${b.targetReworkPct}% | **-${b.baselineReworkPct - b.targetReworkPct} pts** |
| Compliance & Audit Coverage | ${b.baselineComplianceAuditPct}% (sampled) | ${b.targetComplianceAuditPct}% (automated) | **Full trace auditability** |

- **Projected Net Annual Run-Rate Savings:** **${formatCurrency(annualSavings)} / yr**
- **Implementation Investment:** **${formatCurrency(b.implementationCostUsd)}**
- **Estimated Payback Period:** **${paybackMonths} months**
- **3-Year Net ROI:** **${roi3Yr}%**

## 4. Recommended 12-Week RDE Delivery Roadmap
1. **Weeks 1–3 (Discovery & Data Readiness):** Connect ERP event logs, finalize BPMN exception states, index SOP/Policy corpus for RAG.
2. **Weeks 4–7 (Agentic Pod Build & Shadow Mode):** Deploy Orchestrator + Grounding Agents in shadow mode; tune confidence thresholds & token routing.
3. **Weeks 8–10 (HITL Pilot & Compliance Sign-Off):** Enable live HITL workbench for top 2 exception variants; complete SOX/regulatory control testing.
4. **Weeks 11–12 (Scale & Value Tracking):** Transition to production SLA telemetry and executive value realization dashboard.
`;
}

export function generateJiraBacklogMarkdown(dataset: ProcessDataset): string {
  const stories = [
    {
      id: 'RDE-101',
      epic: 'Process Mining & Telemetry',
      title: `Ingest real-time event logs from ${dataset.erpStack[0] || 'ERP'} into Process Observability pipeline`,
      ac: [
        'Extract case_id, activity, timestamp, resource, and status with <15 min latency',
        `Validate conformance against ${dataset.variants[0]?.name || 'Happy Path'}`,
        'Trigger SLA breach alerts when active cases exceed 75% of SLA target',
      ],
    },
    ...dataset.agents.map((a, i) => ({
      id: `RDE-${102 + i}`,
      epic: 'Agentic Orchestration & Guardrails',
      title: `Build & deploy ${a.name} (${a.recommendedModel}) with RAG grounding & tool bindings`,
      ac: [
        `Integrate RAG retrieval over: ${a.ragSources.join(', ')}`,
        `Expose deterministic tool wrappers: ${a.tools.map((t) => t.name).join(', ')}`,
        `Enforce HITL escalation gate: ${a.hitlEscalationCondition}`,
        `Maintain p95 latency < ${Math.round(a.avgLatencyMs * 1.5)}ms and log token telemetry per case`,
      ],
    })),
    {
      id: `RDE-${102 + dataset.agents.length}`,
      epic: 'Governance & Value Realization',
      title: `Deploy Human-in-the-Loop (HITL) Workbench & ${dataset.regulatoryFrameworks[0] || 'Compliance'} Audit Log`,
      ac: [
        'Surface side-by-side RAG citations, confidence score, and proposed ERP payload to human reviewer',
        'Capture immutable approve/reject/override decision with user ID and timestamp',
        'Feed realized cycle time and STP metrics back to Executive Value Dashboard',
      ],
    },
  ];

  return `# Engineering Handoff — RDE Sprint Backlog (${dataset.shortName})

${stories
  .map(
    (s) => `### [${s.id}] ${s.title}
**Epic:** ${s.epic}
**Acceptance Criteria:**
${s.ac.map((c) => `- [ ] ${c}`).join('\n')}
`
  )
  .join('\n')}`;
}
