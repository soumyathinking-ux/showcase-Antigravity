import { LlmConfig, ProcessDataset, SimulationScenario } from '../types/studio';

export interface LiveLlmResult {
  reasoning: string;
  recommendation: string;
  confidence: number;
  guardrailDecision: 'PASS' | 'ESCALATE_HITL';
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  modelUsed: string;
}

export async function runLiveAgentReasoning(
  config: LlmConfig,
  dataset: ProcessDataset,
  scenario: SimulationScenario,
  customPrompt?: string
): Promise<LiveLlmResult> {
  if (config.mode === 'simulated' || !config.apiKey.trim()) {
    throw new Error('Live LLM mode requires a valid API key.');
  }

  const systemInstruction = `You are a Principal Process Excellence & Agentic AI Architect at Accenture Strategy & Consulting (Reinvention Deployed Engineering).
Analyze the following enterprise process exception case for ${dataset.name} (${dataset.industry}, ERP Stack: ${dataset.erpStack.join(', ')}).
Return ONLY valid JSON with these exact keys:
{
  "reasoning": "3-4 concise sentences analyzing root cause, ERP impact, and regulatory/policy grounding.",
  "recommendation": "Clear 2-sentence action plan specifying autonomous vs HITL steps.",
  "confidence": 0.91,
  "guardrailDecision": "PASS" or "ESCALATE_HITL"
}`;

  const userContent = customPrompt
    ? `Custom Case Scenario:\n${customPrompt}`
    : `Case ID: ${scenario.caseId}
Title: ${scenario.title}
Value at Risk: $${scenario.valueAtRiskUsd}
Summary: ${scenario.summary}
Structured Payload: ${JSON.stringify(scenario.rawInput, null, 2)}`;

  const started = performance.now();

  if (config.mode === 'gemini') {
    const model = config.modelName || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(config.apiKey.trim())}`;

    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: userContent }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Gemini API Error (${resp.status}): ${errText.slice(0, 180)}`);
    }

    const data = await resp.json();
    const latencyMs = Math.round(performance.now() - started);
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    return {
      reasoning: parsed.reasoning || 'Analysis completed.',
      recommendation: parsed.recommendation || 'Proceed per governance guardrails.',
      confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.9,
      guardrailDecision: parsed.guardrailDecision === 'PASS' ? 'PASS' : 'ESCALATE_HITL',
      inputTokens: data?.usageMetadata?.promptTokenCount || 950,
      outputTokens: data?.usageMetadata?.candidatesTokenCount || 260,
      latencyMs,
      modelUsed: model,
    };
  }

  // OpenAI compatible mode
  const model = config.modelName || 'gpt-4o-mini';
  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: userContent },
      ],
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`OpenAI API Error (${resp.status}): ${errText.slice(0, 180)}`);
  }

  const data = await resp.json();
  const latencyMs = Math.round(performance.now() - started);
  const rawText = data?.choices?.[0]?.message?.content || '{}';
  const parsed = JSON.parse(rawText);

  return {
    reasoning: parsed.reasoning || 'Analysis completed.',
    recommendation: parsed.recommendation || 'Proceed per governance guardrails.',
    confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.9,
    guardrailDecision: parsed.guardrailDecision === 'PASS' ? 'PASS' : 'ESCALATE_HITL',
    inputTokens: data?.usage?.prompt_tokens || 980,
    outputTokens: data?.usage?.completion_tokens || 280,
    latencyMs,
    modelUsed: model,
  };
}
