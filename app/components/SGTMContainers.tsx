'use client';

import React, { useState } from 'react';
import { Box, CheckCircle2, Shield, Zap, ExternalLink, Plus, ArrowRight, Play } from 'lucide-react';
import { cn } from '../lib/utils';
import { SGTMState } from '../types';
import { SGTMContainerDetail, ContainerData } from './SGTMContainerDetail';

interface SGTMContainersProps {
  state: SGTMState;
  onStartSetup: () => void;
  onViewSignals: () => void;
  onSelectContainer?: (name: string | null) => void;
}

export const SGTMContainers: React.FC<SGTMContainersProps> = ({ state, onStartSetup, onViewSignals, onSelectContainer }) => {
  const hasItems = state.status === 'completed' || state.status === 'returning';
  const isInProgress = state.status === 'in-progress';
  const [selectedContainer, setSelectedContainer] = useState<ContainerData | null>(null);

  const activeContainer: ContainerData = {
    id: 'active',
    name: state.containerName || 'Production Container',
    config: state.containerConfig || 'aWQ9R1RNLVBWQ...',
    location: 'Europe (Frankfurt)',
    domain: `${state.subdomain || 'tagging'}.${state.domain || 'example.com'}`,
    status: 'active',
    created: 'Mar 24, 2026',
  };

  const stagingContainer: ContainerData = {
    id: 'staging',
    name: 'Staging Container',
    config: 'aWQ9R1RNLVBWQ...',
    location: 'Europe (Frankfurt)',
    domain: 'tagging.staging.com',
    status: 'no-data',
    created: 'Mar 18, 2026',
  };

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
          <h1 className="text-xl font-semibold text-gray-900 mb-1">sGTM Containers</h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            Full server-side tag management with complete control over your tracking infrastructure.
          </p>
        </div>
        {hasItems && (
          <button
            onClick={onStartSetup}
            className="bg-gray-900 text-white px-3 py-2 rounded-md text-sm font-medium flex items-center gap-1.5 hover:bg-black transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            New Container
          </button>
        )}
      </header>

      {/* State A: Containers List */}
      {hasItems && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Domain</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[activeContainer, stagingContainer].map((container) => (
                <tr key={container.id} className="hover:bg-gray-50 transition-colors cursor-pointer group">
                  <td className="px-5 py-4 text-sm font-medium text-gray-900">{container.name}</td>
                  <td className="px-5 py-4">
                    <span className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium',
                      container.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                    )}>
                      {container.status === 'active' ? 'Active' : 'No data received'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-500">{container.domain}</td>
                  <td className="px-5 py-4 text-sm text-gray-500">{container.created}</td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => handleManage(container)}
                      className="text-gray-600 font-medium text-sm inline-flex items-center gap-1.5 group-hover:text-gray-900 transition-colors"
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
        <div className="bg-white border border-orange-200 rounded-lg p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 relative shrink-0">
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
              <h3 className="text-sm font-semibold text-gray-900">Resume Container Setup</h3>
              <p className="text-xs text-gray-500 mt-0.5">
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
          <button
            onClick={onStartSetup}
            className="bg-gray-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-black transition-colors flex items-center gap-1.5 shrink-0"
          >
            {state.currentStep === 0 ? 'Set Up Container' : state.currentStep === 1 ? 'Configure Domain' : 'Send First Request'} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Educational content — always shown */}
      <div className="grid grid-cols-5 gap-5">
        <div className="col-span-3 bg-white rounded-lg p-6 border border-gray-200 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center">
                <Box className="w-4 h-4 text-gray-600" />
              </div>
              <h3 className="text-base font-semibold text-gray-900">About sGTM</h3>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">
              Server-side Google Tag Manager (sGTM) moves your tracking tags from the user&apos;s browser to a secure server.
              This gives you full control over the data sent to third-party platforms while improving your site&apos;s performance.
            </p>
            <div className="pt-4 border-t border-gray-100">
              <h4 className="text-sm font-semibold text-gray-900 mb-1.5">Typical Use Case</h4>
              <p className="text-sm text-gray-500 leading-relaxed">
                Enterprise-level tracking where you need to control data flow, enrich events server-side, and ensure maximum
                data quality across multiple platforms like GA4, Facebook, and TikTok.
              </p>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-gray-100 flex items-center gap-3">
            {state.status === 'idle' && (
              <button
                onClick={onStartSetup}
                className="bg-gray-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-black transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Container
              </button>
            )}
            <button className="text-sm text-gray-500 px-3 py-2 rounded-md border border-gray-200 hover:bg-gray-50 transition-colors flex items-center gap-1.5 font-medium">
              Documentation <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="col-span-2 bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Key Benefits</h3>
          <ul className="space-y-4">
            {[
              { title: 'Ad Blocker Resilience', icon: Shield, desc: 'Bypass tracking prevention by serving scripts from your own domain.' },
              { title: 'Data Accuracy', icon: CheckCircle2, desc: 'Improve attribution accuracy by up to 30% with first-party cookies.' },
              { title: 'Performance Boost', icon: Zap, desc: 'Reduce client-side script load and improve page speed significantly.' },
            ].map((benefit) => (
              <li key={benefit.title} className="flex gap-3">
                <benefit.icon className="w-4 h-4 shrink-0 mt-0.5 text-gray-500" />
                <div>
                  <h4 className="text-sm font-medium text-gray-900">{benefit.title}</h4>
                  <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{benefit.desc}</p>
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
          className="group flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 transition-colors font-medium"
        >
          Need something simpler? Try Signals Gateway
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};
