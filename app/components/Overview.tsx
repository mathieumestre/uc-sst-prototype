'use client';

import React, { useState } from 'react';
import { Check, ArrowRight, Clock, Box, Share2, Plus, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';
import { SGTMState, SignalsState, SetupStatus } from '../types';
import { motion } from 'motion/react';

interface OverviewProps {
  sgtm: SGTMState;
  signals: SignalsState;
  onStartSGTM: () => void;
  onStartSignals: () => void;
  onOpenStep: (type: 'sgtm' | 'signals', step: number) => void;
  onViewContainer: () => void;
  onViewSignals: () => void;
  onSetSGTMState: (state: SGTMState) => void;
  onSetSignalsState: (state: SignalsState) => void;
}

export const Overview: React.FC<OverviewProps> = ({
  sgtm,
  signals,
  onStartSGTM,
  onStartSignals,
  onOpenStep,
  onViewContainer,
  onViewSignals,
  onSetSGTMState,
  onSetSignalsState,
}) => {
  const bothIdle = sgtm.status === 'idle' && signals.status === 'idle';

  const sgtmSteps = [
    { title: 'Set up your container', description: 'Connect your Google Tag Manager server container configuration to our infrastructure.' },
    { title: 'Create your custom domain', description: 'Configure your DNS records to proxy tracking requests through your own branded domain.' },
    { title: 'Configure your GTM container', description: 'Connect your web and server GTM container to start routing events through your server endpoint.' },
  ];

  const signalsSteps = [
    { title: 'Gateway Info', description: 'Name your gateway, set your server location, and connect your Meta Pixel ID and CAPI access token.' },
    { title: 'Custom Domain', description: 'Configure your DNS records to route events through your own branded subdomain.' },
    { title: 'Finalize Setup', description: 'Review your configuration and launch your gateway.' },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-gray-900 mb-1">
          {bothIdle ? "Let's get started" : 'Overview'}
        </h1>
        <p className="text-sm text-gray-500">
          {bothIdle
            ? 'Based on your onboarding answers, Server GTM is the best fit for your account. Complete the steps below to get started.'
            : 'Track the progress of your server-side tracking products below.'}
        </p>
      </header>

      <div className={cn('grid gap-5', bothIdle ? 'grid-cols-1 max-w-[450px]' : 'grid-cols-2 max-w-[900px]')}>
        {(() => {
          const sgtmCard = sgtm.status === 'returning' ? (
            <ServicesListView
              key="sgtm"
              type="sgtm"
              sgtmState={sgtm}
              onNewItem={onStartSGTM}
              onNavigate={onViewContainer}
            />
          ) : (
            <SetupCard
              key="sgtm"
              title={sgtm.status === 'completed' ? 'sGTM container active' : 'sGTM container setup'}
              subtitle={
                sgtm.status === 'completed'
                  ? 'Your server-side tracking infrastructure is deployed and actively processing requests.'
                  : 'Deploy a server-side container and start sending cleaner, more reliable tracking data.'
              }
              icon={<Box className="w-4 h-4 text-gray-700" />}
              status={sgtm.status}
              currentStep={sgtm.currentStep}
              maxStepReached={sgtm.maxStepReached}
              steps={sgtmSteps}
              onStart={onStartSGTM}
              onOpenStep={(step) => onOpenStep('sgtm', step)}
              onView={onViewContainer}
              viewLabel="View container"
            />
          );

          const signalsCard = bothIdle ? null : signals.status === 'returning' ? (
            <ServicesListView
              key="signals"
              type="signals"
              signalsState={signals}
              onNewItem={onStartSignals}
              onNavigate={onViewSignals}
            />
          ) : (
            <SetupCard
              key="signals"
              title={signals.status === 'completed' ? 'Meta Signals Gateway' : 'Meta Signals Gateway setup'}
              subtitle={
                signals.status === 'completed'
                  ? 'Your Meta Signals Gateway is successfully connected and sending events to Meta.'
                  : 'The fastest way to implement Meta CAPI without writing a single line of code.'
              }
              icon={<Share2 className="w-4 h-4 text-gray-700" />}
              status={signals.status}
              currentStep={signals.currentStep}
              maxStepReached={signals.maxStepReached}
              steps={signalsSteps}
              onStart={onStartSignals}
              onOpenStep={(step) => onOpenStep('signals', step)}
              onView={onViewSignals}
              viewLabel="View gateway"
            />
          );

          const signalsFirst = signals.status === 'returning' && sgtm.status !== 'returning';
          return signalsFirst ? [signalsCard, sgtmCard] : [sgtmCard, signalsCard];
        })()}
      </div>

      {bothIdle && (
        <button
          onClick={onStartSignals}
          className="group flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 transition-colors font-medium"
        >
          Looking to set up Signals Gateway instead?
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      )}

      <DevSwitcher
        sgtm={sgtm}
        signals={signals}
        onSetSGTMState={onSetSGTMState}
        onSetSignalsState={onSetSignalsState}
      />
    </div>
  );
};

// ------------------------------------------------------------
// SetupCard
// ------------------------------------------------------------

interface Step {
  title: string;
  description: string;
}

interface SetupCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  status: SetupStatus;
  currentStep: number;
  maxStepReached: number;
  steps: Step[];
  onStart: () => void;
  onOpenStep: (step: number) => void;
  onView: () => void;
  viewLabel: string;
}

