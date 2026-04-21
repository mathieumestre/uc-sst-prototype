'use client';

import React, { useState } from 'react';
import { Check, ArrowRight, Clock, Box, Share2, Plus, ChevronUp, ChevronDown } from 'lucide-react';
import { Button, Badge } from '@usercentrics/ui';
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
    { title: 'Gateway Info', description: 'Name your gateway, enter your email, and choose a server location.' },
    { title: 'Meta Connection', description: 'Connect your Meta Pixel ID and CAPI access token to start forwarding events.' },
    { title: 'Custom Domain', description: 'Configure your DNS records to route events through your own branded subdomain.' },
    { title: 'Finalize Setup', description: 'Review your configuration and launch your gateway.' },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-foreground mb-1">
          {bothIdle ? "Let's get started" : 'Overview'}
        </h1>
        <p className="text-sm text-foreground">
          {bothIdle
            ? 'Based on your onboarding answers, Server GTM is the best fit for your account. Complete the steps below to get started.'
            : 'Track the progress of your server-side tracking products below.'}
        </p>
      </header>

      <div className={cn('grid gap-5', signals.status === 'idle' ? 'grid-cols-1 max-w-[450px]' : 'grid-cols-2 max-w-[900px]')}>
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
              title={sgtm.status === 'completed' || sgtm.status === 'skipped' ? 'sGTM container active' : 'sGTM container setup'}
              subtitle={
                sgtm.status === 'completed'
                  ? 'Your server-side tracking infrastructure is deployed and actively processing requests.'
                  : sgtm.status === 'skipped'
                  ? 'Your container is live. Connect your GTM containers to start routing tracking events through your server endpoint.'
                  : 'Deploy a server-side container and start sending cleaner, more reliable tracking data.'
              }
              icon={<Box className="w-4 h-4 text-muted-foreground" />}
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

          const signalsCard = signals.status === 'idle' ? null : signals.status === 'returning' ? (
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
              icon={<Share2 className="w-4 h-4 text-muted-foreground" />}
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

      {signals.status === 'idle' && (
        <Button variant="link" onClick={onStartSignals} className="px-0 h-auto text-muted-foreground gap-1.5">
          {bothIdle ? 'Looking to set up Signals Gateway instead?' : 'Looking to also set up a Signals Gateway?'}
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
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
      <div className="bg-card rounded-lg border border-border p-5 flex flex-col flex-1">
        <div className="mb-4">
          <div className="w-9 h-9 rounded-md bg-muted border border-border flex items-center justify-center mb-3">
            {icon}
          </div>
          <div className="flex items-center gap-2.5 mb-1">
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            {status === 'completed' ? (
              <Badge variant="success" size="sm">Setup complete</Badge>
            ) : (
              <Badge variant="outline" size="sm" className="gap-1">
                <Clock className="w-3 h-3" />
                ~10 min
              </Badge>
            )}
          </div>
          <p className="text-sm text-foreground leading-relaxed mb-3">{subtitle}</p>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground">
                {status === 'completed' ? 'All steps completed' : `${completedCount} of ${steps.length} steps completed`}
              </span>
              <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className={cn('h-full rounded-full', status === 'completed' ? 'bg-success-icon' : 'bg-primary')}
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5 mb-4">
          {steps.map((step, idx) => {
            const isCompleted = status === 'completed' || ((status === 'in-progress' || status === 'skipped') && idx < maxStepReached);
            const isCurrent = (status === 'in-progress' && idx === maxStepReached) || (status === 'idle' && idx === 0) || (status === 'skipped' && idx === maxStepReached);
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
                  isCurrent ? 'bg-accent border-border shadow-sm' : 'bg-card border-border',
                  !isDisabled && !isCurrent && 'hover:bg-accent hover:border-border',
                  isDisabled && 'opacity-50 cursor-default'
                )}
              >
                <div className="shrink-0 mt-0.5">
                  {isCompleted ? (
                    <div className="w-6 h-6 rounded-full bg-success flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 text-success-icon" strokeWidth={2.5} />
                    </div>
                  ) : isCurrent ? (
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-[10px] font-bold">
                      {idx + 1}
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground text-[10px] font-semibold">
                      {idx + 1}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <span className={cn(
                      'text-sm font-medium',
                      isCurrent ? 'text-foreground' : isCompleted ? 'text-muted-foreground' : 'text-muted-foreground/40'
                    )}>
                      {step.title}
                    </span>
                    {isCurrent && (status === 'in-progress' || status === 'idle' || status === 'skipped') && (
                      <Badge variant="info" size="sm">Action required</Badge>
                    )}
                  </div>
                  <p className={cn('text-xs leading-relaxed', isCurrent ? 'text-muted-foreground' : 'text-muted-foreground/60')}>
                    {step.description}
                  </p>
                </div>
                <ArrowRight className={cn(
                  'w-3.5 h-3.5 shrink-0 self-center transition-colors',
                  isCurrent ? 'text-muted-foreground' : 'text-border'
                )} />
              </button>
            );
          })}
        </div>

        <div className="mt-auto">
          {status === 'idle' ? (
            <Button onClick={onStart} className="w-full">
              Start setup <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          ) : status === 'completed' ? (
            <Button onClick={onView} className="w-full">
              {viewLabel}
            </Button>
          ) : (
            <Button onClick={() => onOpenStep(maxStepReached)} className="w-full">
              Resume setup <ArrowRight className="w-3.5 h-3.5" />
            </Button>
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
      <div className="bg-card rounded-lg border border-border p-5 flex flex-col flex-1">
        {/* Header */}
        <div className="mb-5">
          <div className="w-9 h-9 rounded-md bg-muted border border-border flex items-center justify-center mb-3">
            {isSGTM ? <Box className="w-4 h-4 text-muted-foreground" /> : <Share2 className="w-4 h-4 text-muted-foreground" />}
          </div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">
              {isSGTM ? 'sGTM Containers' : 'Meta Signals Gateways'}
              <span className="text-muted-foreground font-medium"> ({totalCount})</span>
            </h2>
            <Button variant="ghost" size="sm" onClick={onNavigate} className="h-auto py-1 px-2 text-xs text-muted-foreground shrink-0">
              View all
            </Button>
          </div>
        </div>

        {/* Needs attention */}
        <div className="mb-4">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Needs attention
          </p>
          <div className="space-y-1.5">
            {needsAttentionItems.map((item, idx) => (
              <button
                key={idx}
                onClick={onNavigate}
                className="w-full flex items-start gap-3 px-3 py-2.5 rounded-md border border-border hover:bg-accent transition-all group text-left"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-warning-icon shrink-0 mt-[7px]" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-medium text-foreground">{item.name}</span>
                    {item.tags.map(tag => (
                      <Badge key={tag} variant="warning" size="sm">{tag}</Badge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.domain}</p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-border group-hover:text-muted-foreground transition-colors shrink-0 self-center" />
              </button>
            ))}
          </div>
        </div>

        {/* Active */}
        <div className="mb-4">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Active
          </p>
          <button
            onClick={onNavigate}
            className="w-full flex items-start gap-3 px-3 py-2.5 rounded-md border border-border hover:bg-accent transition-all group text-left"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-success-icon shrink-0 mt-[7px]" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{activeItem.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{activeItem.domain}</p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-border group-hover:text-muted-foreground transition-colors shrink-0 self-center" />
          </button>
        </div>

        <div className="mt-auto">
          <Button variant="outline" onClick={onNewItem} className="w-full">
            <Plus className="w-3.5 h-3.5" />
            {isSGTM ? 'New Container' : 'New Gateway'}
          </Button>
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
    label: 'GTM skipped',
    status: 'skipped',
    state: { status: 'skipped', currentStep: 3, maxStepReached: 2, subStep: 'dns', containerName: 'Production Container', containerConfig: 'aWQ9R1RNLVBWQ...', domain: 'example.com', subdomain: 'tagging' },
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
    state: { status: 'in-progress', currentStep: 2, maxStepReached: 2, subStep: 'domain', gatewayName: 'Meta Production Gateway', email: 'user@example.com', location: 'europe', pixelId: '1234567890', accessToken: 'EAABwzLixnjY...', domain: '', subdomain: '' },
  },
  {
    label: 'Just completed',
    status: 'completed',
    state: { status: 'completed', currentStep: 3, maxStepReached: 4, subStep: 'dns', gatewayName: 'Meta Production Gateway', email: 'user@example.com', location: 'europe', pixelId: '1234567890', accessToken: 'EAABwzLixnjY...', domain: 'example.com', subdomain: 'signals' },
  },
  {
    label: 'Your services',
    status: 'returning',
    state: { status: 'returning', currentStep: 3, maxStepReached: 4, subStep: 'dns', gatewayName: 'Meta Production Gateway', email: 'user@example.com', location: 'europe', pixelId: '1234567890', accessToken: 'EAABwzLixnjY...', domain: 'example.com', subdomain: 'signals' },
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
          className="bg-card border border-border rounded-xl shadow-xl p-4 w-60 space-y-4"
        >
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">sGTM Container</p>
            <div className="grid grid-cols-2 gap-1.5">
              {SGTM_PRESETS.map(preset => (
                <button
                  key={preset.label}
                  onClick={() => onSetSGTMState(preset.state)}
                  className={cn(
                    'px-2 py-1.5 rounded-md text-xs font-medium transition-colors text-left',
                    sgtm.status === preset.status ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent'
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <div className="border-t border-border pt-4">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Signals Gateway</p>
            <div className="grid grid-cols-2 gap-1.5">
              {SIGNALS_PRESETS.map(preset => (
                <button
                  key={preset.label}
                  onClick={() => onSetSignalsState(preset.state)}
                  className={cn(
                    'px-2 py-1.5 rounded-md text-xs font-medium transition-colors text-left',
                    signals.status === preset.status ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent'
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
        className="bg-primary text-primary-foreground px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-lg hover:bg-primary/90 transition-colors"
      >
        Dev Tools
        {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
