'use client';

import {
  X, CheckCircle2, Play, Copy, ArrowRight, Loader2, Box, Share2,
  PartyPopper, Monitor, Server, Info,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { SGTMState, SignalsState } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect, useRef } from 'react';

let confettiHasPlayed = false;

interface SetupWizardProps {
  type: 'sgtm' | 'signals';
  sgtmState: SGTMState;
  signalsState: SignalsState;
  onClose: () => void;
  onUpdateSGTM: (state: Partial<SGTMState>) => void;
  onUpdateSignals: (state: Partial<SignalsState>) => void;
}

// ------------------------------------------------------------
// Nav config
// ------------------------------------------------------------

interface NavConfig {
  back?: () => void;
  next?: () => void;
  nextLabel?: string;
  showExtraLinks?: boolean;
}

function getNavConfig(
  type: 'sgtm' | 'signals',
  sgtmState: SGTMState,
  signalsState: SignalsState,
  onUpdateSGTM: (s: Partial<SGTMState>) => void,
  onUpdateSignals: (s: Partial<SignalsState>) => void,
): NavConfig {
  if (type === 'sgtm') {
    const s = sgtmState;
    const u = onUpdateSGTM;
    if (s.currentStep === 0) {
      return {
        next: () => u({ currentStep: 1, subStep: 'domain', maxStepReached: Math.max(s.maxStepReached, 1) }),
        nextLabel: 'Next',
      };
    }
    if (s.currentStep === 1) {
      if (s.subStep === 'domain') {
        return {
          back: () => u({ currentStep: 0 }),
          next: () => u({ subStep: 'dns' }),
          nextLabel: 'Next',
        };
      }
      return {
        back: () => u({ subStep: 'domain' }),
        next: () => u({ currentStep: 2, maxStepReached: Math.max(s.maxStepReached, 2) }),
        nextLabel: 'Confirm DNS setup',
      };
    }
    if (s.currentStep === 2) {
      if (s.subStep === 'verify') {
        return { back: () => u({ subStep: 'instructions' }), showExtraLinks: true };
      }
      return {
        back: () => u({ currentStep: 1, subStep: 'dns' }),
        next: () => u({ status: 'completed' }),
        nextLabel: 'Finalize setup',
      };
    }
  } else {
    const s = signalsState;
    const u = onUpdateSignals;
    if (s.currentStep === 0) {
      return {
        next: () => u({ currentStep: 1, subStep: 'pipeline', maxStepReached: Math.max(s.maxStepReached, 1) }),
        nextLabel: 'Next',
      };
    }
    if (s.currentStep === 1) {
      return {
        back: () => u({ currentStep: 0, subStep: 'info' }),
        next: () => u({ currentStep: 2, subStep: 'domain', maxStepReached: Math.max(s.maxStepReached, 2) }),
        nextLabel: 'Next',
      };
    }
    if (s.currentStep === 2) {
      if (s.subStep === 'verify') {
        return { back: () => u({ subStep: 'domain' }), showExtraLinks: true };
      }
      return {
        back: () => u({ currentStep: 1, subStep: 'pipeline' }),
        next: () => u({ subStep: 'verify' }),
        nextLabel: 'Next',
      };
    }
  }
  return {};
}

// ------------------------------------------------------------
// SetupWizard
// ------------------------------------------------------------

