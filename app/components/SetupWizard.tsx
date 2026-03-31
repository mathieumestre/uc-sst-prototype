'use client';

import {
  X, Check, CheckCircle2, Play, Copy, ArrowRight, Box, Share2,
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
        nextLabel: 'Next',
      };
    }
    if (s.currentStep === 2) {
      return {
        back: () => u({ currentStep: 1, subStep: 'dns' }),
        next: () => u({ status: 'completed' }),
        nextLabel: 'Finalize setup',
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

  const sgtmSteps = ['Setup your container', 'Create your custom domain', 'Configure your GTM container'];
  const signalsSteps = ['Gateway Info', 'Custom Domain', 'Finalize Setup'];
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
        className="relative w-full max-w-6xl bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[90vh] min-h-[600px]"
      >
        {/* Modal header */}
        <div className="px-8 py-5 border-b border-gray-100 flex justify-between items-center bg-white shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center">
              {isSGTM ? <Box className="w-5 h-5 text-gray-700" /> : <Share2 className="w-5 h-5 text-gray-700" />}
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                {isSGTM ? 'Server Google Tag Manager Setup' : 'Meta Signals Gateway Setup'}
              </h2>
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
                          <Check className="w-3.5 h-3.5 text-green-600" strokeWidth={2.5} />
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

function VideoPlaceholder({ title }: { title?: string }) {
  return (
    <div className="w-full rounded-lg border border-gray-200 overflow-hidden cursor-pointer hover:border-gray-300 transition-colors group bg-gray-50">
      <div className="aspect-video bg-gray-100 flex items-center justify-center">
        <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500 group-hover:scale-105 transition-transform">
          <Play className="w-4 h-4 fill-current ml-0.5" />
        </div>
      </div>
      {title && (
        <div className="px-3 py-2 border-t border-gray-100">
          <p className="text-xs text-gray-500 font-medium">{title}</p>
        </div>
      )}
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

function CopyButton({ value, iconOnly = false, className }: { value: string; iconOnly?: boolean; className?: string }) {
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
        'flex items-center gap-1.5 rounded-md transition-colors shrink-0',
        iconOnly
          ? 'p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100'
          : 'px-2 py-1 text-[10px] font-bold uppercase tracking-wider',
        !iconOnly && (copied ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'),
        className
      )}
    >
      {copied ? (
        iconOnly ? <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> : <><CheckCircle2 className="w-3 h-3" /> Copied</>
      ) : (
        iconOnly ? <Copy className="w-3.5 h-3.5" /> : <><Copy className="w-3 h-3" /> Copy</>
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
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">Container name</label>
              <span className="text-xs text-gray-400">Required</span>
            </div>
            <input
              type="text"
              value={state.containerName}
              onChange={(e) => onUpdate({ containerName: e.target.value })}
              placeholder="e.g. Production Container"
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all placeholder:text-gray-300"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">Container Config String</label>
              <span className="text-xs text-gray-400">Required</span>
            </div>
            <input
              type="text"
              value={state.containerConfig}
              onChange={(e) => onUpdate({ containerConfig: e.target.value })}
              placeholder="Paste your container config string here (e.g., aWQ9R1RNLVBWQ...)"
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all placeholder:text-gray-300"
            />
          </div>

          <div className="w-72"><VideoPlaceholder title="How to get your Container Config" /></div>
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
                'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium',
                state.maxStepReached > 1 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
              )}>
                  {state.maxStepReached > 1 ? 'DNS Confirmed' : 'DNS setup pending'}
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

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-700">Domain</label>
                    <span className="text-xs text-gray-400">Required</span>
                  </div>
                  <input
                    type="text"
                    value={state.domain}
                    onChange={(e) => onUpdate({ domain: e.target.value })}
                    placeholder="example.com"
                    className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-700">Subdomain</label>
                    <span className="text-xs text-gray-400">Required</span>
                  </div>
                  <input
                    type="text"
                    value={state.subdomain}
                    onChange={(e) => onUpdate({ subdomain: e.target.value })}
                    placeholder="tagging"
                    className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-400">e.g. if your domain is <span className="font-medium text-gray-500">example.com</span>, your subdomain could be <span className="font-medium text-gray-500">tagging.example.com</span> — do not use <span className="font-medium text-gray-500">www</span></p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-gray-700">Server location</label>
                <span className="text-xs text-gray-400">Required</span>
              </div>
              <select
                defaultValue="europe-frankfurt"
                className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all bg-white appearance-none"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center' }}
              >
                <option value="europe-frankfurt">Europe (Frankfurt)</option>
                <option value="us" disabled>United States (coming soon)</option>
              </select>
            </div>

            <div className="w-72"><VideoPlaceholder title="How to configure your custom domain" /></div>
          </div>
        ) : (
          <div className="space-y-6">
            <ol className="space-y-2 text-sm text-gray-600 list-decimal list-inside leading-relaxed">
              <li>Log in to your <strong className="text-gray-900 font-semibold">domain provider</strong> (<strong className="text-gray-900 font-semibold">GoDaddy</strong>, <strong className="text-gray-900 font-semibold">Namecheap</strong>, <strong className="text-gray-900 font-semibold">Cloudflare</strong>, etc.).</li>
              <li>Navigate to <strong className="text-gray-900 font-semibold">DNS management</strong> settings.</li>
              <li>Add the record — copy the <strong className="text-gray-900 font-semibold">Host</strong> and <strong className="text-gray-900 font-semibold">Value</strong> exactly as shown, then save your changes.</li>
            </ol>

            <div className="space-y-2">
              <div className="border border-gray-100 rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500">Type</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500">Host</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <tr>
                      <td className="px-4 py-3.5 text-xs font-bold text-gray-900">A</td>
                      <td className="px-4 py-3.5 text-xs text-gray-500">
                        <span className="flex items-center gap-2">
                          {state.subdomain || '[subdomain]'}.{state.domain || 'example.com'}
                          <CopyButton value={`${state.subdomain || '[subdomain]'}.${state.domain || 'example.com'}`} iconOnly />
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-gray-700">
                        <span className="flex items-center gap-2">
                          34.107.164.5
                          <CopyButton value="34.107.164.5" iconOnly />
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                DNS changes can take up to 72 hours to go live — usually faster. You can continue setup now, but your tracking won't be active until the record is confirmed.
              </p>
            </div>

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
                      <div className="relative px-4 pt-4 pb-4 space-y-2.5 text-xs text-gray-600 leading-relaxed">
                        <CopyButton
                          value={`Hi IT Team,\n\nPlease add the following DNS record to ${state.domain || '[domain]'}:\n\nType: A\nHost: ${state.subdomain || '[subdomain]'}.${state.domain || '[domain]'}\nValue: 34.107.164.5\n\nThanks!`}
                          iconOnly
                          className="absolute top-3 right-3"
                        />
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
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="w-72"><VideoPlaceholder title="How to configure DNS records" /></div>
          </div>
        )}
      </div>
    );
  }

  if (currentStep === 2) {
    return <SGTMGTMContainersStep state={state} />;
  }

  return null;
}

