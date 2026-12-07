import {
  ActivityNode,
  AutomationArchetype,
  EventLogRow,
  ProcessDataset,
  ProcessEdge,
  ProcessVariant,
} from '../types/studio';

export const SAMPLE_CSV_TEMPLATE = `case_id,activity,timestamp,resource,system,cost_usd,status
CASE-1001,Intake & Classification,2026-10-01T08:00:00Z,Ops_Analyst_1,ServiceNow,8.50,ok
CASE-1001,Data Validation,2026-10-01T10:30:00Z,ERP_Bot,SAP S/4HANA,2.00,ok
CASE-1001,Policy & Compliance Check,2026-10-01T18:00:00Z,Compliance_Officer,SAP GRC,24.00,ok
CASE-1001,Manager Approval,2026-10-02T14:00:00Z,Finance_Mgr,SAP S/4HANA,32.00,ok
CASE-1001,Fulfillment & Closure,2026-10-02T17:30:00Z,ERP_Bot,SAP S/4HANA,3.50,ok
CASE-1002,Intake & Classification,2026-10-01T09:15:00Z,Ops_Analyst_2,ServiceNow,9.00,ok
CASE-1002,Data Validation,2026-10-01T13:45:00Z,Ops_Analyst_2,SAP S/4HANA,18.00,exception
CASE-1002,Exception Investigation,2026-10-03T11:00:00Z,Senior_Specialist,Email/Excel,68.00,rework
CASE-1002,Data Validation,2026-10-04T09:00:00Z,Ops_Analyst_2,SAP S/4HANA,18.00,rework
CASE-1002,Policy & Compliance Check,2026-10-04T16:30:00Z,Compliance_Officer,SAP GRC,28.00,ok
CASE-1002,Manager Approval,2026-10-06T10:00:00Z,VP_Finance,SAP S/4HANA,45.00,ok
CASE-1002,Fulfillment & Closure,2026-10-06T12:00:00Z,ERP_Bot,SAP S/4HANA,3.50,ok
CASE-1003,Intake & Classification,2026-10-02T08:30:00Z,Ops_Analyst_1,ServiceNow,8.50,ok
CASE-1003,Data Validation,2026-10-02T11:00:00Z,ERP_Bot,SAP S/4HANA,2.00,ok
CASE-1003,Policy & Compliance Check,2026-10-03T15:00:00Z,Compliance_Officer,SAP GRC,26.00,exception
CASE-1003,Exception Investigation,2026-10-05T14:00:00Z,Senior_Specialist,Email/Excel,74.00,rework
CASE-1003,Policy & Compliance Check,2026-10-06T10:00:00Z,Compliance_Officer,SAP GRC,26.00,rework
CASE-1003,Manager Approval,2026-10-07T09:00:00Z,Finance_Mgr,SAP S/4HANA,32.00,ok
CASE-1003,Fulfillment & Closure,2026-10-07T11:00:00Z,ERP_Bot,SAP S/4HANA,3.50,ok
CASE-1004,Intake & Classification,2026-10-03T07:45:00Z,Ops_Analyst_3,ServiceNow,8.50,ok
CASE-1004,Data Validation,2026-10-03T09:15:00Z,ERP_Bot,SAP S/4HANA,2.00,ok
CASE-1004,Policy & Compliance Check,2026-10-03T13:30:00Z,Compliance_Officer,SAP GRC,24.00,ok
CASE-1004,Manager Approval,2026-10-04T11:00:00Z,Finance_Mgr,SAP S/4HANA,32.00,ok
CASE-1004,Fulfillment & Closure,2026-10-04T13:00:00Z,ERP_Bot,SAP S/4HANA,3.50,ok`;

function classifyArchetype(
  avgDurationHrs: number,
  reworkRatePct: number,
  isComplianceOrApproval: boolean
): AutomationArchetype {
  if (isComplianceOrApproval && reworkRatePct >= 10) return 'hitl_copilot';
  if (isComplianceOrApproval) return 'human_judgment';
  if (reworkRatePct >= 15 || avgDurationHrs >= 12) return 'autonomous_agent';
  return 'deterministic_rpa';
}