export function SetupWizard({
  type,
  sgtmState,
  signalsState,
  onClose,
  onUpdateSGTM,
  onUpdateSignals,
}: SetupWizardProps) {
  const isSGTM = type === 'sgtm';
  const state = isSGTM ? sgtmState : signalsState;
  const currentStep = state.currentStep;

  const sgtmSteps = ['Setup your container', 'Create your custom domain', 'Send your first request'];
  const signalsSteps = ['Gateway Info', 'Pipeline & Connection', 'Domain & Verification'];
  const steps = isSGTM ? sgtmSteps : signalsSteps;

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const nav = getNavConfig(type, sgtmState, signalsState, onUpdateSGTM, onUpdateSignals);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentStep]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 16 }}
        className="relative w-full max-w-6xl bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal header */}
        <div className="px-8 py-5 border-b border-gray-100 flex justify-between items-center bg-white shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center">
              {isSGTM ? <Box className="w-5 h-5 text-gray-700" /> : <Share2 className="w-5 h-5 text-gray-700" />}
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                {isSGTM ? 'Server Google Tag Manager Setup' : 'Meta Conversions API Gateway Setup'}
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Follow the steps to set up your server-side tracking infrastructure
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors text-gray-400 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: left sidebar + right content (scroll areas only) */}
        <div className="flex flex-1 min-h-0 overflow-hidden">

          {/* LEFT SIDEBAR — step nav only */}
          <div className="w-64 border-r border-gray-100 bg-gray-50 overflow-y-auto shrink-0">
            <nav className="px-6 py-8 space-y-5">
              {steps.map((step, idx) => {
                const isCompleted = idx < state.maxStepReached;
                const isActive = idx === currentStep;
                const isPending = idx > state.maxStepReached;

                return (
                  <button
                    key={idx}
                    onClick={() => {
                      if (!isPending) {
                        if (isSGTM) onUpdateSGTM({ currentStep: idx });
                        else onUpdateSignals({ currentStep: idx });
                      }
                    }}
                    disabled={isPending}
                    className={cn(
                      'flex items-center gap-3 w-full text-left transition-all group',
                      isPending ? 'cursor-not-allowed opacity-35' : 'cursor-pointer',
                      isCompleted && !isActive && 'opacity-40'
                    )}
                  >
                    <div className="shrink-0">
                      {isCompleted ? (
                        <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                        </div>
                      ) : isActive ? (
                        <div className="w-6 h-6 rounded-full bg-gray-900 flex items-center justify-center text-white text-[10px] font-semibold">
                          {idx + 1}
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-white border border-gray-300 flex items-center justify-center text-gray-400 text-[10px] font-semibold group-hover:border-gray-400 transition-colors">
                          {idx + 1}
                        </div>
                      )}
                    </div>
                    <span
                      className={cn(
                        'text-sm transition-colors',
                        isActive
                          ? 'text-gray-900 font-semibold'
                          : isCompleted
                          ? 'text-gray-500'
                          : 'text-gray-400 group-hover:text-gray-600'
                      )}
                    >
                      {step}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* RIGHT — scrollable content only */}
          <div ref={scrollContainerRef} className="flex-1 overflow-y-auto bg-white px-10 pt-8">
            <div className="max-w-3xl mx-auto pb-8">
              {isSGTM ? (
                <SGTMStepContent state={sgtmState} onUpdate={onUpdateSGTM} />
              ) : (
                <SignalsStepContent state={signalsState} onUpdate={onUpdateSignals} />
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM STRIP — single border-t spans full width, guarantees divider alignment */}
        <div className="shrink-0 flex border-t border-gray-100">
          {/* Left: need help */}
          <div className="w-64 border-r border-gray-100 bg-gray-50 px-6 py-4 shrink-0 flex items-center">
            <p className="text-xs text-gray-400">
              Need help?{' '}
              <a href="#" className="text-gray-600 font-medium hover:text-gray-900 transition-colors underline-offset-2 hover:underline">
                Contact us
              </a>
            </p>
          </div>
          {/* Right: nav buttons */}
          <div className="flex-1 bg-white px-10 py-4 flex items-center justify-between">
            <div>
              {nav.back && (
                <button
                  onClick={nav.back}
                  className="text-sm text-gray-500 font-medium hover:text-gray-900 transition-colors"
                >
                  ← Back
                </button>
              )}
            </div>
            <div className="flex items-center gap-5">
              {nav.showExtraLinks && (
                <>
                  <button className="text-xs text-gray-400 font-medium hover:text-gray-600 transition-colors">Video instructions</button>
                  <button className="text-xs text-gray-400 font-medium hover:text-gray-600 transition-colors">Contact us</button>
                </>
              )}
              {nav.next && (
                <button
                  onClick={nav.next}
                  className="bg-gray-900 text-white px-8 py-2.5 rounded-md text-sm font-medium hover:bg-black transition-colors"
                >
                  {nav.nextLabel}
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ------------------------------------------------------------
// Shared helpers
// ------------------------------------------------------------

function VideoPlaceholder({ title }: { title: string }) {
  return (
    <div className="w-72 rounded-lg border border-gray-200 overflow-hidden cursor-pointer hover:border-gray-300 transition-colors group bg-gray-50">
      <div className="aspect-video bg-gray-100 flex items-center justify-center">
        <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500 group-hover:scale-105 transition-transform">
          <Play className="w-4 h-4 fill-current ml-0.5" />
        </div>
      </div>
      <div className="px-3 py-2 border-t border-gray-100">
        <p className="text-xs text-gray-500 font-medium">{title}</p>
      </div>
    </div>
  );
}

/** Consistent callout/note box used throughout the wizard. */
function Callout({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'blue' }) {
  if (variant === 'blue') {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-700 leading-relaxed">{children}</p>
      </div>
    );
  }
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-start gap-3">
      <Info className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
      <p className="text-sm text-gray-500 leading-relaxed">{children}</p>
    </div>
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className={cn(
        'flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors shrink-0',
        copied ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
      )}
    >
      {copied ? (
        <><CheckCircle2 className="w-3 h-3" /> Copied</>
      ) : (
        <><Copy className="w-3 h-3" /> Copy</>
      )}
    </button>
  );
}

function ConfettiBurst() {
  const [particles] = useState(() =>
    Array.from({ length: 45 }, (_, i) => ({
      id: i,
      x: 10 + Math.random() * 80,
      color: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#8b5cf6'][Math.floor(Math.random() * 7)],
      delay: Math.random() * 0.6,
      duration: 1.0 + Math.random() * 0.8,
      size: 5 + Math.random() * 6,
      rotate: Math.random() > 0.5 ? 420 : -420,
      isCircle: Math.random() > 0.4,
    }))
  );

  return (
    <div className="fixed inset-0 z-[60] pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 1, y: -20, rotate: 0 }}
          animate={{ opacity: 0, y: '110vh', rotate: p.rotate }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn' }}
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            top: 0,
            width: p.size,
            height: p.size,
            borderRadius: p.isCircle ? '50%' : '2px',
            background: p.color,
          }}
        />
      ))}
    </div>
  );
}

