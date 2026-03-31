'use client';

import React from 'react';
import { CheckCircle2, ArrowRight, Clock, Box, Share2 } from 'lucide-react';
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
}

export const Overview: React.FC<OverviewProps> = ({
  sgtm,
  signals,
  onStartSGTM,
  onStartSignals,
  onOpenStep,
  onViewContainer,
}) => {
  const isBothInProgress = sgtm.status !== 'idle' && signals.status !== 'idle';

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-gray-900 mb-1">
          {sgtm.status === 'idle' && signals.status === 'idle' ? "Let's get started" : 'Overview'}
        </h1>
        <p className="text-sm text-gray-500">
          {sgtm.status === 'idle' && signals.status === 'idle'
            ? 'Based on your onboarding answers, Server GTM is the best fit for your account. Complete the steps below to get started.'
            : 'Track the progress of your server-side tracking products below.'}
        </p>
      </header>

      <div className={cn('grid gap-5', isBothInProgress ? 'grid-cols-2 max-w-[900px]' : 'grid-cols-1 max-w-[600px]')}>
        <SetupCard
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
          steps={[
            {
              title: 'Set up your container',
              description: 'Connect your Google Tag Manager server container configuration to our infrastructure.',
            },
            {
              title: 'Create your custom domain',
              description: 'Configure your DNS records to proxy tracking requests through your own branded domain.',
            },
            {
              title: 'Send your first request',
              description: 'Verify that events are flowing correctly through your client and server-side setup.',
            },
          ]}
          onStart={onStartSGTM}
          onOpenStep={(step) => onOpenStep('sgtm', step)}
          onView={onViewContainer}
          otherProductLink={
            signals.status === 'idle' ? (
              <button
                onClick={onStartSignals}
                className="text-sm text-gray-400 hover:text-gray-700 transition-colors text-left"
              >
                Looking to set up Signals Gateway instead? →
              </button>
            ) : null
          }
        />

        {(signals.status !== 'idle' || isBothInProgress) && (
          <SetupCard
            title={signals.status === 'completed' ? 'Meta CAPI Gateway active' : 'Meta Conversions API Gateway'}
            subtitle={
              signals.status === 'completed'
                ? 'Your Conversions API Gateway is successfully connected and sending events to Meta.'
                : 'The fastest way to implement Meta CAPI without writing a single line of code.'
            }
            icon={<Share2 className="w-4 h-4 text-gray-700" />}
            status={signals.status}
            currentStep={signals.currentStep}
            maxStepReached={signals.maxStepReached}
            steps={[
              {
                title: 'Gateway Info',
                description: 'Provide basic information about your gateway setup.',
              },
              {
                title: 'Pipeline & Connection',
                description: 'Connect your Meta pixel and CAPI access token to start sending data.',
              },
              {
                title: 'Domain & Verification',
                description: 'Configure your custom domain and verify that events are flowing correctly.',
              },
            ]}
            onStart={onStartSignals}
            onOpenStep={(step) => onOpenStep('signals', step)}
            onView={() => {}}
            otherProductLink={
              sgtm.status === 'idle' ? (
                <button
                  onClick={onStartSGTM}
                  className="text-sm text-gray-400 hover:text-gray-700 transition-colors text-left"
                >
                  Looking to set up Server GTM instead? →
                </button>
              ) : null
            }
          />
        )}
      </div>
    </div>
  );
};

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
  otherProductLink: React.ReactNode;
}

function SetupCard({
  title,
  subtitle,
  icon,
  status,
  currentStep,
  maxStepReached,
  steps,
  onStart,
  onOpenStep,
  onView,
  otherProductLink,
}: SetupCardProps) {
  const progress = status === 'completed' ? 100 : (maxStepReached / steps.length) * 100;
  const completedCount = status === 'completed' ? steps.length : maxStepReached;

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-lg border border-gray-200 p-5 flex flex-col">
        {/* Card header */}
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

          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-700">
                {status === 'completed'
                  ? 'All steps completed'
                  : `${completedCount} of ${steps.length} steps completed`}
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

        {/* Steps list */}
        <div className="space-y-1.5 mb-4">
          {steps.map((step, idx) => {
            const isCompleted =
              status === 'completed' || (status === 'in-progress' && idx < maxStepReached);
            const isCurrent =
              (status === 'in-progress' && idx === maxStepReached) ||
              (status === 'idle' && idx === 0);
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
                  isCurrent
                    ? 'bg-gray-50 border-gray-200 shadow-sm'
                    : 'bg-white border-gray-100',
                  !isDisabled && !isCurrent && 'hover:bg-gray-50 hover:border-gray-200',
                  isDisabled && 'opacity-50 cursor-default'
                )}
              >
                {/* Step indicator */}
                <div className="shrink-0 mt-0.5">
                  {isCompleted ? (
                    <div className="w-6 h-6 rounded-full bg-green-100 border border-green-200 flex items-center justify-center">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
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

                {/* Step text */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <span
                      className={cn(
                        'text-sm font-medium',
                        isCurrent
                          ? 'text-gray-900'
                          : isCompleted
                          ? 'text-gray-400'
                          : 'text-gray-300'
                      )}
                    >
                      {step.title}
                    </span>
                    <span className={cn(
                      'px-2 py-0.5 rounded-md text-xs font-medium text-orange-700 bg-orange-100 shrink-0',
                      !(isCurrent && (status === 'in-progress' || status === 'idle')) && 'hidden'
                    )}>
                      Action required
                    </span>
                  </div>
                  <p
                    className={cn(
                      'text-xs leading-relaxed',
                      isCurrent ? 'text-gray-500' : 'text-gray-400'
                    )}
                  >
                    {step.description}
                  </p>
                </div>

                {/* Arrow */}
                <ArrowRight
                  className={cn(
                    'w-3.5 h-3.5 shrink-0 self-center transition-colors',
                    isCurrent ? 'text-gray-500' : 'text-gray-200'
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* CTA button */}
        <div className="mt-auto">
          {status === 'idle' ? (
            <button
              onClick={onStart}
              className="w-full bg-gray-900 text-white py-2.5 px-4 rounded-md text-sm font-medium hover:bg-black transition-colors flex items-center justify-center gap-2"
            >
              Start setup <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : status === 'completed' ? (
            <button
              onClick={onView}
              className="w-full bg-gray-900 text-white py-2.5 px-4 rounded-md text-sm font-medium hover:bg-black transition-colors"
            >
              View container
            </button>
          ) : (
            <button
              onClick={() => onOpenStep(maxStepReached)}
              className="w-full bg-gray-900 text-white py-2.5 px-4 rounded-md text-sm font-medium hover:bg-black transition-colors flex items-center justify-center gap-2"
            >
              Resume setup <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

        </div>
      </div>

      {otherProductLink && (
        <div>{otherProductLink}</div>
      )}
    </div>
  );
}
