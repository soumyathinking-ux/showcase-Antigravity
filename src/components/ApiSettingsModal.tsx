import React, { useState } from 'react';
import { X, KeyRound, Cpu, ShieldCheck, Check } from 'lucide-react';
import { LlmConfig } from '../types/studio';

interface ApiSettingsModalProps {
  isOpen: boolean;
  config: LlmConfig;
  onSave: (config: LlmConfig) => void;
  onClose: () => void;
}

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({
  isOpen,
  config,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<LlmConfig>(config);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">AI Execution Engine Settings</h2>
              <p className="text-xs text-slate-500">Switch between offline simulation & live LLM API calls</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Mode Selector */}
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { id: 'simulated', title: 'Simulation', desc: 'Offline, instant' },
                { id: 'gemini', title: 'Google Gemini', desc: 'Live API key' },
                { id: 'openai', title: 'OpenAI', desc: 'Live API key' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                onClick={() =>
                  setDraft({
                    ...draft,
                    mode: m.id,
                    modelName:
                      m.id === 'gemini'
                        ? 'gemini-2.5-flash'
                        : m.id === 'openai'
                        ? 'gpt-4o-mini'
                        : 'simulated',
                  })
                }
                className={`p-3 rounded-xl border text-left transition-all ${
                  draft.mode === m.id
                    ? 'border-violet-600 bg-violet-50/70 ring-1 ring-violet-600'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                  {m.title}
                  {draft.mode === m.id && <Check className="w-3.5 h-3.5 text-violet-600" />}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{m.desc}</div>
              </button>
            ))}
          </div>

          {draft.mode !== 'simulated' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Model Identifier
                </label>
                <select
                  value={draft.modelName}
                  onChange={(e) => setDraft({ ...draft, modelName: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                >
                  {draft.mode === 'gemini' ? (
                    <>
                      <option value="gemini-2.5-flash">gemini-2.5-flash (Fast & Low Cost)</option>
                      <option value="gemini-2.5-pro">gemini-2.5-pro (Deep Reasoning)</option>
                    </>
                  ) : (
                    <>
                      <option value="gpt-4o-mini">gpt-4o-mini (Fast & Low Cost)</option>
                      <option value="gpt-4o">gpt-4o (Deep Reasoning)</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                  {draft.mode === 'gemini' ? 'Google Gemini API Key' : 'OpenAI API Key'}
                </label>
                <input
                  type="password"
                  value={draft.apiKey}
                  onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
                  placeholder={draft.mode === 'gemini' ? 'AIzaSy...' : 'sk-...'}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>
          )}

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-600 leading-relaxed">
              <strong>Privacy & Interview Reliability:</strong> API keys are stored solely in your browser&apos;s{' '}
              <code>localStorage</code> and sent directly to Google/OpenAI from your browser. Keep{' '}
              <strong>Simulation Mode</strong> active for guaranteed zero-latency live case study walkthroughs.
            </p>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shadow-sm"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};
