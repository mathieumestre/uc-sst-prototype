'use client';

import React from 'react';
import { Zap, CheckCircle2, Shield, ExternalLink, Plus, ArrowRight, Play, Share2 } from 'lucide-react';
import { SignalsState } from '../types';
import { Button, Badge } from '@usercentrics/ui';

interface SignalsGatewayProps {
  state: SignalsState;
  onStartSetup: () => void;
  onViewSGTM: () => void;
}

export const SignalsGateway: React.FC<SignalsGatewayProps> = ({ state, onStartSetup, onViewSGTM }) => {
  const hasItems = state.status === 'completed' || state.status === 'returning';
  const isInProgress = state.status === 'in-progress';

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-xl font-semibold text-foreground mb-1">Signals Gateways</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The fastest way to implement server-side event forwarding for platforms like Meta Conversions API.
          </p>
        </div>
        {hasItems && (
          <Button onClick={onStartSetup} size="sm" className="shrink-0">
            <Plus className="w-3.5 h-3.5" />
            New Gateway
          </Button>
        )}
      </header>

      {/* State A: Gateways List */}
      {hasItems && (
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-muted border-b border-border">
                <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Name</th>
                <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Platform</th>
                <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Created</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr className="hover:bg-accent/50 transition-colors cursor-pointer group">
                <td className="px-5 py-4 text-sm font-medium text-foreground">
                  {state.gatewayName || 'Meta Production Gateway'}
                </td>
                <td className="px-5 py-4">
                  <Badge variant="success" size="sm">Active</Badge>
                </td>
                <td className="px-5 py-4 text-sm text-muted-foreground">Meta (CAPI)</td>
                <td className="px-5 py-4 text-sm text-muted-foreground">Mar 24, 2026</td>
                <td className="px-5 py-4 text-right">
                  <button className="text-muted-foreground font-medium text-sm inline-flex items-center gap-1.5 group-hover:text-foreground transition-colors">
                    Manage <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-accent/50 transition-colors cursor-pointer group">
                <td className="px-5 py-4 text-sm font-medium text-foreground">Test Gateway</td>
                <td className="px-5 py-4">
                  <Badge variant="warning" size="sm">No domain</Badge>
                </td>
                <td className="px-5 py-4 text-sm text-muted-foreground">Meta (CAPI)</td>
                <td className="px-5 py-4 text-sm text-muted-foreground">Mar 18, 2026</td>
                <td className="px-5 py-4 text-right">
                  <button className="text-muted-foreground font-medium text-sm inline-flex items-center gap-1.5 group-hover:text-foreground transition-colors">
                    Manage <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* State B: Resume Setup */}
      {isInProgress && (
        <div className="bg-card border border-warning-border rounded-lg p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-warning flex items-center justify-center text-warning-icon relative shrink-0">
              <Play className="w-5 h-5 fill-current" />
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-20" />
                <circle
                  cx="24"
                  cy="24"
                  r="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeDasharray={138.2}
                  strokeDashoffset={138.2 * (1 - (state.currentStep + 1) / 4)}
                  className="transition-all duration-500"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">Resume Gateway Setup</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Step {state.currentStep + 1} of 4:{' '}
                {state.currentStep === 0
                  ? 'Gateway Info'
                  : state.currentStep === 1
                  ? 'Meta Connection'
                  : state.currentStep === 2
                  ? 'Custom Domain'
                  : 'Finalize Setup'}
              </p>
            </div>
          </div>
          <Button onClick={onStartSetup} size="sm" className="shrink-0">
            {state.currentStep === 0 ? 'Set Up Gateway' : state.currentStep === 1 ? 'Connect Meta' : state.currentStep === 2 ? 'Configure Domain' : 'Finalize Setup'} <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}

      {/* Educational content — always shown */}
      <div className="grid grid-cols-5 gap-5">
        <div className="col-span-3 bg-card rounded-lg p-6 border border-border flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center">
                <Share2 className="w-4 h-4 text-muted-foreground" />
              </div>
              <h3 className="text-base font-semibold text-foreground">About Signals Gateway</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Signals Gateway is a streamlined solution for server-side event forwarding. It automatically maps your website
              events to platform-specific APIs like Meta Conversions API, bypassing browser limitations without the need for
              a full sGTM container.
            </p>
            <div className="pt-4 border-t border-border">
              <h4 className="text-sm font-semibold text-foreground mb-1.5">No manual tagging required</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                It&apos;s a self-served integration that handles infrastructure and data mapping automatically. You don&apos;t need to
                write custom code or manage complex server configurations.
              </p>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-3">
            {state.status === 'idle' && (
              <Button onClick={onStartSetup} size="sm">
                <Plus className="w-3.5 h-3.5" />
                Create Gateway
              </Button>
            )}
            <a href="https://usercentrics.com/docs/sst/msgw/overview/" target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground px-3 py-2 rounded-md border border-border hover:bg-accent transition-colors flex items-center gap-1.5 font-medium">
              Documentation <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="col-span-2 bg-card rounded-lg p-6 border border-border">
          <h3 className="text-base font-semibold text-foreground mb-4">Key Benefits</h3>
          <ul className="space-y-4">
            {[
              { title: 'Bypass Ad Blockers', icon: Shield, desc: 'Overcome cookie restrictions and browser-based tracking prevention.' },
              { title: 'Improve Attribution', icon: CheckCircle2, desc: 'Boost your ad performance with more reliable conversion signals.' },
              { title: 'Reduce CPA', icon: Zap, desc: 'Lower your cost per acquisition by providing better data to ad algorithms.' },
            ].map((benefit) => (
              <li key={benefit.title} className="flex gap-3">
                <benefit.icon className="w-4 h-4 shrink-0 mt-0.5 text-muted-foreground" />
                <div>
                  <h4 className="text-sm font-medium text-foreground">{benefit.title}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{benefit.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Cross-tab link */}
      <div>
        <button
          onClick={onViewSGTM}
          className="group flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
        >
          Need broader platform coverage? Try Server GTM
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};
