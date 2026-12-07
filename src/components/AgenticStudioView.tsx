import React, { useEffect, useState } from 'react';
import {
  Bot,
  Play,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  BookOpen,
  Terminal,
  CheckCircle2,
  XCircle,
  Clock,
  Coins,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { AgentBlueprint, LlmConfig, ProcessDataset, SimulationScenario } from '../types/studio';
import { LiveLlmResult, runLiveAgentReasoning } from '../engine/llmClient';

interface AgenticStudioViewProps {
  dataset: ProcessDataset;
  llmConfig: LlmConfig;
  onOpenApiSettings: () => void;
}

export const AgenticStudioView: React.FC<AgenticStudioViewProps> = ({
  dataset,
  llmConfig,
  onOpenApiSettings,
}) => {
  const [selectedAgentId, setSelectedAgentId] = useState<string>(dataset.agents[0]?.id || '');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(dataset.scenarios[0]?.id || '');
  const [visibleStepCount, setVisibleStepCount] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [hitlDecision, setHitlDecision] = useState<'pending' | 'approved' | 'rejected' | null>(null);
  const [customScenarioText, setCustomScenarioText] = useState<string>('');
  const [liveResult, setLiveResult] = useState<LiveLlmResult | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedAgentId(dataset.agents[0]?.id || '');
    setSelectedScenarioId(dataset.scenarios[0]?.id || '');
    setVisibleStepCount(0);
    setHitlDecision(null);
    setIsRunning(false);
    setLiveResult(null);
    setLiveError(null);
  }, [dataset]);

  const selectedAgent: AgentBlueprint | undefined =
    dataset.agents.find((a) => a.id === selectedAgentId) || dataset.agents[0];
  const scenario: SimulationScenario | undefined =
    dataset.scenarios.find((s) => s.id === selectedScenarioId) || dataset.scenarios[0];

  const resetRun = () => {
    setVisibleStepCount(0);
    setHitlDecision(null);
    setIsRunning(false);
    setLiveResult(null);
    setLiveError(null);
  };

  const runSimulation = async () => {
    if (!scenario) return;
    resetRun();
    setIsRunning(true);

    // If Live LLM mode is active and API key is provided, run live call in parallel/first
    if (llmConfig.mode !== 'simulated' && llmConfig.apiKey.trim()) {
      try {
        const res = await runLiveAgentReasoning(
          llmConfig,
          dataset,
          scenario,
          customScenarioText.trim() || undefined
        );
        setLiveResult(res);
      } catch (err) {
        setLiveError(err instanceof Error ? err.message : 'Live LLM request failed.');
      }
    }

    // Step-by-step animated execution until HITL pause or completion
    for (let i = 0; i < scenario.steps.length; i++) {
      await new Promise((r) => setTimeout(r, 650));
      setVisibleStepCount(i + 1);
      if (scenario.steps[i].requiresHitl) {
        setHitlDecision('pending');
        setIsRunning(false);
        return;
      }
    }
    setHitlDecision('approved');
    setIsRunning(false);
  };

  const handleHitlDecision = async (decision: 'approved' | 'rejected') => {
    if (!scenario) return;
    setHitlDecision(decision);
    if (decision === 'approved' && visibleStepCount < scenario.steps.length) {
      setIsRunning(true);
      for (let i = visibleStepCount; i < scenario.steps.length; i++) {
        await new Promise((r) => setTimeout(r, 600));
        setVisibleStepCount(i + 1);
      }
      setIsRunning(false);
    }
  };

  const executedSteps = scenario ? scenario.steps.slice(0, visibleStepCount) : [];
  const totalTokens = executedSteps.reduce((s, st) => s + st.inputTokens + st.outputTokens, 0);
  const totalLatencyMs = executedSteps.reduce((s, st) => s + st.latencyMs, 0);
  const totalCostUsd = executedSteps.reduce((s, st) => s + st.costUsd, 0);

  return (
    <div className="space-y-6">
      {/* Section 1: Multi-Agent Pod Blueprint */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Multi-Agent Pod Architecture & Contract Specifications
            </h2>
            <p className="text-xs text-slate-500">
              Select any agent to inspect its model tier, system prompt, RAG grounding sources, tool bindings, and guardrails.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-violet-50 text-violet-700 border border-violet-200">
            Tiered Routing: Fast Triage + Reasoning Grounding
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {dataset.agents.map((agent, idx) => {
            const active = agent.id === selectedAgent?.id;
            return (
              <button
                key={agent.id}
                onClick={() => setSelectedAgentId(agent.id)}
                className={`text-left p-3.5 rounded-xl border transition-all ${
                  active
                    ? 'border-violet-600 bg-violet-50/70 ring-1 ring-violet-600'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Agent 0{idx + 1}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      agent.modelTier === 'reasoning'
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {agent.recommendedModel}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900">{agent.name}</div>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{agent.role}</p>
              </button>
            );
          })}
        </div>

        {selectedAgent && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-50 rounded-xl p-4 border border-slate-200/80 text-xs">
            <div className="lg:col-span-5 space-y-2.5">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-violet-600" /> System Prompt & Role Contract
              </div>
              <pre className="p-3 rounded-lg bg-[#0B1120] text-slate-200 text-[11px] font-mono whitespace-pre-wrap leading-relaxed">
                {selectedAgent.systemPrompt}
              </pre>
            </div>
            <div className="lg:col-span-4 space-y-2.5">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" /> RAG Grounding & Tool Bindings
              </div>
              <div className="space-y-1.5">
                {selectedAgent.ragSources.map((src) => (
                  <div key={src} className="px-2.5 py-1 rounded bg-white border border-slate-200 text-[11px] text-slate-700">
                    📚 {src}
                  </div>
                ))}
                {selectedAgent.tools.map((t) => (
                  <div key={t.name} className="px-2.5 py-1.5 rounded bg-white border border-slate-200 text-[11px]">
                    <span className="font-mono font-semibold text-violet-700">{t.name}()</span>{' '}
                    <span className="text-slate-400">[{t.system}]</span>
                    <div className="text-slate-500 text-[10px]">{t.description}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-3 space-y-2.5">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Guardrails & HITL Gate
              </div>
              <ul className="space-y-1.5">
                {selectedAgent.guardrails.map((g) => (
                  <li key={g} className="text-[11px] text-slate-700 flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                <strong>HITL Escalation:</strong> {selectedAgent.hitlEscalationCondition}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section 2: Interactive Live Multi-Agent Execution Sandbox */}
      {scenario && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left Panel: Scenario Selector & Case Payload */}
          <div className="xl:col-span-4 space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Exception Case Sandbox</h3>
                <button
                  onClick={onOpenApiSettings}
                  className="text-[11px] font-semibold text-violet-600 hover:text-violet-800"
                >
                  {llmConfig.mode === 'simulated' ? 'Enable Live API' : `Live: ${llmConfig.modelName}`}
                </button>
              </div>

              <div className="space-y-2">
                {dataset.scenarios.map((sc) => (
                  <button
                    key={sc.id}
                    onClick={() => {
                      setSelectedScenarioId(sc.id);
                      resetRun();
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      sc.id === scenario.id
                        ? 'border-violet-600 bg-violet-50/70'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="font-mono text-violet-700">{sc.caseId}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full ${
                          sc.severity === 'Critical'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {sc.severity} · ${sc.valueAtRiskUsd.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 mt-1">{sc.title}</div>
                  </button>
                ))}
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{scenario.summary}</p>

              {/* Structured ERP Input */}
              <div className="rounded-lg bg-slate-900 p-3.5 text-slate-200 font-mono text-[11px] space-y-1">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                  Incoming ERP Event Payload
                </div>
                {Object.entries(scenario.rawInput).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2">
                    <span className="text-slate-400">{k}:</span>
                    <span className="text-emerald-300 text-right">{String(v)}</span>
                  </div>
                ))}
              </div>

              {llmConfig.mode !== 'simulated' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Optional Custom Scenario Override (Live LLM Mode)
                  </label>
                  <textarea
                    rows={2}
                    value={customScenarioText}
                    onChange={(e) => setCustomScenarioText(e.target.value)}
                    placeholder="Or type any custom exception case to test live Gemini/OpenAI reasoning..."
                    className="w-full p-2.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={runSimulation}
                  disabled={isRunning}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {isRunning ? 'Executing Agents...' : 'Run Multi-Agent Pod'}
                </button>
                <button
                  onClick={resetRun}
                  className="p-2.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
                  title="Reset simulation"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Live Telemetry Card */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3" /> Latency
                </div>
                <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                  {(totalLatencyMs / 1000).toFixed(2)}s
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                  <Sparkles className="w-3 h-3" /> Tokens
                </div>
                <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                  {totalTokens.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                  <Coins className="w-3 h-3" /> Cost
                </div>
                <div className="text-sm font-bold font-mono text-emerald-700 mt-0.5">
                  ${totalCostUsd.toFixed(4)}
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Live Agent Execution Trace & HITL Gate */}
          <div className="xl:col-span-8 bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Live Multi-Agent Orchestration Trace & Guardrail Telemetry
                </h3>
                <p className="text-xs text-slate-500">
                  Baseline manual handling: <strong>{scenario.baselineManualHrs} hrs</strong> → Target Agentic Pod:{' '}
                  <strong className="text-emerald-700">{scenario.projectedAgenticMins} mins</strong>
                </p>
              </div>
              {hitlDecision === 'approved' && visibleStepCount === scenario.steps.length && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Workflow Completed
                </span>
              )}
            </div>

            {liveError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                <strong>Live LLM Error (fell back to simulation trace):</strong> {liveError}
              </div>
            )}

            {liveResult && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Live {liveResult.modelUsed} Reasoning Output
                  </span>
                  <span className="font-mono text-[11px]">
                    {liveResult.latencyMs}ms · {liveResult.inputTokens + liveResult.outputTokens} tokens · Conf{' '}
                    {Math.round(liveResult.confidence * 100)}%
                  </span>
                </div>
                <p className="text-xs text-emerald-950 leading-relaxed">{liveResult.reasoning}</p>
                <p className="text-xs font-semibold text-emerald-900">
                  Recommendation: {liveResult.recommendation}
                </p>
              </div>
            )}

            {executedSteps.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto">
                  <Bot className="w-6 h-6" />
                </div>
                <div className="text-sm font-bold text-slate-800">Ready to Execute Multi-Agent Pod</div>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Click <strong>Run Multi-Agent Pod</strong> to watch intake triage, RAG contract grounding, ERP tool
                  execution, and interactive Human-in-the-Loop governance in action.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {executedSteps.map((st, idx) => (
                  <div
                    key={`${st.agentId}-${idx}`}
                    className="rounded-xl border border-slate-200 p-4 bg-slate-50/60 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="text-xs font-bold text-slate-900">{st.agentName}</div>
                          <div className="text-[11px] text-slate-500">
                            {st.role} · <span className="font-mono">{st.modelUsed}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] font-mono">
                        <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                          {st.latencyMs}ms · ${st.costUsd.toFixed(4)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-sans font-bold ${
                            st.guardrailCheck.status === 'PASS'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {st.guardrailCheck.status} ({Math.round(st.guardrailCheck.confidence * 100)}%)
                        </span>
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-slate-900">{st.actionSummary}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">{st.reasoning}</p>

                    {/* RAG Citations */}
                    {st.ragCitations.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {st.ragCitations.map((c, ci) => (
                          <span
                            key={ci}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-900"
                          >
                            <BookOpen className="w-3 h-3 text-indigo-600" />
                            <strong>{c.doc}:</strong> {c.clause} ({Math.round(c.relevance * 100)}%)
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Tool Call Inspector */}
                    {st.toolCall && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px] font-mono">
                        <div className="p-2.5 rounded-lg bg-slate-900 text-slate-200 overflow-x-auto">
                          <div className="text-violet-300 text-[10px] mb-1">
                            TOOL CALL → {st.toolCall.toolName} ({st.toolCall.system})
                          </div>
                          {JSON.stringify(st.toolCall.payload)}
                        </div>
                        <div className="p-2.5 rounded-lg bg-slate-900 text-emerald-300 overflow-x-auto">
                          <div className="text-slate-400 text-[10px] mb-1">ERP / TOOL RESPONSE</div>
                          {JSON.stringify(st.toolCall.response)}
                        </div>
                      </div>
                    )}

                    <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                      <span>Guardrail Evaluated: {st.guardrailCheck.ruleEvaluated}</span>
                    </div>
                  </div>
                ))}

                {/* Interactive HITL Gate */}
                {hitlDecision === 'pending' && (
                  <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-5 space-y-3 shadow-sm">
                    <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                      <UserCheck className="w-5 h-5 text-amber-600" />
                      Human-in-the-Loop (HITL) Governance Gate Triggered
                    </div>
                    <p className="text-xs text-amber-950 leading-relaxed">
                      {executedSteps[executedSteps.length - 1]?.hitlPrompt}
                    </p>
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <button
                        onClick={() => handleHitlDecision('approved')}
                        className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve & Resume Autonomous ERP Execution
                      </button>
                      <button
                        onClick={() => handleHitlDecision('rejected')}
                        className="px-4 py-2 rounded-lg bg-white hover:bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold flex items-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" /> Reject & Route to Exception Dispute
                      </button>
                    </div>
                  </div>
                )}

                {/* Final Outcome Banner */}
                {hitlDecision === 'approved' && visibleStepCount === scenario.steps.length && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-4 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-emerald-950 leading-relaxed">
                      <div className="font-bold text-emerald-900 mb-0.5">Verified Resolution Outcome</div>
                      {scenario.finalOutcomeApproved}
                    </div>
                  </div>
                )}

                {hitlDecision === 'rejected' && (
                  <div className="rounded-xl bg-rose-50 border border-rose-300 p-4 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-rose-950 leading-relaxed">
                      <div className="font-bold text-rose-900 mb-0.5">Human Override Recorded</div>
                      {scenario.finalOutcomeRejected}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
