import React, { useMemo, useState } from 'react';
import { Copy, Check, Download, Printer, FileText, GitBranch, Bot, ListChecks } from 'lucide-react';
import { ProcessDataset } from '../types/studio';
import {
  generateAgenticSpecMarkdown,
  generateExecutiveBriefMarkdown,
  generateJiraBacklogMarkdown,
  generateMermaidBpmn,
} from '../engine/deliverableGenerator';

interface DeliverablesViewProps {
  dataset: ProcessDataset;
}

type DocTab = 'brief' | 'agentic' | 'bpmn' | 'jira';

export const DeliverablesView: React.FC<DeliverablesViewProps> = ({ dataset }) => {
  const [activeDoc, setActiveDoc] = useState<DocTab>('brief');
  const [copied, setCopied] = useState(false);

  const docs = useMemo(
    () => ({
      brief: {
        title: 'Executive Business Case Brief',
        filename: `${dataset.id}_executive_value_brief.md`,
        icon: FileText,
        content: generateExecutiveBriefMarkdown(dataset),
      },
      agentic: {
        title: 'Agentic Solution Design Spec',
        filename: `${dataset.id}_agentic_solution_spec.md`,
        icon: Bot,
        content: generateAgenticSpecMarkdown(dataset),
      },
      bpmn: {
        title: 'Target Agentic BPMN (Mermaid)',
        filename: `${dataset.id}_target_bpmn.mmd`,
        icon: GitBranch,
        content: generateMermaidBpmn(dataset),
      },
      jira: {
        title: 'RDE Engineering Sprint Backlog',
        filename: `${dataset.id}_rde_jira_backlog.md`,
        icon: ListChecks,
        content: generateJiraBacklogMarkdown(dataset),
      },
    }),
    [dataset]
  );

  const current = docs[activeDoc];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(current.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([current.content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = current.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            RDE Engineering Handoff & Consulting Deliverables Pack
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Auto-generated, unambiguous artifacts dynamically compiled from <strong>{dataset.name}</strong> — ready
            for engineering pods and C-suite sign-off.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Artifact'}
          </button>
          <button
            onClick={handleDownload}
            className="px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-3.5 h-3.5" /> Download ({current.filename.split('.').pop()})
          </button>
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" /> Print / PDF
          </button>
        </div>
      </div>

      {/* Document Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 no-print">
        {(Object.keys(docs) as DocTab[]).map((key) => {
          const item = docs[key];
          const Icon = item.icon;
          const active = activeDoc === key;
          return (
            <button
              key={key}
              onClick={() => setActiveDoc(key)}
              className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${
                active
                  ? 'border-violet-600 bg-violet-50/70 ring-1 ring-violet-600'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  active ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">{item.title}</div>
                <div className="text-[10px] font-mono text-slate-500 truncate">{item.filename}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Document Preview */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
          <span className="font-bold text-slate-800">{current.title}</span>
          <span className="font-mono text-[11px] text-slate-500">{current.filename}</span>
        </div>
        <pre className="p-6 text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed overflow-x-auto max-h-[620px] overflow-y-auto bg-white">
          {current.content}
        </pre>
      </div>
    </div>
  );
};
