'use client';

import React, { useState } from 'react';
import { X, Monitor, Server, Copy, Check, Play } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface GTMConfigModalProps {
  endpoint: string;
  onClose: () => void;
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
        'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors shrink-0',
        copied ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
      )}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

function VideoThumbnail({ title }: { title: string }) {
  return (
    <div className="w-full rounded-lg border border-gray-200 overflow-hidden cursor-pointer hover:border-gray-300 transition-colors group bg-gray-50">
      <div className="h-32 bg-gray-100 flex items-center justify-center">
        <div className="w-9 h-9 rounded-full bg-white/80 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
          <Play className="w-4 h-4 fill-current text-gray-600 ml-0.5" />
        </div>
      </div>
      <div className="px-3 py-2">
        <p className="text-xs font-medium text-gray-700">{title}</p>
      </div>
    </div>
  );
}

export function GTMConfigModal({ endpoint, onClose }: GTMConfigModalProps) {
  const [activeTab, setActiveTab] = useState<'client' | 'server'>('client');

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
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 12 }}
        className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-semibold text-gray-900">GTM Configuration</h2>
            <p className="text-sm text-gray-400 mt-0.5">Connect your web and server GTM containers to start sending data.</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-md transition-colors text-gray-400 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {/* Tab switcher */}
          <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
            {([
              { key: 'client', label: 'Client-side GTM', icon: Monitor },
              { key: 'server', label: 'Server-side GTM', icon: Server },
            ] as const).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-all',
                  activeTab === key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          <p className="text-sm text-gray-500">
            {activeTab === 'client'
              ? "Point your website's tag manager to your new server endpoint."
              : 'Set up your server container to receive and forward tracking events.'}
          </p>

          {activeTab === 'client' ? (
            <div className="space-y-5">
              <ol className="space-y-3 text-sm text-gray-600 list-decimal list-inside leading-relaxed">
                <li>Open your <strong className="text-gray-900 font-semibold">web container</strong> at tagmanager.google.com.</li>
                <li>Go to <strong className="text-gray-900 font-semibold">Variables → User-Defined Variables → New</strong> and create a Constant named <strong className="text-gray-900 font-semibold">Server Container URL</strong>.</li>
                <li>
                  <span>Set its value to your server endpoint below:</span>
                  <div className="mt-2 flex items-center gap-2 px-4 py-3 rounded-md border border-gray-200 bg-gray-50">
                    <span className="flex-1 font-mono text-sm text-gray-700 truncate">{endpoint}</span>
                    <CopyButton value={endpoint} />
                  </div>
                </li>
                <li>Open your <strong className="text-gray-900 font-semibold">GA4 Configuration tag</strong> and set the <strong className="text-gray-900 font-semibold">Server Container URL</strong> field to this variable.</li>
                <li>Preview, test, and <strong className="text-gray-900 font-semibold">publish</strong> your web container.</li>
              </ol>
              <div className="w-72"><VideoThumbnail title="How to configure your web container" /></div>
            </div>
          ) : (
            <div className="space-y-5">
              <ol className="space-y-3 text-sm text-gray-600 list-decimal list-inside leading-relaxed">
                <li>Open your <strong className="text-gray-900 font-semibold">server container</strong> at tagmanager.google.com.</li>
                <li>Add a <strong className="text-gray-900 font-semibold">GA4 client</strong> — go to Clients → New → GA4.</li>
                <li>
                  <span>Set its value to your server endpoint below:</span>
                  <div className="mt-2 flex items-center gap-2 px-4 py-3 rounded-md border border-gray-200 bg-gray-50">
                    <span className="flex-1 font-mono text-sm text-gray-700 truncate">{endpoint}</span>
                    <CopyButton value={endpoint} />
                  </div>
                </li>
                <li>Create tags to forward data to your destinations (e.g. <strong className="text-gray-900 font-semibold">Google Analytics 4</strong>, <strong className="text-gray-900 font-semibold">Meta CAPI</strong>).</li>
                <li>Use <strong className="text-gray-900 font-semibold">Preview</strong> to verify data is flowing correctly, then publish your server container.</li>
              </ol>
              <div className="w-72"><VideoThumbnail title="How to configure your server container" /></div>
            </div>
          )}

          <a
            href="https://usercentrics.com/docs/sst/sgtm/get-started/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-gray-400 hover:text-gray-700 transition-colors"
          >
            Need more detail? View the full GTM setup guide →
          </a>
        </div>

        {/* Fixed footer */}
        <div className="shrink-0 px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-gray-900 text-white text-sm font-medium hover:bg-black transition-colors"
          >
            Mark as configured
          </button>
        </div>
      </motion.div>
    </div>
  );
}
