import React, { useState } from 'react';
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
  Menu,
  X,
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

const NAV_ITEMS: {
  id: NavTabId;
  label: string;
  mobileLabel: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Executive Case Study', mobileLabel: 'Study', sub: 'Value Story & Diagnostics', icon: LayoutDashboard },
  { id: 'mining', label: 'Process Mining Studio', mobileLabel: 'Mining', sub: 'DFG, Variants & CSV Upload', icon: GitBranch },
  { id: 'readiness', label: 'AI Readiness & HITL', mobileLabel: 'Readiness', sub: '2x2 Matrix & Guardrails', icon: Target },
  { id: 'agentic', label: 'Agentic Pod Simulator', mobileLabel: 'Agents', sub: 'Live Multi-Agent & RAG', icon: Bot },
  { id: 'finops', label: 'FinOps & ROI Business Case', mobileLabel: 'FinOps', sub: 'Token Cost & 3-Yr NPV', icon: Calculator },
  { id: 'deliverables', label: 'RDE Handoff Pack', mobileLabel: 'Export', sub: 'BPMN, Spec & Jira Backlog', icon: FileCode2 },
];

const STREAMS: { id: ProcessStreamId; label: string; short: string; meta: string }[] = [
  { id: 's2p', label: 'Source-to-Pay (S2P)', short: 'S2P', meta: 'SAP S/4HANA · Mfg' },
  { id: 'o2c', label: 'Order-to-Cash (O2C)', short: 'O2C', meta: 'Salesforce + SAP · B2B' },
  { id: 'claims', label: 'Claims Triage (FNOL)', short: 'Claims', meta: 'Guidewire · Insurance' },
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectTab = (tab: NavTabId) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectStream = (stream: ProcessStreamId) => {
    onSelectStream(stream);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <>
      {/* Brand Header */}
      <div className="px-5 py-4 lg:px-6 lg:py-5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-900/40 shrink-0">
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
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Value Stream Switcher */}
      <div className="px-4 py-4 border-b border-slate-800/80">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-2 mb-2">
          Enterprise Value Stream
        </div>
        <div className="space-y-1">
          {STREAMS.map((s) => {
            const active = activeStream === s.id;
            return (
              <button
                key={s.id}
                onClick={() => handleSelectStream(s.id)}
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
              onClick={() => handleSelectStream('custom')}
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
              onClick={() => handleSelectTab(item.id)}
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
          onClick={() => {
            setMobileMenuOpen(false);
            onOpenApiSettings();
          }}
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
    </>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 overflow-x-clip">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 bg-[#0B1120] text-slate-200 flex-col shrink-0 border-r border-slate-800 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#0B1120] text-slate-200 flex flex-col h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Context Bar */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
          <div className="h-14 lg:h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-1 rounded-lg text-slate-700 hover:bg-slate-100 active:bg-slate-200"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="lg:hidden w-7 h-7 rounded-md bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
              </div>

              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200 shrink-0">
                <Building2 className="w-3.5 h-3.5" />
                {dataset.industry}
              </span>
              <h1 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {dataset.shortName}
                <span className="hidden lg:inline"> — {dataset.name.replace(`${dataset.shortName} — `, '')}</span>
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-md">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  <strong className="text-slate-800">{dataset.totalCasesMined.toLocaleString()}</strong> cases mined
                </span>
                <span className="text-slate-300">|</span>
                <span>{dataset.timeframeLabel}</span>
              </div>
              <button
                onClick={onOpenApiSettings}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                aria-label="AI Engine Settings"
              >
                <Settings2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleSelectTab('deliverables')}
                className="px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] sm:text-xs font-semibold transition-colors shadow-sm"
              >
                <span className="sm:hidden">Export</span>
                <span className="hidden sm:inline">Export RDE Pack</span>
              </button>
            </div>
          </div>

          {/* Mobile Quick Value-Stream Switcher Strip */}
          <div className="lg:hidden px-4 py-2 bg-slate-50 border-t border-slate-200/80 flex items-center gap-1.5 overflow-x-auto no-print">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
              Stream:
            </span>
            {STREAMS.map((s) => {
              const active = activeStream === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => handleSelectStream(s.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 transition-colors ${
                    active
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  {s.short}
                </button>
              );
            })}
            {hasCustomDataset && (
              <button
                onClick={() => handleSelectStream('custom')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 flex items-center gap-1 ${
                  activeStream === 'custom'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                <Upload className="w-3 h-3" /> Custom
              </button>
            )}
          </div>
        </header>

        {/* Active View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1 py-1.5 grid grid-cols-6 gap-0.5 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] no-print">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelectTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-lg transition-colors ${
                active ? 'text-violet-700 bg-violet-50/90' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="text-[10px] font-semibold leading-tight truncate max-w-full px-0.5">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
