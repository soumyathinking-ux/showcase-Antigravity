export type AutomationArchetype =
  | 'autonomous_agent'
  | 'hitl_copilot'
  | 'deterministic_rpa'
  | 'human_judgment';

export type ProcessStreamId = 's2p' | 'o2c' | 'claims' | 'custom';

export type NavTabId =
  | 'overview'
  | 'mining'
  | 'readiness'
  | 'agentic'
  | 'finops'
  | 'deliverables';

export interface EventLogRow {
  caseId: string;
  activity: string;
  timestamp: string; // ISO string
  resource: string;
  system: string;
  costUsd: number;
  status: 'ok' | 'exception' | 'rework';
}

export interface ActivityNode {
  id: string;
  name: string;
  shortName: string;
  swimlane: string;
  system: string;
  orderIndex: number;
  laneIndex: number; // 0 = Happy Path, 1 = Exception / Compliance, 2 = Escalation / HITL
  casesCount: number;
  avgDurationHrs: number;
  p90DurationHrs: number;
  waitTimeHrs: number;
  reworkRatePct: number;
  slaBreachPct: number;
  fteCostPerCaseUsd: number;
  bottleneckSeverity: 'low' | 'medium' | 'high' | 'critical';
  rootCauses: string[];
  // AI Readiness scoring (0-100)
  scores: {
    dataAvailability: number;
    ruleStructuredness: number;
    exceptionFrequency: number;
    regulatoryRisk: number; // higher = more risk => favors HITL/Guardrails
    roiPotential: number;
  };
  cognitiveComplexity: number; // 0-100 (for 2x2 matrix)
  volumeValueIndex: number; // 0-100 (for 2x2 matrix)
  recommendedArchetype: AutomationArchetype;
  hitlRule: string;
  agentRole?: string;
}

export interface ProcessEdge {
  from: string;
  to: string;
  casesCount: number;
  pctOfTotal: number;
  avgTransitionHrs: number;
  isRework?: boolean;
  isException?: boolean;
  label?: string;
}

export interface ProcessVariant {
  id: string;
  name: string;
  path: string[];
  casesCount: number;
  sharePct: number;
  avgCycleTimeHrs: number;
  avgCostUsd: number;
  isHappyPath: boolean;
  conformanceStatus: 'conformant' | 'minor_deviation' | 'critical_rework';
  primaryFriction: string;
}

export interface AgentBlueprint {
  id: string;
  name: string;
  role: string;
  modelTier: 'fast' | 'reasoning';
  recommendedModel: string;
  triggers: string[];
  ragSources: string[];
  tools: { name: string; description: string; system: string }[];
  guardrails: string[];
  hitlEscalationCondition: string;
  systemPrompt: string;
  avgInputTokens: number;
  avgOutputTokens: number;
  avgLatencyMs: number;
}

export interface SimulationStep {
  agentId: string;
  agentName: string;
  role: string;
  modelUsed: string;
  actionSummary: string;
  reasoning: string;
  ragCitations: { doc: string; clause: string; relevance: number }[];
  toolCall?: {
    toolName: string;
    system: string;
    payload: Record<string, unknown>;
    response: Record<string, unknown>;
  };
  guardrailCheck: {
    status: 'PASS' | 'WARN' | 'ESCALATE_HITL';
    ruleEvaluated: string;
    confidence: number;
  };
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  costUsd: number;
  requiresHitl?: boolean;
  hitlPrompt?: string;
}

export interface SimulationScenario {
  id: string;
  caseId: string;
  title: string;
  severity: 'High' | 'Critical' | 'Medium';
  valueAtRiskUsd: number;
  summary: string;
  rawInput: Record<string, string | number>;
  baselineManualHrs: number;
  projectedAgenticMins: number;
  steps: SimulationStep[];
  finalOutcomeApproved: string;
  finalOutcomeRejected: string;
}

export interface ValueBaseline {
  annualCaseVolume: number;
  baselineCycleTimeHrs: number;
  targetCycleTimeHrs: number;
  baselineStpPct: number;
  targetStpPct: number;
  baselineCostPerCaseUsd: number;
  targetCostPerCaseUsd: number;
  baselineReworkPct: number;
  targetReworkPct: number;
  baselineComplianceAuditPct: number;
  targetComplianceAuditPct: number;
  fteHourlyCostUsd: number;
  implementationCostUsd: number;
  annualPlatformCostUsd: number;
}

export interface ProcessDataset {
  id: ProcessStreamId;
  name: string;
  shortName: string;
  industry: string;
  clientArchetype: string;
  erpStack: string[];
  regulatoryFrameworks: string[];
  executiveSummary: string;
  problemStatement: string;
  targetOperatingModel: string;
  totalCasesMined: number;
  timeframeLabel: string;
  slaTargetHrs: number;
  activities: ActivityNode[];
  edges: ProcessEdge[];
  variants: ProcessVariant[];
  agents: AgentBlueprint[];
  scenarios: SimulationScenario[];
  baseline: ValueBaseline;
}

export interface LlmConfig {
  mode: 'simulated' | 'gemini' | 'openai';
  apiKey: string;
  modelName: string;
}

export interface ModelPricingProfile {
  id: string;
  provider: 'Google' | 'OpenAI' | 'Anthropic';
  name: string;
  tier: 'fast' | 'reasoning';
  inputPer1MUsd: number;
  outputPer1MUsd: number;
  avgLatencyMs: number;
  bestFor: string;
}
