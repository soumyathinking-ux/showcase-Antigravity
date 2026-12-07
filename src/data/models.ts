import { ModelPricingProfile } from '../types/studio';

export const MODEL_PROFILES: ModelPricingProfile[] = [
  {
    id: 'gemini-2.5-flash',
    provider: 'Google',
    name: 'Gemini 2.5 Flash',
    tier: 'fast',
    inputPer1MUsd: 0.15,
    outputPer1MUsd: 0.60,
    avgLatencyMs: 680,
    bestFor: 'High-volume extraction, classification, ERP schema mapping, initial triage',
  },
  {
    id: 'gemini-2.5-pro',
    provider: 'Google',
    name: 'Gemini 2.5 Pro',
    tier: 'reasoning',
    inputPer1MUsd: 1.25,
    outputPer1MUsd: 10.0,
    avgLatencyMs: 2450,
    bestFor: 'Complex multi-document contract reasoning, regulatory exception adjudication',
  },
  {
    id: 'gpt-4o-mini',
    provider: 'OpenAI',
    name: 'GPT-4o mini',
    tier: 'fast',
    inputPer1MUsd: 0.15,
    outputPer1MUsd: 0.60,
    avgLatencyMs: 740,
    bestFor: 'Fast structured JSON extraction, routing, lightweight validation',
  },
  {
    id: 'gpt-4o',
    provider: 'OpenAI',
    name: 'GPT-4o',
    tier: 'reasoning',
    inputPer1MUsd: 2.50,
    outputPer1MUsd: 10.0,
    avgLatencyMs: 2200,
    bestFor: 'Multi-step tool orchestration, nuanced vendor/customer dispute drafting',
  },
  {
    id: 'claude-3.7-sonnet',
    provider: 'Anthropic',
    name: 'Claude 3.7 Sonnet',
    tier: 'reasoning',
    inputPer1MUsd: 3.00,
    outputPer1MUsd: 15.0,
    avgLatencyMs: 2600,
    bestFor: 'Deep policy/compliance analysis, long-context SOP grounding, audit synthesis',
  },
];

export function computeTokenCostUsd(
  inputTokens: number,
  outputTokens: number,
  model: ModelPricingProfile
): number {
  return (
    (inputTokens / 1_000_000) * model.inputPer1MUsd +
    (outputTokens / 1_000_000) * model.outputPer1MUsd
  );
}

export function formatCurrency(value: number, compact = false): string {
  if (compact) {
    if (Math.abs(value) >= 1_000_000) {
      return `$${(value / 1_000_000).toFixed(2)}M`;
    }
    if (Math.abs(value) >= 1_000) {
      return `$${(value / 1_000).toFixed(0)}K`;
    }
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value < 10 ? 4 : 0,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}
