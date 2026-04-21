'use client';

import { useState, useEffect, useRef } from 'react';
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
  const [sgtmDetailContainer, setSgtmDetailContainer] = useState<string | null>(null);
  const [sgtmPreselectId, setSgtmPreselectId] = useState<'active' | 'staging' | null>(null);

  const [sgtmState, setSgtmState] = useState<SGTMState>({
    status: 'idle',
    currentStep: 0,
    maxStepReached: 0,
    subStep: 'domain',
    containerName: '',
    containerConfig: '',
    domain: '',
    subdomain: '',
  });

  const [signalsState, setSignalsState] = useState<SignalsState>({
    status: 'idle',
    currentStep: 0,
    maxStepReached: 0,
    subStep: 'domain',
    gatewayName: '',
    email: '',
    location: 'europe',
    pixelId: '',
    accessToken: '',
    domain: '',
    subdomain: '',
  });

  // Transition 'completed' → 'returning' when user navigates away from overview and comes back
  const prevTabRef = useRef(activeTab);
  useEffect(() => {
    if (prevTabRef.current !== 'overview' && activeTab === 'overview') {
      setSgtmState(prev => prev.status === 'completed' ? { ...prev, status: 'returning' } : prev);
      setSignalsState(prev => prev.status === 'completed' ? { ...prev, status: 'returning' } : prev);
    }
    prevTabRef.current = activeTab;
  }, [activeTab]);

  const handleStartSGTM = () => {
    setWizardType('sgtm');
    setSgtmState((prev) => ({
      status: 'in-progress',
      currentStep: 0,
      maxStepReached: 0,
      subStep: 'domain',
      containerName: prev.status === 'idle' ? prev.containerName : '',
      containerConfig: prev.status === 'idle' ? prev.containerConfig : '',
      domain: prev.status === 'idle' ? prev.domain : '',
      subdomain: prev.status === 'idle' ? prev.subdomain : '',
    }));
    setIsWizardOpen(true);
  };

  const handleStartSignals = () => {
    setWizardType('signals');
    setSignalsState((prev) => ({
      status: 'in-progress',
      currentStep: 0,
      maxStepReached: 0,
      subStep: 'domain',
      gatewayName: prev.status === 'idle' ? prev.gatewayName : '',
      email: prev.status === 'idle' ? prev.email : '',
      location: 'europe',
      pixelId: prev.status === 'idle' ? prev.pixelId : '',
      accessToken: prev.status === 'idle' ? prev.accessToken : '',
      domain: prev.status === 'idle' ? prev.domain : '',
      subdomain: prev.status === 'idle' ? prev.subdomain : '',
    }));
    setIsWizardOpen(true);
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
      if (updates.currentStep !== undefined && updates.maxStepReached === undefined) {
        newState.maxStepReached = Math.max(prev.maxStepReached, updates.currentStep);
      }
      // Do not auto-close on completion — the success screen renders inside the wizard.
      // The modal closes when the user clicks "Done" (onClose).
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
        setActiveTab('overview');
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
    if (sgtmDetailContainer) {
      breadcrumb = { base: 'sGTM Containers', sub: sgtmDetailContainer };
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
            onViewSignals={() => setActiveTab('signals')}
            onViewContainerDetail={(id) => { setSgtmPreselectId(id); setActiveTab('sgtm'); }}
            onSetSGTMState={setSgtmState}
            onSetSignalsState={setSignalsState}
          />
        )}
        {activeTab === 'sgtm' && (
          <SGTMContainers
            key="sgtm"
            state={sgtmState}
            onStartSetup={handleStartSGTM}
            onViewSignals={() => setActiveTab('signals')}
            onSelectContainer={setSgtmDetailContainer}
            preselectId={sgtmPreselectId}
            onPreselectConsumed={() => setSgtmPreselectId(null)}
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
            onClose={() => {
              setIsWizardOpen(false);
              if (wizardType === 'sgtm' && (sgtmState.status === 'completed' || sgtmState.status === 'skipped')) {
                setActiveTab('overview');
              }
            }}
            onUpdateSGTM={handleUpdateSGTM}
            onUpdateSignals={handleUpdateSignals}
          />
        )}
      </AnimatePresence>
    </Layout>
  );
}
