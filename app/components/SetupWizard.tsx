'use client';

import {
  X, Check, CheckCircle2, Play, Copy, ArrowRight, ExternalLink, Box, Share2,
  PartyPopper, Monitor, Server, Info,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { SGTMState, SignalsState } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect, useRef } from 'react';
import { Button, Badge, Input } from '@usercentrics/ui';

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
  nextVariant?: 'default' | 'outline' | 'ghost';
  extra?: () => void;
  extraLabel?: string;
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
        next: () => u({ status: 'completed', maxStepReached: 3, currentStep: 3 }),
        nextLabel: 'Mark as done',
        extra: () => u({ status: 'skipped', maxStepReached: 2, currentStep: 3 }),
        extraLabel: 'Skip for now',
      };
    }
  } else {
    const s = signalsState;
    const u = onUpdateSignals;
    if (s.currentStep === 0) {
      return {
        next: () => u({ currentStep: 1, subStep: 'pixel', maxStepReached: Math.max(s.maxStepReached, 1) }),
        nextLabel: 'Next',
      };
    }
    if (s.currentStep === 1) {
      if (s.subStep === 'pixel') {
        return {
          back: () => u({ currentStep: 0 }),
          next: () => u({ subStep: 'token' }),
          nextLabel: 'Next',
        };
      }
      return {
        back: () => u({ subStep: 'pixel' }),
        next: () => u({ currentStep: 2, subStep: 'domain', maxStepReached: Math.max(s.maxStepReached, 2) }),
        nextLabel: 'Next',
      };
    }
    if (s.currentStep === 2) {
      if (s.subStep === 'domain') {
        return {
          back: () => u({ currentStep: 1, subStep: 'token' }),
          next: () => u({ subStep: 'dns' }),
          nextLabel: 'Next',
        };
      }
      return {
        back: () => u({ subStep: 'domain' }),
        next: () => u({ currentStep: 3, maxStepReached: Math.max(s.maxStepReached, 3) }),
        nextLabel: 'Confirm DNS setup',
      };
    }
    if (s.currentStep === 3) {
      return {
        back: () => u({ currentStep: 2, subStep: 'dns' }),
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

  const showSuccessScreen = isSGTM && (
    sgtmState.status === 'completed' ||
    (sgtmState.status === 'skipped' && sgtmState.currentStep === 3)
  );

  const sgtmSteps = ['Setup your container', 'Create your custom domain', 'Configure your GTM container'];
  const signalsSteps = ['Gateway Info', 'Meta Connection', 'Custom Domain', 'Finalize Setup'];
  const steps = isSGTM ? sgtmSteps : signalsSteps;

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const nav = getNavConfig(type, sgtmState, signalsState, onUpdateSGTM, onUpdateSignals);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentStep]);

  const handleOpenGTM = (e: React.MouseEvent) => {
    e.preventDefault();
    const video = videoRef.current;
    if (video) {
      video.requestPictureInPicture()
        .then(() => window.open('https://tagmanager.google.com', '_blank'))
        .catch(() => window.open('https://tagmanager.google.com', '_blank'));
    } else {
      window.open('https://tagmanager.google.com', '_blank');
    }
  };

  // Seek the tutorial video whenever the sGTM step changes
  useEffect(() => {
    if (!isSGTM) return;
    const timestamps = [0, 3, 7];
    const ts = timestamps[sgtmState.currentStep] ?? 0;
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = ts;
    video.play().catch(() => {});
  }, [sgtmState.currentStep, isSGTM]);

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
        className="relative w-full max-w-6xl bg-card rounded-xl shadow-2xl border border-border overflow-hidden flex flex-col h-[700px] max-h-[90vh]"
      >
        {/* Modal header */}
        <div className="px-8 py-5 border-b border-border flex justify-between items-center bg-card shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-md bg-muted border border-border flex items-center justify-center">
              {isSGTM ? <Box className="w-5 h-5 text-muted-foreground" /> : <Share2 className="w-5 h-5 text-muted-foreground" />}
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                {isSGTM ? 'Server Google Tag Manager Setup' : 'Meta Signals Gateway Setup'}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: left sidebar + right content (scroll areas only) */}
        <div className="flex flex-1 min-h-0 overflow-hidden">

          {/* LEFT SIDEBAR */}
          <div className="w-64 border-r border-border bg-muted/50 overflow-y-auto shrink-0">
            <nav className="px-6 py-8 space-y-5">
              {steps.map((step, idx) => {
                const isCompleted = idx < state.maxStepReached;
                const isActive = idx === currentStep;
                const isPending = idx > state.maxStepReached;

                return (
                  <button
                    key={idx}
                    onClick={() => {
                      if (!isPending && !(isSGTM && sgtmState.status === 'completed')) {
                        if (isSGTM) {
                          onUpdateSGTM({ currentStep: idx });
                        } else {
                          onUpdateSignals({ currentStep: idx });
                        }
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
                        <div className="w-6 h-6 rounded-full bg-success flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 text-success-icon" strokeWidth={2.5} />
                        </div>
                      ) : isActive ? (
                        <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-[10px] font-semibold">
                          {idx + 1}
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground text-[10px] font-semibold group-hover:border-border transition-colors">
                          {idx + 1}
                        </div>
                      )}
                    </div>
                    <span
                      className={cn(
                        'text-sm transition-colors',
                        isActive
                          ? 'text-foreground font-semibold'
                          : isCompleted
                          ? 'text-muted-foreground'
                          : 'text-muted-foreground/50 group-hover:text-muted-foreground'
                      )}
                    >
                      {step}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className={cn('px-4 pb-4', (!isSGTM || showSuccessScreen) && 'hidden')}>
              <p className="text-xs font-medium text-muted-foreground mb-2 px-2">Tutorial</p>
              <video
                ref={videoRef}
                src="https://www.w3schools.com/html/mov_bbb.mp4"
                className="w-full aspect-video rounded-md"
                width="100%"
                controls
                muted
                playsInline
                preload="auto"
              />
            </div>
          </div>

          {/* RIGHT — scrollable content only */}
          <div ref={scrollContainerRef} className="flex-1 overflow-y-auto bg-card">
            {showSuccessScreen ? (
              <SGTMSuccessScreen gtmConfigured={sgtmState.status === 'completed'} />
            ) : (
              <div className="max-w-3xl mx-auto px-10 pt-8 pb-8">
                {isSGTM ? (
                  <SGTMStepContent state={sgtmState} onUpdate={onUpdateSGTM} onOpenGTM={handleOpenGTM} />
                ) : (
                  <SignalsStepContent state={signalsState} onUpdate={onUpdateSignals} />
                )}
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM STRIP */}
        <div className="shrink-0 flex">
          {/* Left: sidebar footer — lives here so it's always at the visual bottom of the sidebar column */}
          <div className="w-64 border-r border-border bg-muted/50 shrink-0 px-6 py-5 space-y-3">
            {isSGTM && (
              <a href="#" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                GTM setup guide
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            )}
            <p className="text-xs text-muted-foreground">
              Need help?{' '}
              <a href="#" className="hover:text-foreground transition-colors">Contact us</a>
            </p>
          </div>
          {/* Right: nav buttons */}
          <div className="flex-1 bg-card px-10 py-4 flex items-center justify-between border-t border-border">
            <div>
              {!showSuccessScreen && nav.back && (
                <Button variant="ghost" onClick={nav.back}>← Back</Button>
              )}
            </div>
            <div className="flex items-center gap-3">
              {showSuccessScreen ? (
                <Button onClick={onClose}>Done</Button>
              ) : (
                <>
                  {nav.extra && (
                    <Button variant="outline" onClick={nav.extra}>{nav.extraLabel}</Button>
                  )}
                  {nav.next && (
                    <Button variant={nav.nextVariant ?? 'default'} onClick={nav.next}>{nav.nextLabel}</Button>
                  )}
                </>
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
    <div className="w-full rounded-lg border border-border overflow-hidden cursor-pointer hover:border-border transition-colors group bg-muted">
      <div className="aspect-video bg-muted flex items-center justify-center">
        <div className="w-10 h-10 rounded-full bg-card shadow-sm flex items-center justify-center text-muted-foreground group-hover:scale-105 transition-transform">
          <Play className="w-4 h-4 fill-current ml-0.5" />
        </div>
      </div>
      {title && (
        <div className="px-3 py-2 border-t border-border">
          <p className="text-xs text-muted-foreground font-medium">{title}</p>
        </div>
      )}
    </div>
  );
}

/** Consistent callout/note box used throughout the wizard. */
function Callout({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'blue' }) {
  if (variant === 'blue') {
    return (
      <div className="bg-info border border-info-border rounded-lg p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-info-icon mt-0.5 shrink-0" />
        <p className="text-sm text-info-foreground leading-relaxed">{children}</p>
      </div>
    );
  }
  return (
    <div className="bg-muted border border-border rounded-lg p-4 flex items-start gap-3">
      <Info className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
      <p className="text-sm text-muted-foreground leading-relaxed">{children}</p>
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
          ? 'p-1 text-muted-foreground hover:text-foreground hover:bg-muted'
          : 'px-2 py-1 text-[10px] font-bold uppercase tracking-wider',
        !iconOnly && (copied ? 'bg-success text-success-foreground' : 'bg-muted text-muted-foreground hover:bg-accent'),
        className
      )}
    >
      {copied ? (
        iconOnly ? <CheckCircle2 className="w-3.5 h-3.5 text-success-icon" /> : <><CheckCircle2 className="w-3 h-3" /> Copied</>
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

function SGTMStepContent({ state, onUpdate, onOpenGTM }: { state: SGTMState; onUpdate: (s: Partial<SGTMState>) => void; onOpenGTM: (e: React.MouseEvent) => void }) {
  const { currentStep, subStep } = state;
  const [showEmailDraft, setShowEmailDraft] = useState(false);

  if (currentStep === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-foreground mb-1">Set up your container</h3>
          <p className="text-sm text-foreground">Connect your Google Tag Manager server container to our infrastructure.</p>
        </div>

        <div className="space-y-6">
          <ol className="space-y-3 text-sm text-foreground list-decimal list-inside leading-relaxed">
            <li>Go to <a href="https://tagmanager.google.com" onClick={onOpenGTM} className="text-foreground font-medium underline underline-offset-2 hover:opacity-70 transition-opacity">tagmanager.google.com</a> and create or open your GTM account.</li>
            <li>Create a new container — select <span className="font-semibold text-foreground">"Server"</span> as the container type.</li>
            <li>Go to: <span className="font-semibold text-foreground">Admin → Container Settings → Set up tagging server → Manually provision tagging server</span>.</li>
            <li>Copy the Container Config string (looks like <span className="font-mono text-xs bg-muted px-1 rounded">aWQ9R1RNLVBWQ...</span>) and paste it below.</li>
          </ol>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-foreground">Container name</label>
              <span className="text-xs text-muted-foreground">Required</span>
            </div>
            <Input
              type="text"
              value={state.containerName}
              onChange={(e) => onUpdate({ containerName: e.target.value })}
              placeholder="e.g. Production Container"
              className="placeholder:text-muted-foreground/50"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-foreground">Container Config String</label>
              <span className="text-xs text-muted-foreground">Required</span>
            </div>
            <Input
              type="text"
              value={state.containerConfig}
              onChange={(e) => onUpdate({ containerConfig: e.target.value })}
              placeholder="Paste your container config string here (e.g., aWQ9R1RNLVBWQ...)"
              className="placeholder:text-muted-foreground/50"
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
            <h3 className="text-xl font-semibold text-foreground">Configure your custom domain</h3>
            <Badge variant="outline" size="sm">{subStep === 'domain' ? '1/2' : '2/2'}</Badge>
            {subStep === 'dns' && (
              <Badge variant={state.maxStepReached > 1 ? 'success' : 'warning'} size="sm">
                {state.maxStepReached > 1 ? 'DNS Confirmed' : 'DNS setup pending'}
              </Badge>
            )}
          </div>
          <p className="text-sm text-foreground">
            {subStep === 'domain'
              ? 'Custom domains allow you to proxy gtm.js and tracking events through your own domain.'
              : 'Add these DNS records at your domain provider to point your subdomain to Usercentrics infrastructure.'}
          </p>
        </div>

        {subStep === 'domain' ? (
          <div className="space-y-6">
            <ol className="space-y-3 text-sm text-foreground list-decimal list-inside leading-relaxed">
              <li>Enter your root domain — e.g. <span className="font-medium text-foreground">example.com</span>.</li>
              <li>Enter a dedicated subdomain — e.g. <span className="font-medium text-foreground">tagging</span> (resulting in tagging.example.com).</li>
              <li>Click Next — we'll generate the DNS records you need.</li>
            </ol>

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-foreground">Domain</label>
                    <span className="text-xs text-muted-foreground">Required</span>
                  </div>
                  <Input
                    type="text"
                    value={state.domain}
                    onChange={(e) => onUpdate({ domain: e.target.value })}
                    placeholder="example.com"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-foreground">Subdomain</label>
                    <span className="text-xs text-muted-foreground">Required</span>
                  </div>
                  <Input
                    type="text"
                    value={state.subdomain}
                    onChange={(e) => onUpdate({ subdomain: e.target.value })}
                    placeholder="tagging"
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">e.g. if your domain is <span className="font-medium text-muted-foreground">example.com</span>, your subdomain could be <span className="font-medium text-muted-foreground">tagging.example.com</span> — do not use <span className="font-medium text-muted-foreground">www</span></p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-foreground">Server location</label>
                <span className="text-xs text-muted-foreground">Required</span>
              </div>
              <select
                defaultValue="europe-frankfurt"
                className="w-full px-4 py-3 rounded-md border border-border text-sm focus:ring-2 focus:ring-ring focus:border-transparent outline-none transition-all bg-card appearance-none"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center' }}
              >
                <option value="europe-frankfurt">Europe (Frankfurt)</option>
                <option value="us" disabled>United States (coming soon)</option>
              </select>
            </div>

          </div>
        ) : (
          <div className="space-y-6">
            <ol className="space-y-2 text-sm text-foreground list-decimal list-inside leading-relaxed">
              <li>Log in to your <strong className="text-foreground font-semibold">domain provider</strong> (<strong className="text-foreground font-semibold">GoDaddy</strong>, <strong className="text-foreground font-semibold">Namecheap</strong>, <strong className="text-foreground font-semibold">Cloudflare</strong>, etc.).</li>
              <li>Navigate to <strong className="text-foreground font-semibold">DNS management</strong> settings.</li>
              <li>Add the record — copy the <strong className="text-foreground font-semibold">Host</strong> and <strong className="text-foreground font-semibold">Value</strong> exactly as shown, then save your changes.</li>
            </ol>

            <div className="space-y-2">
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted border-b border-border">
                    <tr>
                      <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Type</th>
                      <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Host</th>
                      <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr>
                      <td className="px-4 py-3.5 text-xs font-bold text-foreground">A</td>
                      <td className="px-4 py-3.5 text-xs text-foreground">
                        <span className="flex items-center gap-2">
                          {state.subdomain || '[subdomain]'}.{state.domain || 'example.com'}
                          <CopyButton value={`${state.subdomain || '[subdomain]'}.${state.domain || 'example.com'}`} iconOnly />
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-foreground">
                        <span className="flex items-center gap-2">
                          34.107.164.5
                          <CopyButton value="34.107.164.5" iconOnly />
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                DNS changes can take up to 72 hours to go live — usually faster. You can continue setup now, but your tracking won't be active until the record is confirmed.
              </p>
            </div>

            <div className="bg-muted/50 border border-border p-5 rounded-lg space-y-3">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Can't edit DNS yourself? We've drafted an email to your IT team.
              </p>
              <Button variant="ghost" size="sm" onClick={() => setShowEmailDraft(!showEmailDraft)} className="px-0 h-auto font-semibold">
                {showEmailDraft ? 'Hide email draft ↑' : 'Show email draft →'}
              </Button>

              <AnimatePresence>
                {showEmailDraft && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 rounded-lg border border-border bg-card overflow-hidden">
                      <div className="relative px-4 pt-4 pb-4 space-y-2.5 text-xs text-muted-foreground leading-relaxed">
                        <CopyButton
                          value={`Hi IT Team,\n\nPlease add the following DNS record to ${state.domain || '[domain]'}:\n\nType: A\nHost: ${state.subdomain || '[subdomain]'}.${state.domain || '[domain]'}\nValue: 34.107.164.5\n\nThanks!`}
                          iconOnly
                          className="absolute top-3 right-3"
                        />
                        <p>Hi IT Team,</p>
                        <p>Please add the following DNS record to <span className="font-semibold text-foreground">{state.domain || '[domain]'}</span>:</p>
                        <div className="bg-muted/50 rounded-md border border-border px-3 py-2.5 font-mono text-xs space-y-1">
                          <div className="flex gap-3">
                            <span className="text-muted-foreground w-10 shrink-0">Type</span>
                            <span className="text-foreground font-semibold">A</span>
                          </div>
                          <div className="flex gap-3">
                            <span className="text-muted-foreground w-10 shrink-0">Host</span>
                            <span className="text-foreground break-all">{state.subdomain || '[subdomain]'}.{state.domain || '[domain]'}</span>
                          </div>
                          <div className="flex gap-3">
                            <span className="text-muted-foreground w-10 shrink-0">Value</span>
                            <span className="text-foreground">34.107.164.5</span>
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
    return <SGTMGTMContainersStep onOpenGTM={onOpenGTM} />;
  }

  return null;
}

function SGTMGTMContainersStep({ onOpenGTM }: { onOpenGTM: (e: React.MouseEvent) => void }) {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-semibold text-foreground mb-1">Configure your GTM container</h3>
        <p className="text-sm text-foreground leading-relaxed">
          You're almost there! To start sending data, configure both your server-side and client-side GTM containers to work with your new sGTM endpoint.
        </p>
      </div>

      <div className="space-y-3">
        <a
          href="https://tagmanager.google.com"
          onClick={onOpenGTM}
          className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors group"
        >
          <div className="w-8 h-8 rounded-md bg-muted border border-border flex items-center justify-center shrink-0">
            <Server className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground mb-0.5">Server-side configuration</p>
            <p className="text-sm text-foreground leading-relaxed">In your GTM server container, update the tagging server URL to point to your custom domain.</p>
          </div>
          <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0 group-hover:text-foreground transition-colors" />
        </a>

        <a
          href="https://tagmanager.google.com"
          onClick={onOpenGTM}
          className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors group"
        >
          <div className="w-8 h-8 rounded-md bg-muted border border-border flex items-center justify-center shrink-0">
            <Monitor className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground mb-0.5">Client-side configuration</p>
            <p className="text-sm text-foreground leading-relaxed">Update your web GTM container to route tag requests through your server container URL.</p>
          </div>
          <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0 group-hover:text-foreground transition-colors" />
        </a>

        <p className="text-xs text-muted-foreground pt-1">
          You can skip this step for now and complete this anytime from the container page.
        </p>
      </div>
    </div>
  );
}

function SGTMSuccessScreen({ gtmConfigured }: { gtmConfigured: boolean }) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (gtmConfigured && !confettiHasPlayed) {
      confettiHasPlayed = true;
      setShowConfetti(true);
    }
  }, [gtmConfigured]);

  return (
    <div className="min-h-full flex flex-col items-center justify-center text-center px-10 py-16">
      {showConfetti && <ConfettiBurst />}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <div className={cn(
          'w-12 h-12 rounded-xl border flex items-center justify-center mx-auto',
          gtmConfigured ? 'bg-success border-success-border text-success-icon' : 'bg-muted border-border text-muted-foreground'
        )}>
          <PartyPopper className="w-5 h-5" />
        </div>
        <h3 className="text-xl font-semibold text-foreground">
          {gtmConfigured ? 'Your container is ready!' : 'Your container was created successfully!'}
        </h3>
        <p className="text-sm text-foreground leading-relaxed max-w-[26rem] mx-auto">
          {gtmConfigured
            ? 'Your sGTM container is live and your GTM configuration is complete. Your server-side tracking is ready to start sending data.'
            : 'Your sGTM container is live, but you still need to configure your GTM containers before data starts flowing. You can complete this anytime from the overview or container page.'}
        </p>
      </motion.div>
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
          <h3 className="text-xl font-semibold text-foreground mb-1">Gateway Info</h3>
          <p className="text-sm text-muted-foreground">Set up your Signals Gateway and connect it to your Meta pixel.</p>
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-foreground">Gateway name</label>
              <span className="text-xs text-muted-foreground">Required</span>
            </div>
            <Input
              type="text"
              value={state.gatewayName}
              onChange={(e) => onUpdate({ gatewayName: e.target.value })}
              placeholder="My Gateway"
              className="placeholder:text-muted-foreground/50"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-foreground">Email for gateway settings</label>
              <span className="text-xs text-muted-foreground">Required</span>
            </div>
            <Input
              type="email"
              value={state.email}
              onChange={(e) => onUpdate({ email: e.target.value })}
              placeholder="email@example.com"
              className="placeholder:text-muted-foreground/50"
            />
            <p className="text-xs text-muted-foreground leading-relaxed">
              Enter the email address you want to use to manage your gateway. It doesn&apos;t need to match your Usercentrics account email.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-foreground">Server location</label>
              <span className="text-xs text-muted-foreground">Required</span>
            </div>
            <select
              defaultValue="europe-frankfurt"
              className="w-full px-4 py-3 rounded-md border border-border bg-card text-foreground text-sm focus:ring-2 focus:ring-ring focus:border-transparent outline-none transition-all appearance-none"
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center' }}
            >
              <option value="europe-frankfurt">Europe (Frankfurt)</option>
              <option value="us" disabled>United States (coming soon)</option>
            </select>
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
            <h3 className="text-xl font-semibold text-foreground">Meta Connection</h3>
            <Badge variant="outline" size="sm">{subStep === 'pixel' ? '1/2' : '2/2'}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {subStep === 'pixel'
              ? 'Enter your Meta Pixel ID below to tell the gateway which Meta pixel should receive conversion events.'
              : 'Enter your access token to authorize the gateway to send events to Meta on your behalf.'}
          </p>
        </div>

        {subStep === 'pixel' ? (
          <div className="space-y-5">
            <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside leading-relaxed">
              <li>Go to <strong className="font-semibold text-foreground">Meta Events Manager</strong> at events.business.facebook.com.</li>
              <li>Select your pixel from the <strong className="font-semibold text-foreground">Data Sources</strong> list on the left.</li>
              <li>Copy the <strong className="font-semibold text-foreground">Pixel ID</strong> shown at the top of the overview page.</li>
            </ol>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-foreground">Pixel ID</label>
                <span className="text-xs text-muted-foreground">Required</span>
              </div>
              <Input
                type="text"
                value={state.pixelId}
                onChange={(e) => onUpdate({ pixelId: e.target.value })}
                placeholder="e.g. 1234567890"
                className="placeholder:text-muted-foreground/50"
              />
            </div>
            <div className="w-72"><VideoPlaceholder title="How to find your Meta Pixel ID" /></div>
          </div>
        ) : (
          <div className="space-y-5">
            <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside leading-relaxed">
              <li>In Meta Events Manager, select your pixel from <strong className="font-semibold text-foreground">Data Sources</strong>.</li>
              <li>Go to <strong className="font-semibold text-foreground">Settings → Conversions API</strong>.</li>
              <li>Under <strong className="font-semibold text-foreground">Access token</strong>, click <strong className="font-semibold text-foreground">Generate access token</strong> and copy it.</li>
            </ol>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-foreground">Access token</label>
                <span className="text-xs text-muted-foreground">Required</span>
              </div>
              <Input
                type="text"
                value={state.accessToken}
                onChange={(e) => onUpdate({ accessToken: e.target.value })}
                placeholder="Paste your CAPI access token"
                className="placeholder:text-muted-foreground/50"
              />
            </div>
            <div className="w-72"><VideoPlaceholder title="How to generate your CAPI access token" /></div>
          </div>
        )}
      </div>
    );
  }

  if (currentStep === 2) {
    return (
      <div className="space-y-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h3 className="text-xl font-semibold text-foreground">Configure your custom domain</h3>
            <Badge variant="outline" size="sm">{subStep === 'domain' ? '1/2' : '2/2'}</Badge>
            {subStep === 'dns' && (
              <Badge variant={state.maxStepReached > 2 ? 'success' : 'warning'} size="sm">
                {state.maxStepReached > 2 ? 'DNS Confirmed' : 'DNS setup pending'}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {subStep === 'domain'
              ? 'A custom domain routes events through your own branded subdomain for better data quality and trust.'
              : 'Add these DNS records at your domain provider to point your subdomain to Usercentrics infrastructure.'}
          </p>
        </div>

        {subStep === 'domain' ? (
          <div className="space-y-6">
            <ol className="space-y-3 text-sm text-muted-foreground list-decimal list-inside leading-relaxed">
              <li>Enter your root domain — e.g. <span className="font-medium text-foreground">example.com</span>.</li>
              <li>Enter a dedicated subdomain — e.g. <span className="font-medium text-foreground">gateway</span> (resulting in gateway.example.com).</li>
              <li>Click Next — we&apos;ll generate the DNS records you need.</li>
            </ol>
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-foreground">Domain</label>
                    <span className="text-xs text-muted-foreground">Required</span>
                  </div>
                  <Input
                    type="text"
                    value={state.domain}
                    onChange={(e) => onUpdate({ domain: e.target.value })}
                    placeholder="example.com"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-foreground">Subdomain</label>
                    <span className="text-xs text-muted-foreground">Required</span>
                  </div>
                  <Input
                    type="text"
                    value={state.subdomain}
                    onChange={(e) => onUpdate({ subdomain: e.target.value })}
                    placeholder="gateway"
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">e.g. if your domain is <span className="font-medium text-muted-foreground">example.com</span>, your subdomain could be <span className="font-medium text-muted-foreground">gateway.example.com</span> — do not use <span className="font-medium text-muted-foreground">www</span></p>
            </div>
            <div className="w-72"><VideoPlaceholder title="How to set up your custom domain" /></div>
          </div>
        ) : (
          <div className="space-y-6">
            <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside leading-relaxed">
              <li>Log in to your <strong className="text-foreground font-semibold">domain provider</strong> (<strong className="text-foreground font-semibold">GoDaddy</strong>, <strong className="text-foreground font-semibold">Namecheap</strong>, <strong className="text-foreground font-semibold">Cloudflare</strong>, etc.).</li>
              <li>Navigate to <strong className="text-foreground font-semibold">DNS management</strong> settings.</li>
              <li>Add the record — copy the <strong className="text-foreground font-semibold">Host</strong> and <strong className="text-foreground font-semibold">Value</strong> exactly as shown, then save your changes.</li>
            </ol>

            <div className="space-y-2">
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted border-b border-border">
                    <tr>
                      <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Type</th>
                      <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Host</th>
                      <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr>
                      <td className="px-4 py-3.5 text-xs font-bold text-foreground">CNAME</td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        <span className="flex items-center gap-2">
                          {state.subdomain || '[subdomain]'}.{state.domain || 'example.com'}
                          <CopyButton value={`${state.subdomain || '[subdomain]'}.${state.domain || 'example.com'}`} iconOnly />
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-foreground">
                        <span className="flex items-center gap-2">
                          signals.usercentrics.eu
                          <CopyButton value="signals.usercentrics.eu" iconOnly />
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                DNS changes can take up to 72 hours to go live — usually faster. You can continue setup now, but your tracking won&apos;t be active until the record is confirmed.
              </p>
            </div>

            <div className="bg-muted border border-border p-5 rounded-lg space-y-3">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Can&apos;t edit DNS yourself? We&apos;ve drafted an email to your IT team.
              </p>
              <button
                onClick={() => setShowEmailDraft(!showEmailDraft)}
                className="text-foreground font-semibold text-sm hover:text-foreground/70 transition-colors"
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
                    <div className="mt-2 rounded-lg border border-border bg-card overflow-hidden">
                      <div className="relative px-4 pt-4 pb-4 space-y-2.5 text-xs text-muted-foreground leading-relaxed">
                        <CopyButton
                          value={`Hi IT Team,\n\nPlease add the following DNS record to ${state.domain || '[domain]'}:\n\nType: CNAME\nHost: ${state.subdomain || '[subdomain]'}.${state.domain || '[domain]'}\nValue: signals.usercentrics.eu\n\nThanks!`}
                          iconOnly
                          className="absolute top-3 right-3"
                        />
                        <p>Hi IT Team,</p>
                        <p>Please add the following DNS record to <span className="font-semibold text-foreground">{state.domain || '[domain]'}</span>:</p>
                        <div className="bg-muted rounded-md border border-border px-3 py-2.5 font-mono text-xs space-y-1">
                          <div className="flex gap-3">
                            <span className="text-muted-foreground w-10 shrink-0">Type</span>
                            <span className="text-foreground font-semibold">CNAME</span>
                          </div>
                          <div className="flex gap-3">
                            <span className="text-muted-foreground w-10 shrink-0">Host</span>
                            <span className="text-foreground break-all">{state.subdomain || '[subdomain]'}.{state.domain || '[domain]'}</span>
                          </div>
                          <div className="flex gap-3">
                            <span className="text-muted-foreground w-10 shrink-0">Value</span>
                            <span className="text-foreground">signals.usercentrics.eu</span>
                          </div>
                        </div>
                        <p>Thanks!</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="w-72"><VideoPlaceholder title="How to configure your DNS records" /></div>
          </div>
        )}
      </div>
    );
  }

  if (currentStep === 3) {
    return <SignalsCongratsStep state={state} />;
  }

  return null;
}

function SignalsCongratsStep({ state }: { state: SignalsState }) {
  const [showConfetti, setShowConfetti] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  const domain = state.subdomain && state.domain
    ? `${state.subdomain}.${state.domain}`
    : 'your-subdomain.example.com';
  const pixelId = state.pixelId || 'YOUR_PIXEL_ID';

  const pixelScript = `<script async src="https://${domain}/sgw.js?id=${pixelId}"></script>
<script>
  window.ucsgw = window.ucsgw || function() {
    (window.ucsgw.q = window.ucsgw.q || []).push(arguments);
  };
  ucsgw('init', '${pixelId}');
  ucsgw('track', 'PageView');
</script>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(pixelScript);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  useEffect(() => {
    if (!confettiHasPlayed) {
      confettiHasPlayed = true;
      setShowConfetti(true);
    }
  }, []);

  return (
    <div className="space-y-6">
      {showConfetti && <ConfettiBurst />}

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1.5">
          <div className="w-10 h-10 rounded-lg bg-success border border-success-border flex items-center justify-center text-success-icon shrink-0">
            <PartyPopper className="w-4.5 h-4.5" />
          </div>
          <h3 className="text-xl font-semibold text-foreground">Congratulations! Your gateway is ready</h3>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Your Signals Gateway is deployed and connected to Meta CAPI. Events will start flowing as soon as your DNS record is confirmed. Click &quot;Finalize setup&quot; to return to your overview.
        </p>
      </motion.div>

      <div className="space-y-3">
        <h4 className="text-base font-semibold text-foreground">Install your pixel</h4>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Add this script to the <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded border border-border">&lt;head&gt;</code> of your website to start sending events through your gateway. You can also find it later in your gateway settings.
        </p>
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-muted border-b border-border">
            <span className="text-xs font-medium text-muted-foreground">HTML</span>
            <button
              onClick={handleCopy}
              className={cn(
                'p-1.5 rounded-md transition-colors',
                codeCopied
                  ? 'text-success-icon'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              )}
            >
              {codeCopied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <pre className="px-4 py-4 text-xs font-mono text-foreground bg-card overflow-x-auto leading-relaxed whitespace-pre">
            <code>{pixelScript}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