// ------------------------------------------------------------
// sGTM step content
// ------------------------------------------------------------

function SGTMStepContent({ state, onUpdate }: { state: SGTMState; onUpdate: (s: Partial<SGTMState>) => void }) {
  const { currentStep, subStep } = state;
  const [showEmailDraft, setShowEmailDraft] = useState(false);

  if (currentStep === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-1">Set up your container</h3>
          <p className="text-sm text-gray-500">Connect your Google Tag Manager server container to our infrastructure.</p>
        </div>

        <div className="space-y-6">
          <ol className="space-y-3 text-sm text-gray-600 list-decimal list-inside leading-relaxed">
            <li>Go to <span className="text-gray-900 font-medium">tagmanager.google.com</span> and create or open your GTM account.</li>
            <li>Create a new container — select <span className="font-semibold text-gray-900">"Server"</span> as the container type.</li>
            <li>Go to: <span className="font-semibold text-gray-900">Admin → Container Settings → Set up tagging server → Manually provision tagging server</span>.</li>
            <li>Copy the Container Config string (looks like <span className="font-mono text-xs bg-gray-100 px-1 rounded">aWQ9R1RNLVBWQ...</span>) and paste it below.</li>
          </ol>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Container Config String</label>
            <input
              type="text"
              value={state.containerConfig}
              onChange={(e) => onUpdate({ containerConfig: e.target.value })}
              placeholder="Paste your container config string here (e.g., aWQ9R1RNLVBWQ...)"
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all placeholder:text-gray-300"
            />
          </div>

          <VideoPlaceholder title="How to get your Container Config" />
        </div>
      </div>
    );
  }

  if (currentStep === 1) {
    return (
      <div className="space-y-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h3 className="text-xl font-semibold text-gray-900">Configure your custom domain</h3>
            <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs font-bold rounded-md uppercase tracking-wider">
              {subStep === 'domain' ? '1/2' : '2/2'}
            </span>
            {subStep === 'dns' && (
              <span className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium',
                state.maxStepReached > 1 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
              )}>
                <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', state.maxStepReached > 1 ? 'bg-green-500' : 'bg-orange-400 animate-pulse')} />
                {state.maxStepReached > 1 ? 'DNS Confirmed' : 'Awaiting DNS'}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500">
            {subStep === 'domain'
              ? 'Custom domains allow you to proxy gtm.js and tracking events through your own domain.'
              : 'Add these DNS records at your domain provider to point your subdomain to Usercentrics infrastructure.'}
          </p>
        </div>

        {subStep === 'domain' ? (
          <div className="space-y-6">
            <ol className="space-y-3 text-sm text-gray-600 list-decimal list-inside leading-relaxed">
              <li>Enter your root domain — e.g. <span className="font-medium text-gray-900">example.com</span>.</li>
              <li>Enter a dedicated subdomain — e.g. <span className="font-medium text-gray-900">tagging</span> (resulting in tagging.example.com).</li>
              <li>Click Next — we'll generate the DNS records you need.</li>
            </ol>

            <Callout variant="blue">
              <strong>Example:</strong> If your website is www.example.com, use tagging.example.com for your server container.
            </Callout>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Domain</label>
                <input
                  type="text"
                  value={state.domain}
                  onChange={(e) => onUpdate({ domain: e.target.value })}
                  placeholder="example.com"
                  className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all"
                />
                <p className="text-xs text-gray-400">Do not use <span className="font-medium">www</span></p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Subdomain</label>
                <input
                  type="text"
                  value={state.subdomain}
                  onChange={(e) => onUpdate({ subdomain: e.target.value })}
                  placeholder="tagging"
                  className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>

            <VideoPlaceholder title="How to configure your custom domain" />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="border border-gray-100 rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500">Type</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500">Host</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500">Value</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <tr>
                      <td className="px-4 py-3.5 text-xs font-bold text-gray-900">A</td>
                      <td className="px-4 py-3.5 text-xs text-gray-500">{state.subdomain || '[subdomain]'}.{state.domain || 'example.com'}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-gray-700">34.107.164.5</td>
                      <td className="px-4 py-3.5 text-right"><CopyButton value="34.107.164.5" /></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                DNS changes can take up to 72 hours to propagate. Most often this happens within a few hours.
              </p>
            </div>

            <ol className="space-y-2 text-sm text-gray-600 list-decimal list-inside leading-relaxed">
              <li>Log in to your <strong className="text-gray-900 font-semibold">domain provider</strong> (<strong className="text-gray-900 font-semibold">GoDaddy</strong>, <strong className="text-gray-900 font-semibold">Namecheap</strong>, <strong className="text-gray-900 font-semibold">Cloudflare</strong>, etc.).</li>
              <li>Navigate to <strong className="text-gray-900 font-semibold">DNS management</strong> settings.</li>
              <li>Add the record — copy the <strong className="text-gray-900 font-semibold">Host</strong> and <strong className="text-gray-900 font-semibold">Value</strong> exactly as shown.</li>
              <li>Save your changes.</li>
            </ol>

            <div className="bg-gray-50 border border-gray-100 p-5 rounded-lg space-y-3">
              <p className="text-sm text-gray-500 leading-relaxed">
                Can't edit DNS yourself? We've drafted an email to your IT team.
              </p>
              <button
                onClick={() => setShowEmailDraft(!showEmailDraft)}
                className="text-gray-700 font-semibold text-sm hover:text-gray-900 transition-colors"
              >
                {showEmailDraft ? 'Hide email draft ↑' : 'Show email draft →'}
              </button>

              <AnimatePresence>
                {showEmailDraft && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 rounded-lg border border-gray-200 bg-white overflow-hidden">
                      <div className="px-4 pt-4 pb-3 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex items-baseline gap-2.5">
                              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider shrink-0 w-14">To</span>
                              <span className="text-xs text-gray-600">IT Team</span>
                            </div>
                            <div className="flex items-baseline gap-2.5">
                              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider shrink-0 w-14">Subject</span>
                              <span className="text-xs font-semibold text-gray-800">DNS Record Update for Server-side Tagging</span>
                            </div>
                          </div>
                          <CopyButton value={`Subject: DNS Record Update for Server-side Tagging\n\nHi IT Team,\n\nPlease add the following DNS record to ${state.domain || '[domain]'}:\n\nType: A\nHost: ${state.subdomain || '[subdomain]'}.${state.domain || '[domain]'}\nValue: 34.107.164.5\n\nThanks!`} />
                        </div>
                        <div className="border-t border-gray-100" />
                        <div className="space-y-2.5 text-xs text-gray-600 leading-relaxed">
                          <p>Hi IT Team,</p>
                          <p>Please add the following DNS record to <span className="font-semibold text-gray-800">{state.domain || '[domain]'}</span>:</p>
                          <div className="bg-gray-50 rounded-md border border-gray-100 px-3 py-2.5 font-mono text-xs space-y-1">
                            <div className="flex gap-3">
                              <span className="text-gray-400 w-10 shrink-0">Type</span>
                              <span className="text-gray-800 font-semibold">A</span>
                            </div>
                            <div className="flex gap-3">
                              <span className="text-gray-400 w-10 shrink-0">Host</span>
                              <span className="text-gray-800 break-all">{state.subdomain || '[subdomain]'}.{state.domain || '[domain]'}</span>
                            </div>
                            <div className="flex gap-3">
                              <span className="text-gray-400 w-10 shrink-0">Value</span>
                              <span className="text-gray-800">34.107.164.5</span>
                            </div>
                          </div>
                          <p>Thanks!</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <VideoPlaceholder title="How to configure DNS records" />
          </div>
        )}
      </div>
    );
  }

  if (currentStep === 2) {
    if (subStep === 'verify') {
      return (
        <VerificationStep
          type="sgtm"
          onComplete={() => onUpdate({ status: 'completed' })}
        />
      );
    }

    return <SGTMStep2Congrats state={state} onUpdate={onUpdate} />;
  }

  return null;
}

