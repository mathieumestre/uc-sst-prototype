'use client';

import { useState } from 'react';
import { Layout } from './components/Layout';
import { Overview } from './components/Overview';
import { SGTMContainers } from './components/SGTMContainers';
import { SignalsGateway } from './components/SignalsGateway';
import { SetupWizard } from './components/SetupWizard';
import { Tab, SGTMState, SignalsState } from './types';
import { AnimatePresence } from 'motion/react';
import { ShieldCheck } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardType, setWizardType] = useState<'sgtm' | 'signals'>('sgtm');

  const [sgtmState, setSgtmState] = useState<SGTMState>({
    status: 'idle',
    currentStep: 0,
    maxStepReached: 0,
    subStep: 'domain',
    containerConfig: '',
    domain: '',
    subdomain: '',
  });

  const [signalsState, setSignalsState] = useState<SignalsState>({
    status: 'idle',
    currentStep: 0,
    maxStepReached: 0,
    subStep: 'info',
    gatewayName: '',
    location: 'europe',
    pixelId: '',
    accessToken: '',
    domain: '',
    subdomain: '',
  });

  const handleStartSGTM = () => {
    setWizardType('sgtm');
    setIsWizardOpen(true);
    if (sgtmState.status === 'idle') {
      setSgtmState((prev) => ({ ...prev, status: 'in-progress' }));
    }
  };

  const handleStartSignals = () => {
    setWizardType('signals');
    setIsWizardOpen(true);
    if (signalsState.status === 'idle') {
      setSignalsState((prev) => ({ ...prev, status: 'in-progress' }));
    }
  };

  const handleOpenStep = (type: 'sgtm' | 'signals', step: number) => {
    setWizardType(type);
    if (type === 'sgtm') {
      setSgtmState((prev) => ({ ...prev, currentStep: step }));
    } else {
      setSignalsState((prev) => ({ ...prev, currentStep: step }));
    }
    setIsWizardOpen(true);
  };

  const handleUpdateSGTM = (updates: Partial<SGTMState>) => {
    setSgtmState((prev) => {
      const newState = { ...prev, ...updates };
      if (updates.currentStep !== undefined) {
        newState.maxStepReached = Math.max(prev.maxStepReached, updates.currentStep);
      }
      if (updates.status === 'completed') {
        setIsWizardOpen(false);
        setActiveTab('sgtm');
      }
      return newState;
    });
  };

  const handleUpdateSignals = (updates: Partial<SignalsState>) => {
    setSignalsState((prev) => {
      const newState = { ...prev, ...updates };
      if (updates.currentStep !== undefined) {
        newState.maxStepReached = Math.max(prev.maxStepReached, updates.currentStep);
      }
      if (updates.status === 'completed') {
        setIsWizardOpen(false);
        setActiveTab('signals');
      }
      return newState;
    });
  };

  // Compute breadcrumb for the Layout
  type Breadcrumb = null | { base: string; sub?: string };
  let breadcrumb: Breadcrumb = null;
  if (activeTab === 'overview') {
    breadcrumb = null;
  } else if (activeTab === 'sgtm') {
    if (sgtmState.status === 'completed') {
      breadcrumb = { base: 'sGTM Containers', sub: 'Production Container' };
    } else {
      breadcrumb = { base: 'sGTM Containers' };
    }
  } else if (activeTab === 'signals') {
    if (signalsState.status === 'completed') {
      breadcrumb = { base: 'Signals Gateways', sub: signalsState.gatewayName || 'Meta Production Gateway' };
    } else {
      breadcrumb = { base: 'Signals Gateways' };
    }
  } else if (activeTab === 'cmp') {
    breadcrumb = { base: 'CMP' };
  }

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab} breadcrumb={breadcrumb}>
      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <Overview
            key="overview"
            sgtm={sgtmState}
            signals={signalsState}
            onStartSGTM={handleStartSGTM}
            onStartSignals={handleStartSignals}
            onOpenStep={handleOpenStep}
            onViewContainer={() => setActiveTab('sgtm')}
          />
        )}
        {activeTab === 'sgtm' && (
          <SGTMContainers
            key="sgtm"
            state={sgtmState}
            onStartSetup={handleStartSGTM}
            onViewSignals={() => setActiveTab('signals')}
          />
        )}
        {activeTab === 'signals' && (
          <SignalsGateway
            key="signals"
            state={signalsState}
            onStartSetup={handleStartSignals}
            onViewSGTM={() => setActiveTab('sgtm')}
          />
        )}
        {activeTab === 'cmp' && (
          <div key="cmp" className="space-y-6">
            <header>
              <h1 className="text-xl font-semibold text-gray-900 mb-0.5">CMP</h1>
              <p className="text-sm text-gray-500">Manage your Consent Management Platform settings.</p>
            </header>
            <div className="bg-white p-12 rounded-lg border border-gray-200 text-center space-y-4">
              <div className="w-12 h-12 bg-gray-100 rounded-md flex items-center justify-center mx-auto">
                <ShieldCheck className="w-6 h-6 text-gray-400" />
              </div>
              <h2 className="text-base font-semibold text-gray-900">Coming Soon</h2>
              <p className="text-sm text-gray-500 max-w-sm mx-auto">
                We&apos;re working on bringing CMP management directly into the Server-Side Tracking dashboard.
              </p>
            </div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isWizardOpen && (
          <SetupWizard
            type={wizardType}
            sgtmState={sgtmState}
            signalsState={signalsState}
            onClose={() => setIsWizardOpen(false)}
            onUpdateSGTM={handleUpdateSGTM}
            onUpdateSignals={handleUpdateSignals}
          />
        )}
      </AnimatePresence>
    </Layout>
  );
}
