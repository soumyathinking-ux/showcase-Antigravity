import React, { useEffect, useState } from 'react';
import { BUILTIN_DATASETS } from './data/datasets';
import { LlmConfig, NavTabId, ProcessDataset, ProcessStreamId } from './types/studio';
import { Layout } from './components/Layout';
import { OverviewView } from './components/OverviewView';
import { ProcessMiningView } from './components/ProcessMiningView';
import { AIReadinessView } from './components/AIReadinessView';
import { AgenticStudioView } from './components/AgenticStudioView';
import { ValueCaseView } from './components/ValueCaseView';
import { DeliverablesView } from './components/DeliverablesView';
import { ApiSettingsModal } from './components/ApiSettingsModal';

const STORAGE_KEY = 'reinvention_studio_llm_config_v1';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTabId>('overview');
  const [activeStream, setActiveStream] = useState<ProcessStreamId>('s2p');
  const [customDataset, setCustomDataset] = useState<ProcessDataset | null>(null);
  const [apiModalOpen, setApiModalOpen] = useState(false);

  const [llmConfig, setLlmConfig] = useState<LlmConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return { mode: 'simulated', apiKey: '', modelName: 'simulated' };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(llmConfig));
    } catch {
      // ignore
    }
  }, [llmConfig]);

  const activeDataset: ProcessDataset =
    activeStream === 'custom' && customDataset
      ? customDataset
      : BUILTIN_DATASETS[activeStream === 'custom' ? 's2p' : activeStream];

  const handleUploadCustomDataset = (ds: ProcessDataset) => {
    setCustomDataset(ds);
    setActiveStream('custom');
  };

  return (
    <>
      <Layout
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeStream={activeStream}
        onSelectStream={setActiveStream}
        hasCustomDataset={Boolean(customDataset)}
        dataset={activeDataset}
        llmConfig={llmConfig}
        onOpenApiSettings={() => setApiModalOpen(true)}
      >
        {activeTab === 'overview' && (
          <OverviewView dataset={activeDataset} onNavigate={setActiveTab} />
        )}
        {activeTab === 'mining' && (
          <ProcessMiningView
            dataset={activeDataset}
            onUploadCustomDataset={handleUploadCustomDataset}
          />
        )}
        {activeTab === 'readiness' && <AIReadinessView dataset={activeDataset} />}
        {activeTab === 'agentic' && (
          <AgenticStudioView
            dataset={activeDataset}
            llmConfig={llmConfig}
            onOpenApiSettings={() => setApiModalOpen(true)}
          />
        )}
        {activeTab === 'finops' && <ValueCaseView dataset={activeDataset} />}
        {activeTab === 'deliverables' && <DeliverablesView dataset={activeDataset} />}
      </Layout>

      <ApiSettingsModal
        isOpen={apiModalOpen}
        config={llmConfig}
        onSave={setLlmConfig}
        onClose={() => setApiModalOpen(false)}
      />
    </>
  );
};

export default App;
