'use client';

import React, { useState, useEffect } from 'react';
import { Box, CheckCircle2, Shield, Zap, ExternalLink, Plus, ArrowRight, Play } from 'lucide-react';
import { cn } from '../lib/utils';
import { SGTMState } from '../types';
import { SGTMContainerDetail, ContainerData } from './SGTMContainerDetail';
import { Button, Badge } from '@usercentrics/ui';

interface SGTMContainersProps {
  state: SGTMState;
  onStartSetup: () => void;
  onViewSignals: () => void;
  onSelectContainer?: (name: string | null) => void;
  preselectId?: 'active' | 'staging' | null;
  onPreselectConsumed?: () => void;
}

export const SGTMContainers: React.FC<SGTMContainersProps> = ({ state, onStartSetup, onViewSignals, onSelectContainer, preselectId, onPreselectConsumed }) => {
  const hasItems = state.status === 'completed' || state.status === 'skipped' || state.status === 'returning';
  const isInProgress = state.status === 'in-progress';
  const [selectedContainer, setSelectedContainer] = useState<ContainerData | null>(null);

  const activeContainer: ContainerData = {
    id: 'active',
    name: state.containerName || 'My sGTM Container',
    config: state.containerConfig || 'aWQ9R1RNLVBWQ...',
    location: 'Europe (Frankfurt)',
    domain: `${state.subdomain || 'tagging'}.${state.domain || 'example.com'}`,
    status: state.status === 'skipped' ? 'no-data' : 'active',
    created: 'Mar 24, 2026',
    usage: state.status === 'skipped' ? 0 : 67,
  };

  const stagingContainer: ContainerData = {
    id: 'staging',
    name: 'Staging Container',
    config: 'aWQ9R1RNLVBWQ...',
    location: 'Europe (Frankfurt)',
    domain: 'tagging.staging.com',
    status: 'no-data',
    created: 'Mar 18, 2026',
    usage: 0,
  };

  useEffect(() => {
    if (!preselectId) return;
    const target = preselectId === 'active' ? activeContainer : stagingContainer;
    setSelectedContainer(target);
    onSelectContainer?.(target.name);
    onPreselectConsumed?.();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectId]);

  const handleManage = (container: ContainerData) => {
    setSelectedContainer(container);
    onSelectContainer?.(container.name);
  };

  const handleBack = () => {
    setSelectedContainer(null);
    onSelectContainer?.(null);
  };

  if (selectedContainer) {
    return <SGTMContainerDetail container={selectedContainer} onBack={handleBack} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-xl font-semibold text-foreground mb-1">sGTM Containers</h1>
          <p className="text-sm text-foreground leading-relaxed">
            Full server-side tag management with complete control over your tracking infrastructure.
          </p>
        </div>
        {hasItems && (
          <Button onClick={onStartSetup} size="sm" className="shrink-0">
            <Plus className="w-3.5 h-3.5" />
            New Container
          </Button>
        )}
      </header>

      {/* State A: Containers List */}
      {hasItems && (
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-muted border-b border-border">
                <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Name</th>
                <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Domain</th>
                <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Created</th>
                <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Usage</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(state.status === 'returning' ? [activeContainer, stagingContainer] : [activeContainer]).map((container) => (
                <tr key={container.id} className="hover:bg-accent/50 transition-colors cursor-pointer group">
                  <td className="px-5 py-4 text-sm font-medium text-foreground">{container.name}</td>
                  <td className="px-5 py-4">
                    <Badge variant={container.status === 'active' ? 'success' : 'warning'} size="sm">
                      {container.status === 'active' ? 'Active' : 'No data received'}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-sm text-foreground">{container.domain}</td>
                  <td className="px-5 py-4 text-sm text-foreground">{container.created}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-border rounded-full overflow-hidden">
                        <div
                          className={cn('h-full rounded-full', container.usage ? 'bg-primary' : 'bg-muted-foreground/20')}
                          style={{ width: `${container.usage ?? 0}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground tabular-nums">{container.usage ?? 0}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => handleManage(container)}
                      className="text-muted-foreground font-medium text-sm inline-flex items-center gap-1.5 group-hover:text-foreground transition-colors"
                    >
                      Manage <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </td>
                </tr>
              ))}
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
              <h3 className="text-sm font-semibold text-foreground">Resume Container Setup</h3>
              <p className="text-xs text-foreground mt-0.5">
                Step {state.currentStep + 1} of 4:{' '}
                {state.currentStep === 0
                  ? 'Connect Domain'
                  : state.currentStep === 1
                  ? 'Configure DNS'
                  : state.currentStep === 2
                  ? 'Setup GTM'
                  : 'Verify Connection'}
              </p>
            </div>
          </div>
          <Button onClick={onStartSetup} size="sm" className="shrink-0">
            {state.currentStep === 0 ? 'Set Up Container' : state.currentStep === 1 ? 'Configure Domain' : 'Send First Request'} <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}

      {/* Educational content — always shown */}
      <div className="grid grid-cols-5 gap-5">
        <div className="col-span-3 bg-card rounded-lg p-6 border border-border flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center">
                <Box className="w-4 h-4 text-muted-foreground" />
              </div>
              <h3 className="text-base font-semibold text-foreground">About sGTM</h3>
            </div>
            <p className="text-sm text-foreground leading-relaxed">
              Server-side Google Tag Manager (sGTM) moves your tracking tags from the user&apos;s browser to a secure server.
              This gives you full control over the data sent to third-party platforms while improving your site&apos;s performance.
            </p>
            <div className="pt-4 border-t border-border">
              <h4 className="text-sm font-semibold text-foreground mb-1.5">Typical Use Case</h4>
              <p className="text-sm text-foreground leading-relaxed">
                Enterprise-level tracking where you need to control data flow, enrich events server-side, and ensure maximum
                data quality across multiple platforms like GA4, Facebook, and TikTok.
              </p>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-3">
            {state.status === 'idle' && (
              <Button onClick={onStartSetup} size="sm">
                <Plus className="w-3.5 h-3.5" />
                Create Container
              </Button>
            )}
            <a href="https://usercentrics.com/docs/sst/sgtm/get-started/" target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground px-3 py-2 rounded-md border border-border hover:bg-accent transition-colors flex items-center gap-1.5 font-medium">
              Documentation <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="col-span-2 bg-card rounded-lg p-6 border border-border">
          <h3 className="text-base font-semibold text-foreground mb-4">Key Benefits</h3>
          <ul className="space-y-4">
            {[
              { title: 'Ad Blocker Resilience', icon: Shield, desc: 'Bypass tracking prevention by serving scripts from your own domain.' },
              { title: 'Data Accuracy', icon: CheckCircle2, desc: 'Improve attribution accuracy by up to 30% with first-party cookies.' },
              { title: 'Performance Boost', icon: Zap, desc: 'Reduce client-side script load and improve page speed significantly.' },
            ].map((benefit) => (
              <li key={benefit.title} className="flex gap-3">
                <benefit.icon className="w-4 h-4 shrink-0 mt-0.5 text-muted-foreground" />
                <div>
                  <h4 className="text-sm font-medium text-foreground">{benefit.title}</h4>
                  <p className="text-xs text-foreground mt-0.5 leading-relaxed">{benefit.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Cross-tab link */}
      <div>
        <button
          onClick={onViewSignals}
          className="group flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
        >
          Need something simpler? Try Signals Gateway
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};
