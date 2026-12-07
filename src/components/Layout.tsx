import React from 'react';
import {
  LayoutDashboard,
  GitBranch,
  Target,
  Bot,
  Calculator,
  FileCode2,
  Sparkles,
  Settings2,
  Upload,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { LlmConfig, NavTabId, ProcessDataset, ProcessStreamId } from '../types/studio';

interface LayoutProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  activeStream: ProcessStreamId;
  onSelectStream: (stream: ProcessStreamId) => void;
  hasCustomDataset: boolean;
  dataset: ProcessDataset;
  llmConfig: LlmConfig;
  onOpenApiSettings: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTabId; label: string; sub: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Executive Case Study', sub: 'Value Story & Diagnostics', icon: LayoutDashboard },
  { id: 'mining', label: 'Process Mining Studio', sub: 'DFG, Variants & CSV Upload', icon: GitBranch },
  { id: 'readiness', label: 'AI Readiness & HITL', sub: '2x2 Matrix & Guardrails', icon: Target },
  { id: 'agentic', label: 'Agentic Pod Simulator', sub: 'Live Multi-Agent & RAG', icon: Bot },
  { id: 'finops', label: 'FinOps & ROI Business Case', sub: 'Token Cost & 3-Yr NPV', icon: Calculator },
  { id: 'deliverables', label: 'RDE Handoff Pack', sub: 'BPMN, Spec & Jira Backlog', icon: FileCode2 },
];

export const Layout: React.FC<LayoutProps> = ({
  activeTab,
  onSelectTab,
  activeStream,
  onSelectStream,
  hasCustomDataset,
  dataset,
  llmConfig,
  onOpenApiSettings,
  children,
}) => {
  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="w-72 bg-[#0B1120] text-slate-200 flex flex-col shrink-0 border-r border-slate-800 sticky top-0 h-screen">
        {/* Brand Header */}
        <div className="px-6 py-5 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-900/40">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-white tracking-tight text-base leading-tight">
                Reinvention Studio
              </div>
              <div className="text-[11px] font-medium text-violet-300/90 uppercase tracking-wider">
                Process Excellence & RDE
              </div>
            </div>
          </div>
        </div>

        {/* Value Stream Switcher */}
        <div className="px-4 py-4 border-b border-slate-800/80">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-2 mb-2">
            Enterprise Value Stream
          </div>
          <div className="space-y-1">
            {(
              [
                { id: 's2p', label: 'Source-to-Pay (S2P)', meta: 'SAP S/4HANA · Mfg' },
                { id: 'o2c', label: 'Order-to-Cash (O2C)', meta: 'Salesforce + SAP · B2B' },
                { id: 'claims', label: 'Claims Triage (FNOL)', meta: 'Guidewire · Insurance' },
              ] as { id: ProcessStreamId; label: string; meta: string }[]
            ).map((s) => {
              const active = activeStream === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => onSelectStream(s.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-all flex items-center justify-between ${
                    active
                      ? 'bg-violet-600/20 text-white border border-violet-500/40'
                      : 'text-slate-300 hover:bg-slate-800/70 border border-transparent'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold">{s.label}</div>
                    <div className="text-[10px] text-slate-400">{s.meta}</div>
                  </div>
                  {active && <div className="w-2 h-2 rounded-full bg-violet-400" />}
                </button>
              );
            })}
            {hasCustomDataset && (
              <button
                onClick={() => onSelectStream('custom')}
                className={`w-full text-left px-3 py-2 rounded-lg transition-all flex items-center justify-between ${
                  activeStream === 'custom'
                    ? 'bg-emerald-600/20 text-emerald-100 border border-emerald-500/40'
                    : 'text-emerald-300 hover:bg-slate-800/70 border border-transparent'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold flex items-center gap-1.5">
                    <Upload className="w-3 h-3" /> Custom Mined Log
                  </div>
                  <div className="text-[10px] text-emerald-400/80">Uploaded CSV Event Log</div>
                </div>
                {activeStream === 'custom' && <div className="w-2 h-2 rounded-full bg-emerald-400" />}
              </button>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-3 mb-2">
            Workbench Modules
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                  active
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-950/50'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{item.label}</div>
                  <div className={`text-[10px] truncate ${active ? 'text-violet-100' : 'text-slate-400'}`}>
                    {item.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Footer / LLM Mode */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
          <button
            onClick={onOpenApiSettings}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  llmConfig.mode === 'simulated' ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'
                }`}
              />
              <div className="text-left">
                <div className="text-xs font-semibold text-white">
                  {llmConfig.mode === 'simulated'
                    ? 'Deterministic Sim Mode'
                    : `Live ${llmConfig.mode === 'gemini' ? 'Gemini' : 'OpenAI'} API`}
                </div>
                <div className="text-[10px] text-slate-400">
                  {llmConfig.mode === 'simulated' ? 'Zero-latency demo ready' : llmConfig.modelName}
                </div>
              </div>
            </div>
            <Settings2 className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Context Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200 shrink-0">
              <Building2 className="w-3.5 h-3.5" />
              {dataset.industry}
            </span>
            <h1 className="text-sm font-bold text-slate-900 truncate">{dataset.name}</h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-md">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                <strong className="text-slate-800">{dataset.totalCasesMined.toLocaleString()}</strong> cases mined
              </span>
              <span className="text-slate-300">|</span>
              <span>{dataset.timeframeLabel}</span>
            </div>
            <button
              onClick={() => onSelectTab('deliverables')}
              className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors shadow-sm"
            >
              Export RDE Pack
            </button>
          </div>
        </header>

        {/* Active View */}
        <main className="flex-1 p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
