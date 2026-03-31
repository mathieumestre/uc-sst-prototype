'use client';

import React from 'react';
import { Zap, CheckCircle2, Shield, ExternalLink, Plus, ArrowRight, Play, Share2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { SignalsState } from '../types';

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
          <h1 className="text-xl font-semibold text-gray-900 mb-1">Signals Gateways</h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            The fastest way to implement server-side event forwarding for platforms like Meta Conversions API.
          </p>
        </div>
        {hasItems && (
          <button
            onClick={onStartSetup}
            className="bg-gray-900 text-white px-3 py-2 rounded-md text-sm font-medium flex items-center gap-1.5 hover:bg-black transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            New Gateway
          </button>
        )}
      </header>

      {/* State A: Gateways List */}
      {hasItems && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Platform</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr className="hover:bg-gray-50 transition-colors cursor-pointer group">
                <td className="px-5 py-4 text-sm font-medium text-gray-900">
                  {state.gatewayName || 'Meta Production Gateway'}
                </td>
                <td className="px-5 py-4">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-green-100 text-green-700 text-xs font-medium">
                    Active
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-gray-500">Meta (CAPI)</td>
                <td className="px-5 py-4 text-sm text-gray-500">Mar 24, 2026</td>
                <td className="px-5 py-4 text-right">
                  <button className="text-gray-600 font-medium text-sm inline-flex items-center gap-1.5 group-hover:text-gray-900 transition-colors">
                    Manage <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-gray-50 transition-colors cursor-pointer group">
                <td className="px-5 py-4 text-sm font-medium text-gray-900">Test Gateway</td>
                <td className="px-5 py-4">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-orange-100 text-orange-700 text-xs font-medium">
                    No domain
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-gray-500">Meta (CAPI)</td>
                <td className="px-5 py-4 text-sm text-gray-500">Mar 18, 2026</td>
                <td className="px-5 py-4 text-right">
                  <button className="text-gray-600 font-medium text-sm inline-flex items-center gap-1.5 group-hover:text-gray-900 transition-colors">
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
              <h3 className="text-sm font-semibold text-gray-900">Resume Gateway Setup</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Step {state.currentStep + 1} of 3:{' '}
                {state.currentStep === 0
                  ? 'Gateway Info'
                  : state.currentStep === 1
                  ? 'Custom Domain'
                  : 'Finalize Setup'}
              </p>
            </div>
          </div>
          <button
            onClick={onStartSetup}
            className="bg-gray-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-black transition-colors flex items-center gap-1.5 shrink-0"
          >
            {state.currentStep === 0 ? 'Set Up Gateway' : state.currentStep === 1 ? 'Configure Domain' : 'Finalize Setup'} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Educational content — always shown */}
      <div className="grid grid-cols-5 gap-5">
        <div className="col-span-3 bg-white rounded-lg p-6 border border-gray-200 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center">
                <Share2 className="w-4 h-4 text-gray-600" />
              </div>
              <h3 className="text-base font-semibold text-gray-900">About Signals Gateway</h3>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">
              Signals Gateway is a streamlined solution for server-side event forwarding. It automatically maps your website
              events to platform-specific APIs like Meta Conversions API, bypassing browser limitations without the need for
              a full sGTM container.
            </p>
            <div className="pt-4 border-t border-gray-100">
              <h4 className="text-sm font-semibold text-gray-900 mb-1.5">No manual tagging required</h4>
              <p className="text-sm text-gray-500 leading-relaxed">
                It&apos;s a self-served integration that handles infrastructure and data mapping automatically. You don&apos;t need to
                write custom code or manage complex server configurations.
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
                Create Gateway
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
              { title: 'Bypass Ad Blockers', icon: Shield, desc: 'Overcome cookie restrictions and browser-based tracking prevention.' },
              { title: 'Improve Attribution', icon: CheckCircle2, desc: 'Boost your ad performance with more reliable conversion signals.' },
              { title: 'Reduce CPA', icon: Zap, desc: 'Lower your cost per acquisition by providing better data to ad algorithms.' },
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
          onClick={onViewSGTM}
          className="group flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 transition-colors font-medium"
        >
          Need broader platform coverage? Try Server GTM
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};