function SGTMGTMContainersStep({ state }: { state: SGTMState }) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (!confettiHasPlayed) {
      confettiHasPlayed = true;
      setShowConfetti(true);
    }
  }, []);

  return (
    <div className="space-y-5">
      {showConfetti && <ConfettiBurst />}

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1.5">
          <div className="w-10 h-10 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center text-green-600 shrink-0">
            <PartyPopper className="w-4.5 h-4.5" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900">Congratulations! Your container is ready</h3>
        </div>
        <p className="text-sm text-gray-500 leading-relaxed">Your tagging container is deployed and ready to receive data. Watch the videos below to connect your GTM containers — or skip this for now and complete it any time from your container page.</p>
      </motion.div>

      <h4 className="text-base font-semibold text-gray-900">Connect your GTM containers</h4>

      {/* Side-by-side video thumbnails */}
      <div className="flex gap-4">
        <div className="w-72 shrink-0"><VideoPlaceholder title="How to configure your web container" /></div>
        <div className="w-72 shrink-0"><VideoPlaceholder title="How to configure your server container" /></div>
      </div>

      <a
        href="https://usercentrics.com/docs/sst/sgtm/get-started/"
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-gray-400 hover:text-gray-700 transition-colors"
      >
        Need more detail? View the full GTM setup guide →
      </a>
    </div>
  );
}

// ------------------------------------------------------------
// Signals step content
// ------------------------------------------------------------

