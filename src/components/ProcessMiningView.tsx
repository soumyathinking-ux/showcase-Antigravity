import React, { useMemo, useRef, useState } from 'react';
import {
  Upload,
  Download,
  AlertCircle,
  Clock,
  Repeat,
  Bot,
  Shield,
  Zap,
  User,
  CheckCircle2,
  XCircle,
  Sparkles,
} from 'lucide-react';
import { ActivityNode, AutomationArchetype, ProcessDataset } from '../types/studio';
import { parseEventLogCsv, SAMPLE_CSV_TEMPLATE } from '../engine/processMiner';

interface ProcessMiningViewProps {
  dataset: ProcessDataset;
  onUploadCustomDataset: (ds: ProcessDataset) => void;
}

type OverlayMode = 'performance' | 'conformance' | 'ai_blueprint';

const ARCHETYPE_BADGE: Record<
  AutomationArchetype,
  { label: string; bg: string; text: string; icon: React.ComponentType<{ className?: string }> }
> = {
  autonomous_agent: { label: 'Autonomous Agent', bg: 'bg-violet-100 border-violet-300', text: 'text-violet-800', icon: Bot },
  hitl_copilot: { label: 'HITL Copilot', bg: 'bg-amber-100 border-amber-300', text: 'text-amber-800', icon: Shield },
  deterministic_rpa: { label: 'Deterministic RPA', bg: 'bg-sky-100 border-sky-300', text: 'text-sky-800', icon: Zap },
  human_judgment: { label: 'Human Judgment', bg: 'bg-slate-100 border-slate-300', text: 'text-slate-700', icon: User },
};

