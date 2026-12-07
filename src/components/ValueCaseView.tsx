import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import { DollarSign, Cpu, TrendingUp, Clock, RotateCcw, Sparkles } from 'lucide-react';
import { ProcessDataset } from '../types/studio';
import { computeTokenCostUsd, formatCurrency, MODEL_PROFILES } from '../data/models';

interface ValueCaseViewProps {
  dataset: ProcessDataset;
}

export const ValueCaseView: React.FC<ValueCaseViewProps> = ({ dataset }) => {
  const [annualVolume, setAnnualVolume] = useState(dataset.baseline.annualCaseVolume);
  const [targetStpPct, setTargetStpPct] = useState(dataset.baseline.targetStpPct);
  const [implCost, setImplCost] = useState(dataset.baseline.implementationCostUsd);
  const [fastModelId, setFastModelId] = useState('gemini-2.5-flash');
  const [reasoningModelId, setReasoningModelId] = useState('gemini-2.5-pro');
  const [useTieredRouting, setUseTieredRouting] = useState(true);

  useEffect(() => {
    setAnnualVolume(dataset.baseline.annualCaseVolume);
    setTargetStpPct(dataset.baseline.targetStpPct);
    setImplCost(dataset.baseline.implementationCostUsd);
  }, [dataset]);

  const finops = useMemo(() => {
    const fastModel = MODEL_PROFILES.find((m) => m.id === fastModelId) || MODEL_PROFILES[0];
    const reasonModel = MODEL_PROFILES.find((m) => m.id === reasoningModelId) || MODEL_PROFILES[1];

    // Average tokens per case across pod
    const fastIn = 3200;
    const fastOut = 580;
    const reasonIn = 4800;
    const reasonOut = 720;

    // Share of cases needing complex reasoning (non-clean / exception cases)
    const exceptionShare = Math.max(0.15, (100 - dataset.baseline.baselineStpPct) / 100);

    const allFrontierPerCase = computeTokenCostUsd(fastIn + reasonIn, fastOut + reasonOut, reasonModel);
    const tieredPerCase =
      computeTokenCostUsd(fastIn, fastOut, fastModel) +
      exceptionShare * computeTokenCostUsd(reasonIn, reasonOut, reasonModel);

    const activeTokenCostPerCase = useTieredRouting ? tieredPerCase : allFrontierPerCase;
    const annualTokenSpend = annualVolume * activeTokenCostPerCase;
    const allFrontierAnnualSpend = annualVolume * allFrontierPerCase;
    const tokenSavingsPct = Math.round(
      ((allFrontierAnnualSpend - annualVolume * tieredPerCase) / Math.max(0.0001, allFrontierAnnualSpend)) * 100
    );

    const b = dataset.baseline;
    const stpLiftRatio =
      (targetStpPct - b.baselineStpPct) / Math.max(1, b.targetStpPct - b.baselineStpPct);
    const effectiveTargetUnitCost = Math.max(
      b.targetCostPerCaseUsd * 0.7,
      b.baselineCostPerCaseUsd - (b.baselineCostPerCaseUsd - b.targetCostPerCaseUsd) * stpLiftRatio
    );

    const baselineAnnualOps = annualVolume * b.baselineCostPerCaseUsd;
    const targetAnnualOps = annualVolume * effectiveTargetUnitCost;
    const grossAnnualSavings = Math.max(0, baselineAnnualOps - targetAnnualOps);
    const totalAnnualRunCost = b.annualPlatformCostUsd + annualTokenSpend;
    const netAnnualBenefit = grossAnnualSavings - totalAnnualRunCost;

    // 3-Year Cash Flow (Year 1 = 65% ramp, Year 2 & 3 = 100%)
    const yr1Net = netAnnualBenefit * 0.65 - implCost;
    const yr2Net = netAnnualBenefit;
    const yr3Net = netAnnualBenefit;
    const total3YrNet = yr1Net + yr2Net + yr3Net;
    const roi3YrPct = Math.round((total3YrNet / Math.max(1, implCost)) * 100);
    const paybackMonths =
      netAnnualBenefit > 0 ? Math.max(2, Math.round((implCost / netAnnualBenefit) * 12)) : 36;

    const fteHoursFreed = Math.round(grossAnnualSavings / b.fteHourlyCostUsd);

    const cashFlowData = [
      { year: 'Year 0 (Build)', benefit: 0, cost: -implCost, cumulative: -implCost },
      {
        year: 'Year 1 (Ramp)',
        benefit: Math.round(grossAnnualSavings * 0.65),
        cost: -Math.round(totalAnnualRunCost),
        cumulative: Math.round(yr1Net),
      },
      {
        year: 'Year 2 (Scale)',
        benefit: Math.round(grossAnnualSavings),
        cost: -Math.round(totalAnnualRunCost),
        cumulative: Math.round(yr1Net + yr2Net),
      },
      {
        year: 'Year 3 (Steady)',
        benefit: Math.round(grossAnnualSavings),
        cost: -Math.round(totalAnnualRunCost),
        cumulative: Math.round(total3YrNet),
      },
    ];

    return {
      fastModel,
      reasonModel,
      allFrontierPerCase,
      tieredPerCase,
      activeTokenCostPerCase,
      annualTokenSpend,
      allFrontierAnnualSpend,
      tokenSavingsPct,
      grossAnnualSavings,
      netAnnualBenefit,
      total3YrNet,
      roi3YrPct,
      paybackMonths,
      fteHoursFreed,
      cashFlowData,
    };
  }, [annualVolume, targetStpPct, implCost, fastModelId, reasoningModelId, useTieredRouting, dataset]);

  return (
    <div className="space-y-6">
      {/* Top CFO Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>3-Year Net Value (NPV Proxy)</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {formatCurrency(finops.total3YrNet, true)}
          </div>
          <div className="text-[11px] font-semibold text-emerald-600 mt-1">
            {formatCurrency(finops.netAnnualBenefit, true)} / yr steady-state net
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>3-Year ROI & Payback</span>
            <TrendingUp className="w-4 h-4 text-violet-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">{finops.roi3YrPct}%</div>
          <div className="text-[11px] font-semibold text-violet-700 mt-1">
            Payback in {finops.paybackMonths} months
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Annual LLM Token Spend</span>
            <Cpu className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {formatCurrency(finops.annualTokenSpend)}
          </div>
          <div className="text-[11px] font-semibold text-indigo-700 mt-1">
            ${finops.activeTokenCostPerCase.toFixed(4)} / case ({useTieredRouting ? `-${finops.tokenSavingsPct}% vs all-frontier` : 'All-Frontier'})
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>FTE Capacity Unlocked</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {finops.fteHoursFreed.toLocaleString()} hrs/yr
          </div>
          <div className="text-[11px] font-semibold text-slate-600 mt-1">
            ≈ {Math.max(1, Math.round(finops.fteHoursFreed / 1920))} FTEs redeployed to strategic work
          </div>
        </div>
      </div>

      {/* Main Grid: Controls + 3-Year Cash Flow Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Interactive CFO & FinOps Controls */}
        <div className="xl:col-span-5 bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Business Case & Token FinOps Modeler</h3>
            <button
              onClick={() => {
                setAnnualVolume(dataset.baseline.annualCaseVolume);
                setTargetStpPct(dataset.baseline.targetStpPct);
                setImplCost(dataset.baseline.implementationCostUsd);
                setUseTieredRouting(true);
              }}
              className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="font-medium text-slate-600">Annual Transaction Volume</span>
                <span className="font-mono font-bold text-slate-900">{annualVolume.toLocaleString()} cases/yr</span>
              </div>
              <input
                type="range"
                min={10000}
                max={400000}
                step={5000}
                value={annualVolume}
                onChange={(e) => setAnnualVolume(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-medium text-slate-600">Target Straight-Through Processing (STP)</span>
                <span className="font-mono font-bold text-emerald-700">{targetStpPct}%</span>
              </div>
              <input
                type="range"
                min={Math.min(95, dataset.baseline.baselineStpPct + 5)}
                max={95}
                value={targetStpPct}
                onChange={(e) => setTargetStpPct(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-medium text-slate-600">RDE Pod Implementation & Change Investment</span>
                <span className="font-mono font-bold text-slate-900">{formatCurrency(implCost)}</span>
              </div>
              <input
                type="range"
                min={150000}
                max={1500000}
                step={25000}
                value={implCost}
                onChange={(e) => setImplCost(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>
          </div>

          {/* Token Routing Optimizer */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-violet-600" /> LLM Model Routing Strategy
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={useTieredRouting}
                  onChange={(e) => setUseTieredRouting(e.target.checked)}
                  className="accent-violet-600 rounded"
                />
                Tiered Hybrid Routing
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="text-[10px] font-semibold text-slate-500 block mb-1">
                  Fast Tier (Triage / Extract)
                </label>
                <select
                  value={fastModelId}
                  onChange={(e) => setFastModelId(e.target.value)}
                  disabled={!useTieredRouting}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs disabled:opacity-50"
                >
                  {MODEL_PROFILES.filter((m) => m.tier === 'fast').map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (${m.inputPer1MUsd}/1M)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-500 block mb-1">
                  Reasoning Tier (RAG / Policy)
                </label>
                <select
                  value={reasoningModelId}
                  onChange={(e) => setReasoningModelId(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                >
                  {MODEL_PROFILES.filter((m) => m.tier === 'reasoning').map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (${m.inputPer1MUsd}/1M)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-[11px] text-slate-600 pt-1 flex justify-between border-t border-slate-200">
              <span>All-Frontier Cost: {formatCurrency(finops.allFrontierAnnualSpend)}/yr</span>
              <span className="font-bold text-emerald-700">
                Tiered Savings: {finops.tokenSavingsPct}%
              </span>
            </div>
          </div>
        </div>

        {/* 3-Year Cash Flow Chart */}
        <div className="xl:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">
              3-Year Value Realization & Cumulative Net Cash Flow
            </h3>
            <p className="text-xs text-slate-500">
              Includes Year 0 RDE build cost, 65% Year 1 adoption ramp, cloud/platform run cost, and live LLM token spend
            </p>
          </div>
          <div className="h-72 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={finops.cashFlowData} margin={{ top: 10, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickFormatter={(v) => formatCurrency(Number(v), true)}
                />
                <Tooltip
                  formatter={(v: unknown) => formatCurrency(Number(v))}
                  contentStyle={{ borderRadius: 10, fontSize: 12, borderColor: '#e2e8f0' }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="benefit" name="Gross Annual Savings" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cost" name="Investment & Run Cost" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cumulative" name="Cumulative Net Value" fill="#7c3aed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* KPI Baseline vs Target Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Value Realization KPI Scorecard</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                <th className="py-3 px-4">Value KPI</th>
                <th className="py-3 px-4">Baseline (Mined)</th>
                <th className="py-3 px-4">Target State (RDE)</th>
                <th className="py-3 px-4">Measurement Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                {
                  kpi: 'End-to-End Cycle Time',
                  base: `${dataset.baseline.baselineCycleTimeHrs} hrs`,
                  target: `${dataset.baseline.targetCycleTimeHrs} hrs`,
                  src: `${dataset.erpStack[0]} Event Timestamps`,
                },
                {
                  kpi: 'Straight-Through Processing (STP %)',
                  base: `${dataset.baseline.baselineStpPct}%`,
                  target: `${targetStpPct}%`,
                  src: 'Agentic Orchestrator Telemetry',
                },
                {
                  kpi: 'Rework & Exception Loop Rate',
                  base: `${dataset.baseline.baselineReworkPct}%`,
                  target: `${dataset.baseline.targetReworkPct}%`,
                  src: 'Process Mining Conformance Check',
                },
                {
                  kpi: 'Compliance & Audit Traceability',
                  base: `${dataset.baseline.baselineComplianceAuditPct}% (manual sample)`,
                  target: `${dataset.baseline.targetComplianceAuditPct}% (RAG-cited log)`,
                  src: 'HITL Workbench + GRC Audit Store',
                },
              ].map((row) => (
                <tr key={row.kpi} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-bold text-slate-900">{row.kpi}</td>
                  <td className="py-3 px-4 font-mono text-slate-600">{row.base}</td>
                  <td className="py-3 px-4 font-mono font-bold text-emerald-700">{row.target}</td>
                  <td className="py-3 px-4 text-slate-500">{row.src}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