function SGTMStep2Congrats({ state, onUpdate }: { state: SGTMState; onUpdate: (s: Partial<SGTMState>) => void }) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (!confettiHasPlayed) {
      confettiHasPlayed = true;
      setShowConfetti(true);
    }
  }, []);

  return (
    <div className="space-y-8">
      {showConfetti && <ConfettiBurst />}

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center text-green-600 shrink-0">
            <PartyPopper className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900">Congratulations! Your container is ready</h3>
        </div>
        <p className="text-sm text-gray-500 leading-relaxed">
          Your tagging container is deployed. Watch the video to connect your GTM containers and start sending events, or finalize setup now and return to this step later.
        </p>
      </motion.div>

      <div className="grid grid-cols-2 gap-5">
        {[
          { icon: Monitor, title: 'Client-side GTM', desc: 'Configure your web container to send data to your new server endpoint.' },
          { icon: Server, title: 'Server-side GTM', desc: 'Finalize your server-side tags, triggers, and clients to process incoming data.' },
        ].map((item) => (
          <div key={item.title} className="bg-gray-50 border border-gray-100 rounded-lg p-5 space-y-3 hover:border-gray-200 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-white border border-gray-100 flex items-center justify-center text-gray-600 shadow-sm">
                <item.icon className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-semibold text-gray-900">{item.title}</h4>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
            <button className="flex items-center gap-1.5 text-gray-700 text-xs font-semibold hover:gap-2.5 transition-all">
              Configure now <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      <Callout variant="blue">
        Watch the video below to learn how to connect your GTM containers and send your first request. Or <strong>finalize setup now</strong> and come back later — your container will be marked active once it receives its first request. Requests may take up to 24 hours to appear in your metrics.
      </Callout>

      <VideoPlaceholder title="How to connect your GTM containers" />
    </div>
  );
}

// ------------------------------------------------------------
// Signals step content
// ------------------------------------------------------------

function SignalsStepContent({ state, onUpdate }: { state: SignalsState; onUpdate: (s: Partial<SignalsState>) => void }) {
  const { currentStep, subStep } = state;

  if (currentStep === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-1">Gateway Info</h3>
          <p className="text-sm text-gray-500">Provide basic information for your new Meta Conversions API Gateway.</p>
        </div>

        <div className="max-w-md space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Gateway Name</label>
            <input
              type="text"
              value={state.gatewayName}
              onChange={(e) => onUpdate({ gatewayName: e.target.value })}
              placeholder="e.g. Meta Production Gateway"
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-gray-700">Hosting Location</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'europe', label: 'Europe', sub: 'Frankfurt, Germany' },
                { id: 'north-america', label: 'North America', sub: 'Iowa, USA' },
              ].map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => onUpdate({ location: loc.id as 'europe' | 'north-america' })}
                  className={cn(
                    'p-4 rounded-md border text-left transition-all',
                    state.location === loc.id
                      ? 'border-gray-900 bg-gray-50 ring-1 ring-gray-300'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  )}
                >
                  <p className="text-sm font-semibold text-gray-900">{loc.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{loc.sub}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 1) {
    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-1">Pipeline & Connection</h3>
          <p className="text-sm text-gray-500">Connect your Meta pixel and CAPI access token to start sending data.</p>
        </div>

        <div className="max-w-md space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Pixel ID</label>
            <input
              type="text"
              value={state.pixelId}
              onChange={(e) => onUpdate({ pixelId: e.target.value })}
              placeholder="Enter your Meta Pixel ID"
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Access Token</label>
            <textarea
              value={state.accessToken}
              onChange={(e) => onUpdate({ accessToken: e.target.value })}
              placeholder="Paste your Meta CAPI Access Token"
              rows={4}
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all resize-none"
            />
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 2) {
    if (subStep === 'verify') {
      return (
        <VerificationStep
          type="signals"
          onComplete={() => onUpdate({ status: 'completed' })}
        />
      );
    }

    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-1">Domain Configuration</h3>
          <p className="text-sm text-gray-500">Configure your custom domain for the Signals Gateway.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 max-w-md">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Domain</label>
            <input
              type="text"
              value={state.domain}
              onChange={(e) => onUpdate({ domain: e.target.value })}
              placeholder="example.com"
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Subdomain</label>
            <input
              type="text"
              value={state.subdomain}
              onChange={(e) => onUpdate({ subdomain: e.target.value })}
              placeholder="signals"
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>
      </div>
    );
  }

  return null;
}

