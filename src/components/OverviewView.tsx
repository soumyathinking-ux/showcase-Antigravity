import React from 'react';
import {
  Clock,
  TrendingUp,
  DollarSign,
  ShieldCheck,
  Zap,
  ArrowRight,
  Layers,
  Users,
  Cpu,
  AlertTriangle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from 'recharts';
import { NavTabId, ProcessDataset } from '../types/studio';
import { formatCurrency } from '../data/models';

interface OverviewViewProps {
  dataset: ProcessDataset;
  onNavigate: (tab: NavTabId) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ dataset, onNavigate }) => {
  const b = dataset.baseline;
  const baselineAnnualCost = b.annualCaseVolume * b.baselineCostPerCaseUsd;
  const targetAnnualCost = b.annualCaseVolume * b.targetCostPerCaseUsd;
  const netAnnualSavings = baselineAnnualCost - targetAnnualCost - b.annualPlatformCostUsd;
  const paybackMonths = Math.max(
    1,
    Math.round((b.implementationCostUsd / Math.max(1, netAnnualSavings)) * 12)
  );
  const roi3Yr = Math.round(
    ((netAnnualSavings * 3 - b.implementationCostUsd) / Math.max(1, b.implementationCostUsd)) * 100
  );
  const cycleReductionPct = Math.round(
    ((b.baselineCycleTimeHrs - b.targetCycleTimeHrs) / b.baselineCycleTimeHrs) * 100
  );

  const avgReadiness = Math.round(
    dataset.activities.reduce(
      (sum, a) =>
        sum +
        (a.scores.dataAvailability + a.scores.ruleStructuredness + a.scores.roiPotential) / 3,
      0
    ) / Math.max(1, dataset.activities.length)
  );

  const variantChartData = dataset.variants.map((v, idx) => ({
    name: `V${idx + 1}`,
    fullName: v.name,
    sharePct: v.sharePct,
    cycleHrs: v.avgCycleTimeHrs,
    isHappy: v.isHappyPath,
  }));

  const stepBottleneckData = dataset.activities.map((a) => ({
    name: a.shortName,
    activeHrs: Number((a.avgDurationHrs - a.waitTimeHrs).toFixed(1)),
    waitHrs: a.waitTimeHrs,
    reworkPct: a.reworkRatePct,
  }));

  return (
    <div className="space-y-6">
      {/* Executive Hero Banner */}
      <div className="bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#312E81] rounded-2xl p-5 sm:p-7 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-500/30 border border-violet-400/40 text-violet-100">
                Reinvention Deployed Engineering (RDE) Business Study
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/10 text-slate-200">
                {dataset.clientArchetype}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">{dataset.name}</h2>
            <p className="text-sm text-slate-200/90 leading-relaxed max-w-3xl">
              {dataset.executiveSummary}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {dataset.erpStack.map((sys) => (
                <span
                  key={sys}
                  className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-slate-900/60 border border-slate-700 text-slate-200"
                >
                  {sys}
                </span>
              ))}
              {dataset.regulatoryFrameworks.map((reg) => (
                <span
                  key={reg}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-500/15 border border-emerald-400/30 text-emerald-200"
                >
                  {reg}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white/10 backdrop-blur-md rounded-xl p-5 border border-white/15 space-y-3">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-violet-200">
              Projected 3-Year Value Story
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">
                {formatCurrency(netAnnualSavings, true)}
              </span>
              <span className="text-xs text-emerald-300 font-semibold">/ yr net run-rate</span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15 text-xs">
              <div>
                <div className="text-slate-300 text-[11px]">3-Yr Net ROI</div>
                <div className="font-bold text-base text-white">{roi3Yr}%</div>
              </div>
              <div>
                <div className="text-slate-300 text-[11px]">Payback Period</div>
                <div className="font-bold text-base text-emerald-300">{paybackMonths} months</div>
              </div>
            </div>
            <button
              onClick={() => onNavigate('agentic')}
              className="w-full mt-2 py-2 px-3 rounded-lg bg-violet-500 hover:bg-violet-400 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              Launch Live Agentic Pod Demo <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>End-to-End Cycle Time</span>
            <Clock className="w-4 h-4 text-violet-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{b.targetCycleTimeHrs}h</span>
            <span className="text-xs text-slate-400 line-through">{b.baselineCycleTimeHrs}h</span>
          </div>
          <div className="mt-1 text-[11px] font-semibold text-emerald-600">
            -{cycleReductionPct}% faster (SLA: {dataset.slaTargetHrs}h)
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Straight-Through (STP)</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{b.targetStpPct}%</span>
            <span className="text-xs text-slate-400">from {b.baselineStpPct}%</span>
          </div>
          <div className="mt-1 text-[11px] font-semibold text-emerald-600">
            +{b.targetStpPct - b.baselineStpPct} pts touchless lift
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Unit Cost per Case</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">${b.targetCostPerCaseUsd}</span>
            <span className="text-xs text-slate-400 line-through">${b.baselineCostPerCaseUsd}</span>
          </div>
          <div className="mt-1 text-[11px] font-semibold text-emerald-600">
            -{Math.round(((b.baselineCostPerCaseUsd - b.targetCostPerCaseUsd) / b.baselineCostPerCaseUsd) * 100)}% cost-to-serve
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>AI Readiness Index</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{avgReadiness}/100</span>
          </div>
          <div className="mt-1 text-[11px] font-semibold text-indigo-600">
            {dataset.agents.length} specialized agents designed
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Audit & Guardrail Cov.</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{b.targetComplianceAuditPct}%</span>
            <span className="text-xs text-slate-400">vs {b.baselineComplianceAuditPct}%</span>
          </div>
          <div className="mt-1 text-[11px] font-semibold text-slate-600">
            100% RAG-cited HITL logs
          </div>
        </div>
      </div>

      {/* Problem vs Target Operating Model */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-rose-700 font-bold text-xs uppercase tracking-wider mb-2">
            <AlertTriangle className="w-4 h-4" /> Current-State Diagnostic (As-Is Friction)
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{dataset.problemStatement}</p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-violet-700 font-bold text-xs uppercase tracking-wider mb-2">
            <Cpu className="w-4 h-4" /> Agent-First Target Operating Model (To-Be RDE)
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{dataset.targetOperatingModel}</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Variant Conformance Distribution */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Process Variant Share vs. Cycle Time</h3>
              <p className="text-xs text-slate-500">Happy path vs. top exception & rework variants</p>
            </div>
            <button
              onClick={() => onNavigate('mining')}
              className="text-xs font-semibold text-violet-600 hover:text-violet-800"
            >
              Inspect DFG →
            </button>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={variantChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
                <Tooltip
                  formatter={(value: unknown, _name, props) => [
                    `${value}% of cases (${props?.payload?.cycleHrs}h avg cycle)`,
                    props?.payload?.fullName,
                  ]}
                  contentStyle={{ borderRadius: 10, fontSize: 12, borderColor: '#e2e8f0' }}
                />
                <Bar dataKey="sharePct" radius={[6, 6, 0, 0]} maxBarSize={48}>
                  {variantChartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.isHappy ? '#10b981' : idx === 1 ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Queue Wait vs Active Time by Activity */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Wait Time vs. Active Processing by Step</h3>
              <p className="text-xs text-slate-500">Queue handoff latency accounts for &gt;75% of elapsed hours</p>
            </div>
            <button
              onClick={() => onNavigate('readiness')}
              className="text-xs font-semibold text-violet-600 hover:text-violet-800"
            >
              AI Matrix →
            </button>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stepBottleneckData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} unit="h" />
                <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12, borderColor: '#e2e8f0' }} />
                <Bar dataKey="activeHrs" stackId="a" name="Active Touch (hrs)" fill="#7c3aed" />
                <Bar dataKey="waitHrs" stackId="a" name="Queue Wait (hrs)" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 360° Operating Model Impact Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          {
            icon: Users,
            title: 'People & Operating Model',
            desc: 'Shifts analysts from repetitive email/PDF reconciliation to high-value HITL exception governance and vendor/client partnerships.',
            color: 'text-violet-600 bg-violet-50',
          },
          {
            icon: Layers,
            title: 'Process & BPMN Architecture',
            desc: 'Eliminates unstructured rework loops with unambiguous state machines, explicit SLA timers, and deterministic exception handoffs.',
            color: 'text-blue-600 bg-blue-50',
          },
          {
            icon: Cpu,
            title: 'Tiered Multi-Agent AI',
            desc: 'Combines fast-tier models for extraction/triage with reasoning models only for complex RAG contract grounding — cutting token spend >60%.',
            color: 'text-amber-600 bg-amber-50',
          },
          {
            icon: ShieldCheck,
            title: 'Compliance & Guardrails',
            desc: 'Enforces LoA thresholds, Segregation of Duties, and mandatory citation grounding with 100% immutable audit logs.',
            color: 'text-emerald-600 bg-emerald-50',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${card.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-slate-900 mb-1">{card.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