function SetupCard({
  title, subtitle, icon, status, currentStep, maxStepReached, steps,
  onStart, onOpenStep, onView, viewLabel,
}: SetupCardProps) {
  const progress = status === 'completed' ? 100 : (maxStepReached / steps.length) * 100;
  const completedCount = status === 'completed' ? steps.length : maxStepReached;

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white rounded-lg border border-gray-200 p-5 flex flex-col flex-1">
        <div className="mb-4">
          <div className="w-9 h-9 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center mb-3">
            {icon}
          </div>
          <div className="flex items-center gap-2.5 mb-1">
            <h2 className="text-base font-semibold text-gray-900">{title}</h2>
            {status === 'completed' ? (
              <span className="inline-flex items-center rounded-md bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700 shrink-0">
                Setup complete
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <Clock className="w-3 h-3" />
                ~10 min
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 leading-relaxed mb-3">{subtitle}</p>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-700">
                {status === 'completed' ? 'All steps completed' : `${completedCount} of ${steps.length} steps completed`}
              </span>
              <span className="text-xs text-gray-400">{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className={cn('h-full rounded-full', status === 'completed' ? 'bg-green-500' : 'bg-gray-900')}
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5 mb-4">
          {steps.map((step, idx) => {
            const isCompleted = status === 'completed' || (status === 'in-progress' && idx < maxStepReached);
            const isCurrent = (status === 'in-progress' && idx === maxStepReached) || (status === 'idle' && idx === 0);
            const isPending = status === 'in-progress' && idx > maxStepReached;
            const isIdleStep = status === 'idle' && idx > 0;
            const isDisabled = isPending || isIdleStep;

            return (
              <button
                key={idx}
                disabled={isDisabled}
                onClick={() => {
                  if (status === 'idle' && idx === 0) onStart();
                  else if (!isDisabled) onOpenStep(idx);
                }}
                className={cn(
                  'w-full flex items-start gap-3 px-3 py-2.5 rounded-md text-left transition-all border',
                  isCurrent ? 'bg-gray-50 border-gray-200 shadow-sm' : 'bg-white border-gray-100',
                  !isDisabled && !isCurrent && 'hover:bg-gray-50 hover:border-gray-200',
                  isDisabled && 'opacity-50 cursor-default'
                )}
              >
                <div className="shrink-0 mt-0.5">
                  {isCompleted ? (
                    <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 text-green-600" strokeWidth={2.5} />
                    </div>
                  ) : isCurrent ? (
                    <div className="w-6 h-6 rounded-full bg-gray-900 flex items-center justify-center text-white text-[10px] font-bold">
                      {idx + 1}
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-400 text-[10px] font-semibold">
                      {idx + 1}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <span className={cn(
                      'text-sm font-medium',
                      isCurrent ? 'text-gray-900' : isCompleted ? 'text-gray-400' : 'text-gray-300'
                    )}>
                      {step.title}
                    </span>
                    <span className={cn(
                      'px-2 py-0.5 rounded-md text-xs font-medium text-blue-700 bg-blue-100 shrink-0',
                      !(isCurrent && (status === 'in-progress' || status === 'idle')) && 'hidden'
                    )}>
                      Action required
                    </span>
                  </div>
                  <p className={cn('text-xs leading-relaxed', isCurrent ? 'text-gray-500' : 'text-gray-400')}>
                    {step.description}
                  </p>
                </div>
                <ArrowRight className={cn(
                  'w-3.5 h-3.5 shrink-0 self-center transition-colors',
                  isCurrent ? 'text-gray-500' : 'text-gray-200'
                )} />
              </button>
            );
          })}
        </div>

        <div className="mt-auto">
          {status === 'idle' ? (
            <button onClick={onStart} className="w-full bg-gray-900 text-white py-2.5 px-4 rounded-md text-sm font-medium hover:bg-black transition-colors flex items-center justify-center gap-2">
              Start setup <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : status === 'completed' ? (
            <button onClick={onView} className="w-full bg-gray-900 text-white py-2.5 px-4 rounded-md text-sm font-medium hover:bg-black transition-colors">
              {viewLabel}
            </button>
          ) : (
            <button onClick={() => onOpenStep(maxStepReached)} className="w-full bg-gray-900 text-white py-2.5 px-4 rounded-md text-sm font-medium hover:bg-black transition-colors flex items-center justify-center gap-2">
              Resume setup <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// ServicesListView
// ------------------------------------------------------------

interface ServicesListViewProps {
  type: 'sgtm' | 'signals';
  sgtmState?: SGTMState;
  signalsState?: SignalsState;
  onNewItem: () => void;
  onNavigate: () => void;
}

function ServicesListView({ type, sgtmState, signalsState, onNewItem, onNavigate }: ServicesListViewProps) {
  const isSGTM = type === 'sgtm';

  const activeItem = isSGTM
    ? {
        name: sgtmState?.containerName || 'Production Container',
        domain: `${sgtmState?.subdomain || 'tagging'}.${sgtmState?.domain || 'example.com'}`,
      }
    : {
        name: signalsState?.gatewayName || 'Meta Production Gateway',
        domain: `${signalsState?.subdomain || 'signals'}.${signalsState?.domain || 'example.com'}`,
      };

  const needsAttentionItems = isSGTM
    ? [{ name: 'Staging Container', domain: 'tagging.staging.com', tags: ['No data received'] }]
    : [{ name: 'Test Gateway', domain: 'gateway.example.com', tags: ['No domain'] }];

  const totalCount = 1 + needsAttentionItems.length;

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white rounded-lg border border-gray-200 p-5 flex flex-col flex-1">
        {/* Header */}
        <div className="mb-5">
          <div className="w-9 h-9 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center mb-3">
            {isSGTM ? <Box className="w-4 h-4 text-gray-700" /> : <Share2 className="w-4 h-4 text-gray-700" />}
          </div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-gray-900">
              {isSGTM ? 'sGTM Containers' : 'Meta Signals Gateways'}
              <span className="text-gray-400 font-medium"> ({totalCount})</span>
            </h2>
            <button
              onClick={onNavigate}
              className="group flex items-center gap-0.5 text-xs text-gray-400 hover:text-gray-700 transition-colors font-medium shrink-0"
            >
              View all
            </button>
          </div>
        </div>

        {/* Needs attention */}
        <div className="mb-4">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Needs attention
          </p>
          <div className="space-y-1.5">
            {needsAttentionItems.map((item, idx) => (
              <button
                key={idx}
                onClick={onNavigate}
                className="w-full flex items-start gap-3 px-3 py-2.5 rounded-md border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all group text-left"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0 mt-[7px]" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-medium text-gray-900">{item.name}</span>
                    {item.tags.map(tag => (
                      <span key={tag} className="px-2 py-0.5 rounded-md text-xs font-medium bg-orange-100 text-orange-700 shrink-0">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{item.domain}</p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-gray-500 transition-colors shrink-0 self-center" />
              </button>
            ))}
          </div>
        </div>

        {/* Active */}
        <div className="mb-4">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Active
          </p>
          <button
            onClick={onNavigate}
            className="w-full flex items-start gap-3 px-3 py-2.5 rounded-md border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all group text-left"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0 mt-[7px]" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">{activeItem.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">{activeItem.domain}</p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-gray-500 transition-colors shrink-0 self-center" />
          </button>
        </div>

        <div className="mt-auto">
          <button
            onClick={onNewItem}
            className="w-full py-2.5 px-4 rounded-md border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-3.5 h-3.5" />
            {isSGTM ? 'New Container' : 'New Gateway'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// DevSwitcher
// ------------------------------------------------------------

const SGTM_PRESETS: { label: string; status: SetupStatus; state: SGTMState }[] = [
  {
    label: 'Not started',
    status: 'idle',
    state: { status: 'idle', currentStep: 0, maxStepReached: 0, subStep: 'domain', containerName: '', containerConfig: '', domain: '', subdomain: '' },
  },
  {
    label: 'In progress',
    status: 'in-progress',
    state: { status: 'in-progress', currentStep: 1, maxStepReached: 1, subStep: 'domain', containerName: 'Production Container', containerConfig: 'aWQ9R1RNLVBWQ...', domain: '', subdomain: '' },
  },
  {
    label: 'Just completed',
    status: 'completed',
    state: { status: 'completed', currentStep: 2, maxStepReached: 3, subStep: 'dns', containerName: 'Production Container', containerConfig: 'aWQ9R1RNLVBWQ...', domain: 'example.com', subdomain: 'tagging' },
  },
  {
    label: 'Your services',
    status: 'returning',
    state: { status: 'returning', currentStep: 2, maxStepReached: 3, subStep: 'dns', containerName: 'Production Container', containerConfig: 'aWQ9R1RNLVBWQ...', domain: 'example.com', subdomain: 'tagging' },
  },
];

const SIGNALS_PRESETS: { label: string; status: SetupStatus; state: SignalsState }[] = [
  {
    label: 'Not started',
    status: 'idle',
    state: { status: 'idle', currentStep: 0, maxStepReached: 0, subStep: 'domain', gatewayName: '', email: '', location: 'europe', pixelId: '', accessToken: '', domain: '', subdomain: '' },
  },
  {
    label: 'In progress',
    status: 'in-progress',
    state: { status: 'in-progress', currentStep: 1, maxStepReached: 1, subStep: 'domain', gatewayName: 'Meta Production Gateway', email: 'user@example.com', location: 'europe', pixelId: '1234567890', accessToken: 'EAABwzLixnjY...', domain: '', subdomain: '' },
  },
  {
    label: 'Just completed',
    status: 'completed',
    state: { status: 'completed', currentStep: 2, maxStepReached: 3, subStep: 'dns', gatewayName: 'Meta Production Gateway', email: 'user@example.com', location: 'europe', pixelId: '1234567890', accessToken: 'EAABwzLixnjY...', domain: 'example.com', subdomain: 'signals' },
  },
  {
    label: 'Your services',
    status: 'returning',
    state: { status: 'returning', currentStep: 2, maxStepReached: 3, subStep: 'dns', gatewayName: 'Meta Production Gateway', email: 'user@example.com', location: 'europe', pixelId: '1234567890', accessToken: 'EAABwzLixnjY...', domain: 'example.com', subdomain: 'signals' },
  },
];

function DevSwitcher({
  sgtm, signals, onSetSGTMState, onSetSignalsState,
}: {
  sgtm: SGTMState;
  signals: SignalsState;
  onSetSGTMState: (s: SGTMState) => void;
  onSetSignalsState: (s: SignalsState) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="bg-white border border-gray-200 rounded-xl shadow-xl p-4 w-60 space-y-4"
        >
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">sGTM Container</p>
            <div className="grid grid-cols-2 gap-1.5">
              {SGTM_PRESETS.map(preset => (
                <button
                  key={preset.label}
                  onClick={() => onSetSGTMState(preset.state)}
                  className={cn(
                    'px-2 py-1.5 rounded-md text-xs font-medium transition-colors text-left',
                    sgtm.status === preset.status ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <div className="border-t border-gray-100 pt-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Signals Gateway</p>
            <div className="grid grid-cols-2 gap-1.5">
              {SIGNALS_PRESETS.map(preset => (
                <button
                  key={preset.label}
                  onClick={() => onSetSignalsState(preset.state)}
                  className={cn(
                    'px-2 py-1.5 rounded-md text-xs font-medium transition-colors text-left',
                    signals.status === preset.status ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
      <button
        onClick={() => setIsOpen(v => !v)}
        className="bg-gray-900 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-lg hover:bg-black transition-colors"
      >
        Dev Tools
        {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