// ------------------------------------------------------------
// Verification step
// ------------------------------------------------------------

function VerificationStep({
  type,
  onComplete,
}: {
  type: 'sgtm' | 'signals';
  onComplete: () => void;
}) {
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsVerifying(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  if (isVerifying) {
    return (
      <div>
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-1">Verification</h3>
          <p className="text-sm text-gray-500">
            {type === 'sgtm'
              ? 'Connect your GTM containers to start sending data.'
              : 'Your gateway is configured. Verifying connection...'}
          </p>
        </div>

        <div className="py-14 flex flex-col items-center justify-center space-y-5">
          <Loader2 className="w-14 h-14 text-blue-600 animate-spin" />
          <div className="text-center">
            <p className="text-base font-semibold text-gray-900 mb-1">Listening for events...</p>
            <p className="text-sm text-gray-400 max-w-xs mx-auto leading-relaxed">
              {type === 'sgtm'
                ? "Make sure you've published both GTM containers, then visit your website to trigger page views."
                : 'Visit your website to trigger a conversion event.'}
            </p>
          </div>
        </div>

        {type === 'sgtm' && (
          <div className="grid grid-cols-3 gap-4">
            {[
              { title: 'GTM Preview Mode', desc: 'Open server-side GTM → Preview. Console should show GA4 client claiming incoming request.' },
              { title: 'Client-side Preview', desc: 'Open client-side GTM → Preview. Trigger a page view. Verify Google tag fires.' },
              { title: 'Browser Network Tab', desc: 'Open Developer Tools → Network. Filter for collect. Requests should go to your domain.' },
            ].map((check, idx) => (
              <div key={idx} className="p-4 rounded-md border border-gray-100 bg-gray-50 space-y-1.5">
                <p className="text-xs font-semibold text-gray-900">Check {idx + 1} — {check.title}</p>
                <p className="text-[11px] text-gray-400 leading-relaxed">{check.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center text-center space-y-6 py-16"
    >
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <div className="space-y-1.5">
        <h3 className="text-2xl font-semibold text-gray-900">
          {type === 'sgtm' ? 'Your server-side tracking is live!' : 'Meta Signals Gateway is live!'}
        </h3>
        <p className="text-sm text-gray-500">Events are flowing through your server container. Setup complete.</p>
      </div>

      <div className="w-full max-w-sm bg-green-50 border border-green-100 rounded-lg p-5 text-left space-y-3">
        <p className="text-xs font-semibold text-green-700 uppercase tracking-wider">What's active</p>
        <ul className="space-y-2">
          {(type === 'sgtm'
            ? ['Server container provisioned', 'Custom domain configured', 'DNS records verified', 'GTM containers connected', 'Events flowing to server']
            : ['Gateway provisioned', 'Meta Pixel connected', 'Access token verified', 'Custom domain configured', 'Events flowing to Meta CAPI']
          ).map((item) => (
            <li key={item} className="flex items-center gap-2 text-xs text-green-700">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <button
        onClick={onComplete}
        className="bg-gray-900 text-white px-8 py-3 rounded-md text-sm font-medium hover:bg-black transition-colors"
      >
        {type === 'sgtm' ? 'View container' : 'View gateway'}
      </button>
    </motion.div>
  );
}
