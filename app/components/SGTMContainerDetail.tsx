'use client';

import React, { useState } from 'react';
import { ArrowLeft, MapPin, Globe, Box, Copy, Check, AlertTriangle, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { AnimatePresence } from 'motion/react';
import { GTMConfigModal } from './GTMConfigModal';

export interface ContainerData {
  id: string;
  name: string;
  config: string;
  location: string;
  domain: string;
  status: 'active' | 'no-data';
  created: string;
}

interface SGTMContainerDetailProps {
  container: ContainerData;
  onBack: () => void;
}

function CopyField({ value, mono = true }: { value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="flex items-center gap-2 px-4 py-3 rounded-md border border-gray-200 bg-gray-50">
      <span className={cn('flex-1 text-sm text-gray-700 truncate', mono && 'font-mono')}>{value}</span>
      <button
        onClick={handleCopy}
        className={cn(
          'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors shrink-0',
          copied ? 'bg-green-100 text-green-700' : 'bg-white text-gray-500 hover:bg-gray-100 border border-gray-200'
        )}
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

export function SGTMContainerDetail({ container, onBack }: SGTMContainerDetailProps) {
  const [showGTMModal, setShowGTMModal] = useState(false);
  const endpoint = `https://${container.domain}`;

  return (
    <>
      <div className="space-y-6">
        {/* Back navigation */}
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 transition-colors font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          sGTM Containers
        </button>

        {/* Page header */}
        <header className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
            <Box className="w-5 h-5 text-gray-600" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-semibold text-gray-900">{container.name}</h1>
            </div>
            <p className="text-sm text-gray-400 mt-0.5">Created {container.created}</p>
          </div>
        </header>

        {/* Info cards */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Container status</p>
            <span className={cn(
              'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium',
              container.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
            )}>
              {container.status === 'active' ? 'Active' : 'No data received'}
            </span>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Domain</p>
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span className="text-sm text-gray-700 font-medium truncate">{container.domain}</span>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Server location</p>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span className="text-sm text-gray-700 font-medium">{container.location}</span>
            </div>
          </div>
        </div>

        {/* No data received banner */}
        {container.status === 'no-data' && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg px-5 py-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-orange-700">No data received yet</p>
                <p className="text-sm text-gray-600 mt-0.5">Your container hasn't received any tracking events. Connect your GTM containers to start sending data.</p>
              </div>
            </div>
            <button
              onClick={() => setShowGTMModal(true)}
              className="bg-gray-900 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-black transition-colors flex items-center gap-1.5 shrink-0"
            >
              Set up GTM
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Container information */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Container information</h2>
            <p className="text-xs text-gray-400 mt-0.5">Key details for your sGTM container</p>
          </div>
          <div className="px-6 py-5 space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Container name</label>
              <p className="text-sm text-gray-900 font-medium">{container.name}</p>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Container config string</label>
              <CopyField value={container.config} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Server endpoint</label>
              <CopyField value={endpoint} mono />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Server location</label>
              <p className="text-sm text-gray-900 font-medium">{container.location}</p>
            </div>
          </div>
        </div>

      </div>

      <AnimatePresence>
        {showGTMModal && (
          <GTMConfigModal endpoint={endpoint} onClose={() => setShowGTMModal(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