export function parseEventLogCsv(csvText: string, fileName = 'Uploaded Process Log'): ProcessDataset {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one event row.');
  }

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const idx = {
    caseId: headers.findIndex((h) => h.includes('case')),
    activity: headers.findIndex((h) => h.includes('act') || h.includes('step') || h.includes('event')),
    timestamp: headers.findIndex((h) => h.includes('time') || h.includes('date')),
    resource: headers.findIndex((h) => h.includes('res') || h.includes('owner') || h.includes('user')),
    system: headers.findIndex((h) => h.includes('sys') || h.includes('app') || h.includes('erp')),
    cost: headers.findIndex((h) => h.includes('cost')),
    status: headers.findIndex((h) => h.includes('stat')),
  };

  if (idx.caseId === -1 || idx.activity === -1) {
    throw new Error('CSV must contain at least "case_id" and "activity" columns.');
  }

  const rows: EventLogRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim());
    if (cols.length < 2) continue;
    const rawStatus = (idx.status >= 0 ? cols[idx.status] : 'ok')?.toLowerCase();
    const status: EventLogRow['status'] =
      rawStatus === 'rework' ? 'rework' : rawStatus === 'exception' ? 'exception' : 'ok';
    rows.push({
      caseId: cols[idx.caseId] || `CASE-${i}`,
      activity: cols[idx.activity] || 'Unknown Activity',
      timestamp:
        idx.timestamp >= 0 && cols[idx.timestamp]
          ? cols[idx.timestamp]
          : new Date(Date.now() + i * 3600_000).toISOString(),
      resource: idx.resource >= 0 && cols[idx.resource] ? cols[idx.resource] : 'Operations Team',
      system: idx.system >= 0 && cols[idx.system] ? cols[idx.system] : 'Enterprise ERP',
      costUsd: idx.cost >= 0 && !Number.isNaN(Number(cols[idx.cost])) ? Number(cols[idx.cost]) : 18,
      status,
    });
  }

  // Group events by caseId and sort by timestamp
  const casesMap = new Map<string, EventLogRow[]>();
  for (const r of rows) {
    if (!casesMap.has(r.caseId)) casesMap.set(r.caseId, []);
    casesMap.get(r.caseId)!.push(r);
  }
  for (const events of casesMap.values()) {
    events.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }

  const totalCases = casesMap.size;
  const activityStats = new Map<
    string,
    {
      cases: Set<string>;
      occurrences: number;
      reworkHits: number;
      durations: number[];
      costs: number[];
      systems: Map<string, number>;
      resources: Map<string, number>;
      firstPosSum: number;
      firstPosCount: number;
    }
  >();

  const edgeStats = new Map<
    string,
    { from: string; to: string; count: number; transitionHrs: number[]; reworkHits: number }
  >();

  const variantMap = new Map<
    string,
    { path: string[]; cases: number; totalCycleHrs: number; totalCost: number; hasRework: boolean }
  >();

  const systemsSet = new Set<string>();

  for (const [caseId, events] of casesMap.entries()) {
    const seenInCase = new Set<string>();
    const path: string[] = [];
    let caseCost = 0;

    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      systemsSet.add(ev.system);
      path.push(ev.activity);
      caseCost += ev.costUsd;

      if (!activityStats.has(ev.activity)) {
        activityStats.set(ev.activity, {
          cases: new Set(),
          occurrences: 0,
          reworkHits: 0,
          durations: [],
          costs: [],
          systems: new Map(),
          resources: new Map(),
          firstPosSum: 0,
          firstPosCount: 0,
        });
      }
      const st = activityStats.get(ev.activity)!;
      if (!st.cases.has(caseId)) {
        st.firstPosSum += i;
        st.firstPosCount += 1;
      }
      st.cases.add(caseId);
      st.occurrences += 1;
      st.costs.push(ev.costUsd);
      st.systems.set(ev.system, (st.systems.get(ev.system) || 0) + 1);
      st.resources.set(ev.resource, (st.resources.get(ev.resource) || 0) + 1);

      if (seenInCase.has(ev.activity) || ev.status === 'rework' || ev.status === 'exception') {
        st.reworkHits += 1;
      }
      seenInCase.add(ev.activity);

      if (i > 0) {
        const prev = events[i - 1];
        const deltaHrs = Math.max(
          0.25,
          (new Date(ev.timestamp).getTime() - new Date(prev.timestamp).getTime()) / 3_600_000
        );
        st.durations.push(deltaHrs);

        const edgeKey = `${prev.activity}|||${ev.activity}`;
        if (!edgeStats.has(edgeKey)) {
          edgeStats.set(edgeKey, {
            from: prev.activity,
            to: ev.activity,
            count: 0,
            transitionHrs: [],
            reworkHits: 0,
          });
        }
        const ed = edgeStats.get(edgeKey)!;
        ed.count += 1;
        ed.transitionHrs.push(deltaHrs);
        if (ev.status === 'rework' || ev.status === 'exception') ed.reworkHits += 1;
      } else {
        st.durations.push(1.5);
      }
    }

    const cycleHrs =
      events.length > 1
        ? Math.max(
            0.5,
            (new Date(events[events.length - 1].timestamp).getTime() -
              new Date(events[0].timestamp).getTime()) /
              3_600_000
          )
        : 2;

    const sig = path.join(' → ');
    const hasRework = events.some((e) => e.status !== 'ok') || new Set(path).size < path.length;
    if (!variantMap.has(sig)) {
      variantMap.set(sig, { path, cases: 0, totalCycleHrs: 0, totalCost: 0, hasRework });
    }
    const v = variantMap.get(sig)!;
    v.cases += 1;
    v.totalCycleHrs += cycleHrs;
    v.totalCost += caseCost;
  }

  // Build ordered ActivityNodes
  const sortedActNames = Array.from(activityStats.entries())
    .sort((a, b) => a[1].firstPosSum / a[1].firstPosCount - b[1].firstPosSum / b[1].firstPosCount)
    .map(([name]) => name);

  const nameToId = new Map<string, string>();
  sortedActNames.forEach((name, i) => nameToId.set(name, `act_${i + 1}`));

  const activities: ActivityNode[] = sortedActNames.map((name, i) => {
    const st = activityStats.get(name)!;
    const avgDur = st.durations.reduce((s, x) => s + x, 0) / Math.max(1, st.durations.length);
    const sortedDurs = [...st.durations].sort((a, b) => a - b);
    const p90 = sortedDurs[Math.floor(sortedDurs.length * 0.9)] || avgDur * 1.6;
    const reworkPct = Math.min(100, Math.round((st.reworkHits / Math.max(1, st.occurrences)) * 100));
    const avgCost = st.costs.reduce((s, x) => s + x, 0) / Math.max(1, st.costs.length);
    const topSys = Array.from(st.systems.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || 'ERP';
    const topRes = Array.from(st.resources.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Ops';

    const lower = name.toLowerCase();
    const isExceptionNode = lower.includes('exception') || lower.includes('investigat') || lower.includes('rework');
    const isComplianceOrApproval =
      lower.includes('approv') || lower.includes('compli') || lower.includes('audit') || lower.includes('risk');

    const archetype = classifyArchetype(avgDur, reworkPct, isComplianceOrApproval);
    const severity: ActivityNode['bottleneckSeverity'] =
      avgDur >= 18 || reworkPct >= 30
        ? 'critical'
        : avgDur >= 8 || reworkPct >= 15
        ? 'high'
        : avgDur >= 4
        ? 'medium'
        : 'low';

    return {
      id: nameToId.get(name)!,
      name,
      shortName: name.length > 22 ? `${name.slice(0, 20)}…` : name,
      swimlane: topRes,
      system: topSys,
      orderIndex: i,
      laneIndex: isExceptionNode ? 1 : isComplianceOrApproval ? 2 : 0,
      casesCount: st.cases.size,
      avgDurationHrs: Number(avgDur.toFixed(1)),
      p90DurationHrs: Number(p90.toFixed(1)),
      waitTimeHrs: Number((avgDur * 0.72).toFixed(1)),
      reworkRatePct: reworkPct,
      slaBreachPct: Math.min(95, Math.round(reworkPct * 0.9 + (avgDur > 10 ? 22 : 6))),
      fteCostPerCaseUsd: Number(avgCost.toFixed(2)),
      bottleneckSeverity: severity,
      rootCauses: [
        reworkPct > 15
          ? `High rework loop frequency (${reworkPct}%) driven by upstream data discrepancies`
          : `Queue wait time accounts for ~72% of step elapsed duration`,
        `Manual handoff within ${topSys} owned by ${topRes}`,
      ],
      scores: {
        dataAvailability: topSys.toLowerCase().includes('email') ? 45 : 82,
        ruleStructuredness: isExceptionNode ? 58 : isComplianceOrApproval ? 72 : 88,
        exceptionFrequency: Math.min(95, Math.max(20, reworkPct * 2 + 25)),
        regulatoryRisk: isComplianceOrApproval ? 86 : 38,
        roiPotential: Math.min(96, Math.round(avgDur * 3 + avgCost * 0.8 + 25)),
      },
      cognitiveComplexity: isExceptionNode ? 78 : isComplianceOrApproval ? 72 : 34,
      volumeValueIndex: Math.min(95, Math.round((st.cases.size / Math.max(1, totalCases)) * 65 + avgCost * 0.5)),
      recommendedArchetype: archetype,
      hitlRule: isComplianceOrApproval
        ? 'Auto-prepare evidence packet via RAG; require human sign-off for high-value or policy-exception cases.'
        : 'Autonomous execution with confidence >= 0.92; escalate anomalies to Operations Queue.',
      agentRole:
        archetype === 'autonomous_agent'
          ? 'Exception Resolution & Grounding Agent'
          : archetype === 'hitl_copilot'
          ? 'Compliance & Approval Copilot'
          : undefined,
    };
  });

  const edges: ProcessEdge[] = Array.from(edgeStats.values()).map((ed) => {
    const fromId = nameToId.get(ed.from)!;
    const toId = nameToId.get(ed.to)!;
    const fromIdx = sortedActNames.indexOf(ed.from);
    const toIdx = sortedActNames.indexOf(ed.to);
    const isRework = toIdx <= fromIdx || ed.reworkHits > 0;
    const avgTrans = ed.transitionHrs.reduce((s, x) => s + x, 0) / Math.max(1, ed.transitionHrs.length);
    return {
      from: fromId,
      to: toId,
      casesCount: ed.count,
      pctOfTotal: Math.round((ed.count / Math.max(1, totalCases)) * 100),
      avgTransitionHrs: Number(avgTrans.toFixed(1)),
      isRework,
      isException: ed.reworkHits > 0,
    };
  });

  const variants: ProcessVariant[] = Array.from(variantMap.values())
    .sort((a, b) => b.cases - a.cases)
    .slice(0, 6)
    .map((v, idx) => ({
      id: `var_${idx + 1}`,
      name: idx === 0 && !v.hasRework ? 'Happy Path (Conformant)' : `Variant ${idx + 1}${v.hasRework ? ' (Rework / Exception)' : ''}`,
      path: v.path,
      casesCount: v.cases,
      sharePct: Math.round((v.cases / Math.max(1, totalCases)) * 100),
      avgCycleTimeHrs: Number((v.totalCycleHrs / v.cases).toFixed(1)),
      avgCostUsd: Number((v.totalCost / v.cases).toFixed(2)),
      isHappyPath: idx === 0 && !v.hasRework,
      conformanceStatus: !v.hasRework ? 'conformant' : v.cases > totalCases * 0.2 ? 'critical_rework' : 'minor_deviation',
      primaryFriction: v.hasRework ? 'Exception & rework loop detected in event trace' : 'Clean straight-through execution',
    }));

  const avgCycle =
    variants.reduce((s, v) => s + v.avgCycleTimeHrs * v.casesCount, 0) / Math.max(1, totalCases);
  const avgCaseCost =
    variants.reduce((s, v) => s + v.avgCostUsd * v.casesCount, 0) / Math.max(1, totalCases);
  const happyCases = variants.filter((v) => v.isHappyPath).reduce((s, v) => s + v.casesCount, 0);
  const stpPct = Math.round((happyCases / Math.max(1, totalCases)) * 100);
  const annualScale = Math.max(12000, totalCases * 250);

  return {
    id: 'custom',
    name: `Custom Mined Process — ${fileName}`,
    shortName: 'Custom Upload',
    industry: 'Enterprise Operations (Custom Event Log)',
    clientArchetype: 'Client Uploaded Event Log Discovery',
    erpStack: Array.from(systemsSet),
    regulatoryFrameworks: ['SOX ITGC', 'Internal LoA Controls', 'ISO 27001'],
    executiveSummary: `Automated process discovery mined ${totalCases} unique cases across ${activities.length} activities from "${fileName}". Baseline Straight-Through Processing (STP) stands at ${stpPct}% with an average cycle time of ${avgCycle.toFixed(1)} hours.`,
    problemStatement: `Manual exception loops and cross-system handoffs across ${Array.from(systemsSet).join(', ')} create avoidable cycle time delays and elevated per-case handling costs.`,
    targetOperatingModel: `Deploy a tiered multi-agent orchestration layer with deterministic RPA for structured steps, autonomous RAG-grounded exception triage, and strict HITL approval gates for compliance steps.`,
    totalCasesMined: totalCases,
    timeframeLabel: 'Uploaded Event Log Window',
    slaTargetHrs: Math.max(24, Math.round(avgCycle * 0.6)),
    activities,
    edges,
    variants,
    agents: [
      {
        id: 'custom_orchestrator',
        name: 'Workflow Triage & State Orchestrator',
        role: 'Classifies incoming cases, monitors SLA timers, and routes exceptions.',
        modelTier: 'fast',
        recommendedModel: 'Gemini 2.5 Flash',
        triggers: ['New Case Intake', 'SLA Threshold Warning'],
        ragSources: ['Enterprise SOP Repository', 'Historical Variant Benchmarks'],
        tools: [
          { name: 'get_case_trace', description: 'Fetches live ERP case state & timestamps', system: Array.from(systemsSet)[0] || 'ERP' },
          { name: 'route_to_queue', description: 'Dispatches case to agent or human queue', system: 'Orchestrator' },
        ],
        guardrails: ['Strict schema validation on case payload', 'PII masking before prompt construction'],
        hitlEscalationCondition: 'Confidence < 0.90 or repeated rework loop (>1 cycle)',
        systemPrompt:
          'You are the Enterprise Process Orchestrator. Evaluate incoming event traces against SOP rules, identify bottleneck risks early, and route either to deterministic automation or the Exception Resolution Agent.',
        avgInputTokens: 1650,
        avgOutputTokens: 320,
        avgLatencyMs: 690,
      },
      {
        id: 'custom_exception_agent',
        name: 'RAG Exception & Compliance Agent',
        role: 'Investigates deviations, grounds decisions in policy docs, and drafts HITL packets.',
        modelTier: 'reasoning',
        recommendedModel: 'Gemini 2.5 Pro',
        triggers: ['Exception Flagged', 'Compliance Check Failed'],
        ragSources: ['Corporate Policy & LoA Matrix', 'Regulatory Controls Library'],
        tools: [
          { name: 'query_policy_rag', description: 'Retrieves relevant policy clauses with citations', system: 'Vector DB' },
          { name: 'submit_hitl_packet', description: 'Creates auditable approval card for manager', system: 'HITL Workbench' },
        ],
        guardrails: ['Mandatory citation grounding for every policy claim', 'Hard stop on unapproved financial overrides'],
        hitlEscalationCondition: 'Always require Human-in-the-Loop sign-off for policy waivers or high-risk exceptions',
        systemPrompt:
          'You are the Compliance & Exception Resolution Agent. Cross-check case anomalies against authoritative policy documents, provide exact clause citations, and escalate to human governance whenever risk thresholds are exceeded.',
        avgInputTokens: 4200,
        avgOutputTokens: 680,
        avgLatencyMs: 2300,
      },
    ],
    scenarios: [
      {
        id: 'custom_sc_1',
        caseId: Array.from(casesMap.keys())[1] || Array.from(casesMap.keys())[0] || 'CASE-1002',
        title: 'Mined Rework Loop Exception — Automated Triage & HITL Resolution',
        severity: 'High',
        valueAtRiskUsd: 32500,
        summary: `Case extracted from "${fileName}" exhibiting rework and exception escalation across ${Array.from(systemsSet).join(' / ')}.`,
        rawInput: {
          Case_ID: Array.from(casesMap.keys())[1] || 'CASE-1002',
          Source_File: fileName,
          Detected_Systems: Array.from(systemsSet).join(', '),
          Baseline_Cycle_Hrs: Number(avgCycle.toFixed(1)),
          Exception_Type: 'Upstream Validation / Compliance Rework',
        },
        baselineManualHrs: Number(avgCycle.toFixed(1)),
        projectedAgenticMins: 6.5,
        steps: [
          {
            agentId: 'custom_orchestrator',
            agentName: 'Workflow Triage & State Orchestrator',
            role: 'Intake & Anomaly Detection',
            modelUsed: 'Gemini 2.5 Flash',
            actionSummary: 'Detected deviation from Happy Path and flagged rework loop risk.',
            reasoning:
              'Event trace indicates validation exception with historical rework probability > 65%. Routing to RAG Exception Agent before queue stall occurs.',
            ragCitations: [
              { doc: 'SOP-OPS-014', clause: 'Section 3.2 — Early Exception Interception', relevance: 0.94 },
            ],
            toolCall: {
              toolName: 'get_case_trace',
              system: Array.from(systemsSet)[0] || 'ERP',
              payload: { case_id: Array.from(casesMap.keys())[1] || 'CASE-1002' },
              response: { status: 'EXCEPTION_DETECTED', elapsed_hrs: Number(avgCycle.toFixed(1)), sla_risk: 'HIGH' },
            },
            guardrailCheck: { status: 'PASS', ruleEvaluated: 'Schema & PII Scrubbing Check', confidence: 0.96 },
            inputTokens: 1580,
            outputTokens: 290,
            latencyMs: 640,
            costUsd: 0.00041,
          },
          {
            agentId: 'custom_exception_agent',
            agentName: 'RAG Exception & Compliance Agent',
            role: 'Policy Grounding & HITL Preparation',
            modelUsed: 'Gemini 2.5 Pro',
            actionSummary: 'Grounded exception against Corporate LoA Policy and prepared Manager Approval Packet.',
            reasoning:
              'Variance exceeds autonomous auto-resolution tolerance. Compiled side-by-side audit evidence and routed to Human-in-the-Loop governance gate.',
            ragCitations: [
              { doc: 'Corporate-LoA-Policy-v4.pdf', clause: 'Clause 7.1 — Exception Approval Thresholds', relevance: 0.97 },
            ],
            guardrailCheck: { status: 'ESCALATE_HITL', ruleEvaluated: 'LoA Exception Governance Gate', confidence: 0.88 },
            inputTokens: 3920,
            outputTokens: 610,
            latencyMs: 2180,
            costUsd: 0.011,
            requiresHitl: true,
            hitlPrompt:
              'Approve recommended remediation and release case to Fulfillment & Closure? Audit trail and policy citations are attached.',
          },
        ],
        finalOutcomeApproved:
          'Human Manager approved remediation. ERP state updated automatically, rework loop eliminated, and full audit log archived.',
        finalOutcomeRejected:
          'Human Manager rejected exception. Case returned to initiator with auto-generated structured remediation instructions.',
      },
    ],
    baseline: {
      annualCaseVolume: annualScale,
      baselineCycleTimeHrs: Number(avgCycle.toFixed(1)),
      targetCycleTimeHrs: Number((avgCycle * 0.32).toFixed(1)),
      baselineStpPct: stpPct,
      targetStpPct: Math.min(92, Math.max(stpPct + 32, 78)),
      baselineCostPerCaseUsd: Number(avgCaseCost.toFixed(2)),
      targetCostPerCaseUsd: Number((avgCaseCost * 0.42).toFixed(2)),
      baselineReworkPct: Math.max(12, 100 - stpPct),
      targetReworkPct: Math.max(4, Math.round((100 - stpPct) * 0.25)),
      baselineComplianceAuditPct: 15,
      targetComplianceAuditPct: 100,
      fteHourlyCostUsd: 65,
      implementationCostUsd: 380000,
      annualPlatformCostUsd: 95000,
    },
  };
}