function SignalsStepContent({ state, onUpdate }: { state: SignalsState; onUpdate: (s: Partial<SignalsState>) => void }) {
  const { currentStep, subStep } = state;
  const [showEmailDraft, setShowEmailDraft] = useState(false);

  if (currentStep === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-1">Gateway Info</h3>
          <p className="text-sm text-gray-500">Set up your Signals Gateway and connect it to your Meta pixel.</p>
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">Gateway name</label>
              <span className="text-xs text-gray-400">Required</span>
            </div>
            <input
              type="text"
              value={state.gatewayName}
              onChange={(e) => onUpdate({ gatewayName: e.target.value })}
              placeholder="My Gateway"
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all placeholder:text-gray-300"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">Email for gateway settings</label>
              <span className="text-xs text-gray-400">Required</span>
            </div>
            <input
              type="email"
              value={state.email}
              onChange={(e) => onUpdate({ email: e.target.value })}
              placeholder="email@example.com"
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all placeholder:text-gray-300"
            />
            <p className="text-xs text-gray-400 leading-relaxed">
              Enter the email address you want to use to manage your gateway. It doesn&apos;t need to match your Usercentrics account email.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">Server location</label>
              <span className="text-xs text-gray-400">Required</span>
            </div>
            <select
              defaultValue="europe-frankfurt"
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all bg-white appearance-none"
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center' }}
            >
              <option value="europe-frankfurt">Europe (Frankfurt)</option>
              <option value="us" disabled>United States (coming soon)</option>
            </select>
          </div>
        </div>

        <div className="border-t border-gray-100" />

        <div className="space-y-5">
          <div>
            <h4 className="text-base font-semibold text-gray-900 mb-1">Meta Pixel ID</h4>
            <p className="text-sm text-gray-500 leading-relaxed">Your Pixel ID tells the gateway which Meta pixel should receive conversion events.</p>
          </div>
          <ol className="space-y-2 text-sm text-gray-600 list-decimal list-inside leading-relaxed">
            <li>Go to <strong className="font-semibold text-gray-900">Meta Events Manager</strong> at events.business.facebook.com.</li>
            <li>Select your pixel from the <strong className="font-semibold text-gray-900">Data Sources</strong> list on the left.</li>
            <li>Copy the <strong className="font-semibold text-gray-900">Pixel ID</strong> shown at the top of the overview page.</li>
          </ol>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">Pixel ID</label>
              <span className="text-xs text-gray-400">Required</span>
            </div>
            <input
              type="text"
              value={state.pixelId}
              onChange={(e) => onUpdate({ pixelId: e.target.value })}
              placeholder="e.g. 1234567890"
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all placeholder:text-gray-300"
            />
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <h4 className="text-base font-semibold text-gray-900 mb-1">CAPI Access Token</h4>
            <p className="text-sm text-gray-500 leading-relaxed">Your access token authorizes the gateway to send events to Meta on your behalf via the Conversions API.</p>
          </div>
          <ol className="space-y-2 text-sm text-gray-600 list-decimal list-inside leading-relaxed">
            <li>In Meta Events Manager, select your pixel from <strong className="font-semibold text-gray-900">Data Sources</strong>.</li>
            <li>Go to <strong className="font-semibold text-gray-900">Settings → Conversions API</strong>.</li>
            <li>Under <strong className="font-semibold text-gray-900">Access token</strong>, click <strong className="font-semibold text-gray-900">Generate access token</strong> and copy it.</li>
          </ol>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">Access token</label>
              <span className="text-xs text-gray-400">Required</span>
            </div>
            <input
              type="text"
              value={state.accessToken}
              onChange={(e) => onUpdate({ accessToken: e.target.value })}
              placeholder="Paste your CAPI access token"
              className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all placeholder:text-gray-300"
            />
          </div>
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
                'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium',
                state.maxStepReached > 1 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
              )}>
                {state.maxStepReached > 1 ? 'DNS Confirmed' : 'DNS setup pending'}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500">
            {subStep === 'domain'
              ? 'A custom domain routes events through your own branded subdomain for better data quality and trust.'
              : 'Add these DNS records at your domain provider to point your subdomain to Usercentrics infrastructure.'}
          </p>
        </div>

        {subStep === 'domain' ? (
          <div className="space-y-6">
            <ol className="space-y-3 text-sm text-gray-600 list-decimal list-inside leading-relaxed">
              <li>Enter your root domain — e.g. <span className="font-medium text-gray-900">example.com</span>.</li>
              <li>Enter a dedicated subdomain — e.g. <span className="font-medium text-gray-900">gateway</span> (resulting in gateway.example.com).</li>
              <li>Click Next — we&apos;ll generate the DNS records you need.</li>
            </ol>
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-700">Domain</label>
                    <span className="text-xs text-gray-400">Required</span>
                  </div>
                  <input
                    type="text"
                    value={state.domain}
                    onChange={(e) => onUpdate({ domain: e.target.value })}
                    placeholder="example.com"
                    className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-700">Subdomain</label>
                    <span className="text-xs text-gray-400">Required</span>
                  </div>
                  <input
                    type="text"
                    value={state.subdomain}
                    onChange={(e) => onUpdate({ subdomain: e.target.value })}
                    placeholder="gateway"
                    className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:ring-2 focus:ring-gray-300 focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-400">e.g. if your domain is <span className="font-medium text-gray-500">example.com</span>, your subdomain could be <span className="font-medium text-gray-500">gateway.example.com</span> — do not use <span className="font-medium text-gray-500">www</span></p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <ol className="space-y-2 text-sm text-gray-600 list-decimal list-inside leading-relaxed">
              <li>Log in to your <strong className="text-gray-900 font-semibold">domain provider</strong> (<strong className="text-gray-900 font-semibold">GoDaddy</strong>, <strong className="text-gray-900 font-semibold">Namecheap</strong>, <strong className="text-gray-900 font-semibold">Cloudflare</strong>, etc.).</li>
              <li>Navigate to <strong className="text-gray-900 font-semibold">DNS management</strong> settings.</li>
              <li>Add the record — copy the <strong className="text-gray-900 font-semibold">Host</strong> and <strong className="text-gray-900 font-semibold">Value</strong> exactly as shown, then save your changes.</li>
            </ol>

            <div className="space-y-2">
              <div className="border border-gray-100 rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500">Type</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500">Host</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <tr>
                      <td className="px-4 py-3.5 text-xs font-bold text-gray-900">CNAME</td>
                      <td className="px-4 py-3.5 text-xs text-gray-500">
                        <span className="flex items-center gap-2">
                          {state.subdomain || '[subdomain]'}.{state.domain || 'example.com'}
                          <CopyButton value={`${state.subdomain || '[subdomain]'}.${state.domain || 'example.com'}`} iconOnly />
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-gray-700">
                        <span className="flex items-center gap-2">
                          signals.usercentrics.eu
                          <CopyButton value="signals.usercentrics.eu" iconOnly />
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                DNS changes can take up to 72 hours to go live — usually faster. You can continue setup now, but your tracking won&apos;t be active until the record is confirmed.
              </p>
            </div>

            <div className="bg-gray-50 border border-gray-100 p-5 rounded-lg space-y-3">
              <p className="text-sm text-gray-500 leading-relaxed">
                Can&apos;t edit DNS yourself? We&apos;ve drafted an email to your IT team.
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
                      <div className="relative px-4 pt-4 pb-4 space-y-2.5 text-xs text-gray-600 leading-relaxed">
                        <CopyButton
                          value={`Hi IT Team,\n\nPlease add the following DNS record to ${state.domain || '[domain]'}:\n\nType: CNAME\nHost: ${state.subdomain || '[subdomain]'}.${state.domain || '[domain]'}\nValue: signals.usercentrics.eu\n\nThanks!`}
                          iconOnly
                          className="absolute top-3 right-3"
                        />
                        <p>Hi IT Team,</p>
                        <p>Please add the following DNS record to <span className="font-semibold text-gray-800">{state.domain || '[domain]'}</span>:</p>
                        <div className="bg-gray-50 rounded-md border border-gray-100 px-3 py-2.5 font-mono text-xs space-y-1">
                          <div className="flex gap-3">
                            <span className="text-gray-400 w-10 shrink-0">Type</span>
                            <span className="text-gray-800 font-semibold">CNAME</span>
                          </div>
                          <div className="flex gap-3">
                            <span className="text-gray-400 w-10 shrink-0">Host</span>
                            <span className="text-gray-800 break-all">{state.subdomain || '[subdomain]'}.{state.domain || '[domain]'}</span>
                          </div>
                          <div className="flex gap-3">
                            <span className="text-gray-400 w-10 shrink-0">Value</span>
                            <span className="text-gray-800">signals.usercentrics.eu</span>
                          </div>
                        </div>
                        <p>Thanks!</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (currentStep === 2) {
    return <SignalsCongratsStep />;
  }

  return null;
}

function SignalsCongratsStep() {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (!confettiHasPlayed) {
      confettiHasPlayed = true;
      setShowConfetti(true);
    }
  }, []);

  return (
    <div className="space-y-5">
      {showConfetti && <ConfettiBurst />}

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1.5">
          <div className="w-10 h-10 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center text-green-600 shrink-0">
            <PartyPopper className="w-4.5 h-4.5" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900">Congratulations! Your gateway is ready</h3>
        </div>
        <p className="text-sm text-gray-500 leading-relaxed">
          Your Signals Gateway is deployed and connected to Meta CAPI. Events will start flowing as soon as your DNS record is confirmed. Click &quot;Finalize setup&quot; to return to your overview.
        </p>
      </motion.div>
    </div>
  );
}
