import React, { useEffect, useState } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
  CartesianGrid,
} from 'recharts';
import { Bot, Shield, Zap, User, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { ActivityNode, AutomationArchetype, ProcessDataset } from '../types/studio';

interface AIReadinessViewProps {
  dataset: ProcessDataset;
}

const ARCHETYPE_COLORS: Record<AutomationArchetype, string> = {
  autonomous_agent: '#7c3aed',
  hitl_copilot: '#d97706',
  deterministic_rpa: '#0284c7',
  human_judgment: '#475569',
};

function recomputeArchetype(act: ActivityNode): AutomationArchetype {
  const { regulatoryRisk, ruleStructuredness, exceptionFrequency } = act.scores;
  if (regulatoryRisk >= 88 && exceptionFrequency < 60) return 'human_judgment';
  if (regulatoryRisk >= 75 || act.cognitiveComplexity >= 76) return 'hitl_copilot';
  if (exceptionFrequency >= 40 || ruleStructuredness < 80) return 'autonomous_agent';
  return 'deterministic_rpa';
}

export const AIReadinessView: React.FC<AIReadinessViewProps> = ({ dataset }) => {
  const [activities, setActivities] = useState<ActivityNode[]>(dataset.activities);
  const [editingId, setEditingId] = useState<string>(dataset.activities[0]?.id || '');

  useEffect(() => {
    setActivities(dataset.activities);
    setEditingId(dataset.activities[0]?.id || '');
  }, [dataset]);

  const activeNode = activities.find((a) => a.id === editingId) || activities[0];

  const handleScoreChange = (
    actId: string,
    key: keyof ActivityNode['scores'],
    val: number
  ) => {
    setActivities((prev) =>
      prev.map((a) => {
        if (a.id !== actId) return a;
        const nextScores = { ...a.scores, [key]: val };
        const updated: ActivityNode = {
          ...a,
          scores: nextScores,
          cognitiveComplexity: Math.round(
            (100 - nextScores.ruleStructuredness) * 0.55 + nextScores.regulatoryRisk * 0.45
          ),
          volumeValueIndex: Math.round(nextScores.roiPotential * 0.65 + nextScores.dataAvailability * 0.35),
        };
        updated.recommendedArchetype = recomputeArchetype(updated);
        return updated;
      })
    );
  };

  const scatterData = activities.map((a) => ({
    id: a.id,
    name: a.name,
    shortName: a.shortName,
    x: a.cognitiveComplexity,
    y: a.volumeValueIndex,
    z: Math.max(120, a.fteCostPerCaseUsd * 12),
    archetype: a.recommendedArchetype,
  }));

  const counts = {
    autonomous_agent: activities.filter((a) => a.recommendedArchetype === 'autonomous_agent').length,
    hitl_copilot: activities.filter((a) => a.recommendedArchetype === 'hitl_copilot').length,
    deterministic_rpa: activities.filter((a) => a.recommendedArchetype === 'deterministic_rpa').length,
    human_judgment: activities.filter((a) => a.recommendedArchetype === 'human_judgment').length,
  };

  return (
    <div className="space-y-6">
      {/* Archetype Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            key: 'autonomous_agent' as const,
            label: 'Autonomous Agentic AI',
            desc: 'RAG-grounded execution within policy caps',
            icon: Bot,
            style: 'border-violet-200 bg-violet-50/50 text-violet-800',
          },
          {
            key: 'hitl_copilot' as const,
            label: 'Human-in-the-Loop Copilot',
            desc: 'AI prepares evidence; Human approves gate',
            icon: Shield,
            style: 'border-amber-200 bg-amber-50/50 text-amber-800',
          },
          {
            key: 'deterministic_rpa' as const,
            label: 'Deterministic RPA / API',
            desc: 'High-volume, structured, zero-LLM cost',
            icon: Zap,
            style: 'border-sky-200 bg-sky-50/50 text-sky-800',
          },
          {
            key: 'human_judgment' as const,
            label: 'Human-Owned Judgment',
            desc: 'Fiduciary, licensed, or strategic authority',
            icon: User,
            style: 'border-slate-200 bg-slate-100/70 text-slate-700',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.key} className={`rounded-xl p-4 border ${card.style}`}>
              <div className="flex items-center justify-between">
                <Icon className="w-4 h-4" />
                <span className="text-xl font-extrabold">{counts[card.key]} steps</span>
              </div>
              <div className="text-xs font-bold mt-2">{card.label}</div>
              <div className="text-[11px] opacity-80 mt-0.5">{card.desc}</div>
            </div>
          );
        })}
      </div>

      {/* 2x2 Strategic Quadrant + Interactive Workshop Sliders */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                2×2 Strategic Automation & HITL Boundary Quadrant
              </h3>
              <p className="text-xs text-slate-500">
                X: Cognitive Complexity & Risk · Y: Volume & Value Potential · Bubble Size: FTE Cost/Case
              </p>
            </div>
          </div>

          <div className="h-72 sm:h-80 relative">
            <div className="absolute top-1.5 left-10 sm:left-14 text-[9px] sm:text-[10px] font-bold text-sky-600 bg-sky-50/90 px-1.5 sm:px-2 py-0.5 rounded z-10">
              ⚡ RPA / API
            </div>
            <div className="absolute top-1.5 right-2 sm:right-4 text-[9px] sm:text-[10px] font-bold text-violet-700 bg-violet-50/90 px-1.5 sm:px-2 py-0.5 rounded z-10">
              🤖 Agent / 🛡️ HITL
            </div>
            <div className="absolute bottom-9 right-2 sm:right-4 text-[9px] sm:text-[10px] font-bold text-slate-600 bg-slate-100/90 px-1.5 sm:px-2 py-0.5 rounded z-10">
              👤 Human Judgment
            </div>

            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 24, right: 24, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  dataKey="x"
                  domain={[0, 100]}
                  name="Cognitive Complexity"
                  tick={{ fontSize: 11 }}
                  label={{ value: 'Cognitive Complexity & Regulatory Risk →', position: 'bottom', offset: 0, fontSize: 11, fill: '#64748b' }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  domain={[0, 100]}
                  name="Volume & Value Index"
                  tick={{ fontSize: 11 }}
                />
                <ZAxis type="number" dataKey="z" range={[120, 600]} />
                <ReferenceLine x={50} stroke="#94a3b8" strokeDasharray="4 4" />
                <ReferenceLine y={50} stroke="#94a3b8" strokeDasharray="4 4" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ payload }) => {
                    const p = payload?.[0]?.payload;
                    if (!p) return null;
                    return (
                      <div className="bg-white p-3 rounded-lg shadow-lg border border-slate-200 text-xs">
                        <div className="font-bold text-slate-900">{p.name}</div>
                        <div className="text-slate-600 mt-1">Complexity/Risk: {p.x}/100</div>
                        <div className="text-slate-600">Volume/Value: {p.y}/100</div>
                        <div className="font-semibold text-violet-700 mt-1 uppercase text-[10px]">
                          {p.archetype.replace('_', ' ')}
                        </div>
                      </div>
                    );
                  }}
                />
                <Scatter
                  data={scatterData}
                  onClick={(node) => {
                    const p = (node as { payload?: { id?: string } })?.payload;
                    if (p?.id) setEditingId(p.id);
                  }}
                  className="cursor-pointer"
                >
                  {scatterData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={ARCHETYPE_COLORS[entry.archetype]}
                      stroke={entry.id === editingId ? '#0f172a' : '#ffffff'}
                      strokeWidth={entry.id === editingId ? 3 : 1.5}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Workshop Calibration Panel */}
        <div className="xl:col-span-5 bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
          {activeNode && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-violet-600" />
                  <h3 className="text-sm font-bold text-slate-900">Client Workshop Calibration</h3>
                </div>
                <button
                  onClick={() => setActivities(dataset.activities)}
                  className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Select Process Step to Calibrate
                </label>
                <select
                  value={activeNode.id}
                  onChange={(e) => setEditingId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-900 bg-white"
                >
                  {activities.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.system})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3 pt-1">
                {(
                  [
                    { key: 'dataAvailability', label: 'Data & API Availability' },
                    { key: 'ruleStructuredness', label: 'Rule Structuredness (Higher = RPA)' },
                    { key: 'exceptionFrequency', label: 'Exception & Unstructured Variability' },
                    { key: 'regulatoryRisk', label: 'Regulatory / Financial Risk (Higher = HITL)' },
                    { key: 'roiPotential', label: 'Business Value / ROI Potential' },
                  ] as { key: keyof ActivityNode['scores']; label: string }[]
                ).map((s) => (
                  <div key={s.key}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600 font-medium">{s.label}</span>
                      <span className="font-mono font-bold text-slate-900">{activeNode.scores[s.key]}/100</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={activeNode.scores[s.key]}
                      onChange={(e) => handleScoreChange(activeNode.id, s.key, Number(e.target.value))}
                      className="w-full accent-violet-600 cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-slate-500">Live Recommendation</span>
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                    style={{ backgroundColor: ARCHETYPE_COLORS[activeNode.recommendedArchetype] }}
                  >
                    {activeNode.recommendedArchetype.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{activeNode.hitlRule}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Full HITL Governance & Scoring Matrix Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">
            End-to-End AI-Readiness & Human-in-the-Loop (HITL) Governance Matrix
          </h3>
          <p className="text-xs text-slate-500">
            Unambiguous automation boundaries separating autonomous AI execution from human accountability
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                <th className="py-3 px-4">Process Activity</th>
                <th className="py-3 px-3 text-center">Data</th>
                <th className="py-3 px-3 text-center">Rules</th>
                <th className="py-3 px-3 text-center">Risk</th>
                <th className="py-3 px-3 text-center">ROI</th>
                <th className="py-3 px-4">Target Archetype</th>
                <th className="py-3 px-4">HITL & Guardrail Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activities.map((a) => (
                <tr
                  key={a.id}
                  onClick={() => setEditingId(a.id)}
                  className={`cursor-pointer transition-colors ${
                    a.id === editingId ? 'bg-violet-50/50' : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{a.name}</div>
                    <div className="text-[11px] text-slate-500">{a.system}</div>
                  </td>
                  <td className="py-3 px-3 text-center font-mono">{a.scores.dataAvailability}</td>
                  <td className="py-3 px-3 text-center font-mono">{a.scores.ruleStructuredness}</td>
                  <td className="py-3 px-3 text-center font-mono font-semibold text-amber-700">
                    {a.scores.regulatoryRisk}
                  </td>
                  <td className="py-3 px-3 text-center font-mono font-semibold text-emerald-700">
                    {a.scores.roiPotential}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white uppercase"
                      style={{ backgroundColor: ARCHETYPE_COLORS[a.recommendedArchetype] }}
                    >
                      {a.recommendedArchetype.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 max-w-sm">{a.hitlRule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