export const ProcessMiningView: React.FC<ProcessMiningViewProps> = ({
  dataset,
  onUploadCustomDataset,
}) => {
  const [overlay, setOverlay] = useState<OverlayMode>('performance');
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    dataset.activities.find((a) => a.bottleneckSeverity === 'critical')?.id ||
      dataset.activities[0]?.id ||
      ''
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedNode: ActivityNode | undefined = useMemo(
    () => dataset.activities.find((a) => a.id === selectedNodeId) || dataset.activities[0],
    [dataset.activities, selectedNodeId]
  );

  // Compute clean coordinates for the DFG SVG canvas
  const layout = useMemo(() => {
    const colGap = 215;
    const startX = 28;
    const laneY = [52, 200, 340]; // 0 = Happy Path, 1 = Exception, 2 = Compliance/HITL
    const nodeW = 166;
    const nodeH = 88;

    const coords = new Map<string, { x: number; y: number }>();
    // Spread orderIndex horizontally
    dataset.activities.forEach((act, idx) => {
      const x = startX + idx * colGap;
      const y = laneY[Math.min(2, act.laneIndex)] ?? 52;
      coords.set(act.id, { x, y });
    });

    const totalW = Math.max(920, startX * 2 + dataset.activities.length * colGap);
    const totalH = 460;
    return { coords, nodeW, nodeH, totalW, totalH };
  }, [dataset.activities]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const mined = parseEventLogCsv(text, file.name);
        onUploadCustomDataset(mined);
        setSelectedNodeId(mined.activities[0]?.id || '');
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Failed to parse CSV event log.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleLoadSampleCsv = () => {
    setUploadError(null);
    const mined = parseEventLogCsv(SAMPLE_CSV_TEMPLATE, 'Sample_Enterprise_Log.csv');
    onUploadCustomDataset(mined);
    setSelectedNodeId(mined.activities[0]?.id || '');
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reinvention_studio_event_log_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Controls + CSV Uploader */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Interactive Directly-Follows Graph (DFG) & Conformance Studio
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any activity node to inspect bottleneck root causes, ERP systems, and AI transformation targets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Upload className="w-3.5 h-3.5" /> Upload Event Log (.csv)
          </button>
          <button
            onClick={handleLoadSampleCsv}
            className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-violet-600" /> Mine Sample CSV
          </button>
          <button
            onClick={handleDownloadTemplate}
            className="px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> CSV Template
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Overlay Mode Switcher + Graph Canvas + Node Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
          {/* Toolbar */}
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-lg">
              {(
                [
                  { id: 'performance', label: 'Performance Heat' },
                  { id: 'conformance', label: 'Conformance & Rework' },
                  { id: 'ai_blueprint', label: 'AI Target Overlay' },
                ] as { id: OverlayMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setOverlay(m.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    overlay === m.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Happy Path
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Exception
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Rework Loop
              </span>
            </div>
          </div>

          {/* Interactive Swimlane DFG SVG */}
          <div className="lg:hidden px-4 py-1.5 bg-violet-50 border-b border-violet-100 text-[11px] font-medium text-violet-700 text-center">
            ← Swipe horizontally to explore the full process map & tap any node →
          </div>
          <div className="overflow-x-auto p-3 sm:p-4 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]">
            <svg
              width={layout.totalW}
              height={layout.totalH}
              className="select-none"
            >
              <defs>
                <marker id="arrow-normal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
                </marker>
                <marker id="arrow-rework" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#e11d48" />
                </marker>
                <marker id="arrow-exception" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706" />
                </marker>
              </defs>

              {/* Swimlane Bands */}
              {[
                { y: 20, h: 140, label: 'LANE 1 · HAPPY PATH / CORE VALUE STREAM' },
                { y: 168, h: 140, label: 'LANE 2 · EXCEPTION & REWORK HANDLING' },
                { y: 316, h: 126, label: 'LANE 3 · COMPLIANCE, SOX & HITL GOVERNANCE' },
              ].map((band) => (
                <g key={band.label}>
                  <rect
                    x={8}
                    y={band.y}
                    width={layout.totalW - 16}
                    height={band.h}
                    rx={12}
                    fill="rgba(255,255,255,0.68)"
                    stroke="#e2e8f0"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={20}
                    y={band.y + 18}
                    fontSize={10}
                    fontWeight={700}
                    fill="#94a3b8"
                    letterSpacing="0.06em"
                  >
                    {band.label}
                  </text>
                </g>
              ))}

              {/* Edges */}
              {dataset.edges.map((edge, idx) => {
                const fromC = layout.coords.get(edge.from);
                const toC = layout.coords.get(edge.to);
                if (!fromC || !toC) return null;

                const isBackward = toC.x <= fromC.x;
                const x1 = fromC.x + (isBackward ? layout.nodeW / 2 : layout.nodeW);
                const y1 = fromC.y + (isBackward ? layout.nodeH : layout.nodeH / 2);
                const x2 = toC.x + (isBackward ? layout.nodeW / 2 : 0);
                const y2 = toC.y + (isBackward ? layout.nodeH : layout.nodeH / 2);

                const pathD = isBackward
                  ? `M ${x1} ${y1} C ${x1} ${y1 + 58}, ${x2} ${y2 + 58}, ${x2} ${y2 + 4}`
                  : `M ${x1} ${y1} C ${x1 + 42} ${y1}, ${x2 - 42} ${y2}, ${x2 - 4} ${y2}`;

                const strokeColor = edge.isRework
                  ? '#e11d48'
                  : edge.isException
                  ? '#d97706'
                  : '#64748b';
                const marker = edge.isRework
                  ? 'url(#arrow-rework)'
                  : edge.isException
                  ? 'url(#arrow-exception)'
                  : 'url(#arrow-normal)';

                const midX = (x1 + x2) / 2;
                const midY = isBackward ? Math.max(y1, y2) + 46 : (y1 + y2) / 2 - 10;

                return (
                  <g key={`${edge.from}-${edge.to}-${idx}`}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={Math.max(1.8, Math.min(4.5, edge.pctOfTotal / 22))}
                      strokeDasharray={edge.isRework ? '6 4' : undefined}
                      markerEnd={marker}
                      opacity={0.85}
                    />
                    <rect
                      x={midX - 34}
                      y={midY - 10}
                      width={68}
                      height={18}
                      rx={9}
                      fill={edge.isRework ? '#fff1f2' : edge.isException ? '#fffbeb' : '#f8fafc'}
                      stroke={strokeColor}
                      strokeWidth={0.8}
                    />
                    <text
                      x={midX}
                      y={midY + 2}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontWeight={700}
                      fill={strokeColor}
                    >
                      {edge.pctOfTotal}% · {edge.avgTransitionHrs}h
                    </text>
                  </g>
                );
              })}

              {/* Activity Nodes */}
              {dataset.activities.map((act) => {
                const c = layout.coords.get(act.id);
                if (!c) return null;
                const isSelected = act.id === selectedNode?.id;

                let border = '#cbd5e1';
                let topBar = '#64748b';
                if (overlay === 'performance') {
                  if (act.bottleneckSeverity === 'critical') {
                    border = '#f43f5e';
                    topBar = '#e11d48';
                  } else if (act.bottleneckSeverity === 'high') {
                    border = '#f59e0b';
                    topBar = '#d97706';
                  } else if (act.bottleneckSeverity === 'medium') {
                    border = '#3b82f6';
                    topBar = '#2563eb';
                  } else {
                    border = '#10b981';
                    topBar = '#059669';
                  }
                } else if (overlay === 'conformance') {
                  border = act.reworkRatePct >= 25 ? '#e11d48' : act.reworkRatePct >= 12 ? '#f59e0b' : '#10b981';
                  topBar = border;
                } else {
                  border =
                    act.recommendedArchetype === 'autonomous_agent'
                      ? '#7c3aed'
                      : act.recommendedArchetype === 'hitl_copilot'
                      ? '#d97706'
                      : act.recommendedArchetype === 'deterministic_rpa'
                      ? '#0284c7'
                      : '#475569';
                  topBar = border;
                }

                const badgeText =
                  overlay === 'performance'
                    ? `${act.avgDurationHrs}h avg · $${act.fteCostPerCaseUsd}`
                    : overlay === 'conformance'
                    ? `Rework: ${act.reworkRatePct}% · SLA ${act.slaBreachPct}%`
                    : ARCHETYPE_BADGE[act.recommendedArchetype].label;

                return (
                  <g
                    key={act.id}
                    transform={`translate(${c.x}, ${c.y})`}
                    onClick={() => setSelectedNodeId(act.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <rect
                        x={-4}
                        y={-4}
                        width={layout.nodeW + 8}
                        height={layout.nodeH + 8}
                        rx={14}
                        fill="none"
                        stroke="#7c3aed"
                        strokeWidth={2.5}
                      />
                    )}
                    <rect
                      width={layout.nodeW}
                      height={layout.nodeH}
                      rx={10}
                      fill="#ffffff"
                      stroke={border}
                      strokeWidth={1.6}
                    />
                    <rect width={layout.nodeW} height={7} rx={3} fill={topBar} />
                    <text x={11} y={26} fontSize={11.5} fontWeight={700} fill="#0f172a">
                      {act.shortName}
                    </text>
                    <text x={11} y={42} fontSize={9.5} fill="#64748b">
                      {act.system} · {act.casesCount.toLocaleString()} cases
                    </text>
                    <rect
                      x={10}
                      y={53}
                      width={layout.nodeW - 20}
                      height={24}
                      rx={6}
                      fill="#f8fafc"
                      stroke="#e2e8f0"
                    />
                    <text x={18} y={68} fontSize={10} fontWeight={700} fill={topBar}>
                      {badgeText}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Node Diagnostic Inspector */}
        <div className="xl:col-span-4 bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
          {selectedNode ? (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Activity Diagnostic Inspector
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      selectedNode.bottleneckSeverity === 'critical'
                        ? 'bg-rose-100 text-rose-700'
                        : selectedNode.bottleneckSeverity === 'high'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {selectedNode.bottleneckSeverity} Bottleneck
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1">{selectedNode.name}</h3>
                <p className="text-xs text-slate-500">
                  Owner: <strong>{selectedNode.swimlane}</strong> · System:{' '}
                  <span className="font-mono text-slate-700">{selectedNode.system}</span>
                </p>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                  <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Avg / P90 Time
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {selectedNode.avgDurationHrs}h{' '}
                    <span className="text-xs font-normal text-slate-500">/ {selectedNode.p90DurationHrs}h</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                  <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Repeat className="w-3 h-3" /> Rework / SLA Breach
                  </div>
                  <div className="text-sm font-bold text-rose-700 mt-0.5">
                    {selectedNode.reworkRatePct}%{' '}
                    <span className="text-xs font-normal text-slate-500">/ {selectedNode.slaBreachPct}%</span>
                  </div>
                </div>
              </div>

              {/* Root Causes */}
              <div>
                <div className="text-xs font-bold text-slate-800 mb-1.5">Mined Root Causes</div>
                <ul className="space-y-1.5">
                  {selectedNode.rootCauses.map((rc, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                      <span>{rc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommended Target Archetype */}
              <div className="p-3.5 rounded-xl bg-violet-50/70 border border-violet-200 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-violet-700">
                  AI-Ready Target Design
                </div>
                <div className="flex items-center gap-2">
                  {(() => {
                    const meta = ARCHETYPE_BADGE[selectedNode.recommendedArchetype];
                    const Icon = meta.icon;
                    return (
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-bold ${meta.bg} ${meta.text}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {meta.label}
                      </span>
                    );
                  })()}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong>HITL & Guardrail Boundary:</strong> {selectedNode.hitlRule}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Process Variant Explorer Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Mined Process Variants & Conformance Analysis</h3>
            <p className="text-xs text-slate-500">
              End-to-end execution traces ranked by frequency and operational drag
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600">
            {dataset.variants.length} dominant variants covering 100% of sampled traces
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Variant & Execution Trace</th>
                <th className="py-3 px-4">Share</th>
                <th className="py-3 px-4">Avg Cycle</th>
                <th className="py-3 px-4">Unit Cost</th>
                <th className="py-3 px-4">Conformance</th>
                <th className="py-3 px-4">Primary Friction Driver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {dataset.variants.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 max-w-md">
                    <div className="font-bold text-slate-900">{v.name}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                      {v.path.map((step, i) => (
                        <React.Fragment key={`${v.id}-${i}`}>
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium">
                            {step}
                          </span>
                          {i < v.path.length - 1 && <span className="text-slate-400">→</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {v.sharePct}%
                    <div className="text-[10px] font-normal text-slate-500">
                      {v.casesCount.toLocaleString()} cases
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">{v.avgCycleTimeHrs}h</td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">${v.avgCostUsd}</td>
                  <td className="py-3.5 px-4">
                    {v.isHappyPath ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3 h-3" /> Conformant
                      </span>
                    ) : v.conformanceStatus === 'critical_rework' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                        <XCircle className="w-3 h-3" /> Critical Rework
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        <AlertCircle className="w-3 h-3" /> Deviation
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-xs">{v.primaryFriction}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
