'use client';

import React, { useState } from 'react';
import { X, Monitor, Server, Copy, Check, Play } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { Button } from '@usercentrics/ui';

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
        copied ? 'bg-success text-success-foreground' : 'bg-muted text-muted-foreground hover:bg-accent border border-border'
      )}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

function VideoThumbnail({ title }: { title: string }) {
  return (
    <div className="w-full rounded-lg border border-border overflow-hidden cursor-pointer hover:border-border/80 transition-colors group bg-muted">
      <div className="h-32 bg-muted flex items-center justify-center">
        <div className="w-9 h-9 rounded-full bg-card flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
          <Play className="w-4 h-4 fill-current text-muted-foreground ml-0.5" />
        </div>
      </div>
      <div className="px-3 py-2 border-t border-border">
        <p className="text-xs font-medium text-muted-foreground">{title}</p>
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
        className="relative w-full max-w-2xl bg-card rounded-xl shadow-2xl border border-border overflow-hidden flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-semibold text-foreground">GTM Configuration</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Connect your web and server GTM containers to start sending data.</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {/* Tab switcher */}
          <div className="flex gap-1 p-1 bg-muted rounded-lg">
            {([
              { key: 'client', label: 'Client-side GTM', icon: Monitor },
              { key: 'server', label: 'Server-side GTM', icon: Server },
            ] as const).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-all',
                  activeTab === key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          <p className="text-sm text-muted-foreground">
            {activeTab === 'client'
              ? "Point your website's tag manager to your new server endpoint."
              : 'Set up your server container to receive and forward tracking events.'}
          </p>

          {activeTab === 'client' ? (
            <div className="space-y-5">
              <ol className="space-y-3 text-sm text-muted-foreground list-decimal list-inside leading-relaxed">
                <li>Open your <strong className="text-foreground font-semibold">web container</strong> at tagmanager.google.com.</li>
                <li>Go to <strong className="text-foreground font-semibold">Variables → User-Defined Variables → New</strong> and create a Constant named <strong className="text-foreground font-semibold">Server Container URL</strong>.</li>
                <li>
                  <span>Set its value to your server endpoint below:</span>
                  <div className="mt-2 flex items-center gap-2 px-4 py-3 rounded-md border border-border bg-muted">
                    <span className="flex-1 font-mono text-sm text-foreground truncate">{endpoint}</span>
                    <CopyButton value={endpoint} />
                  </div>
                </li>
                <li>Open your <strong className="text-foreground font-semibold">GA4 Configuration tag</strong> and set the <strong className="text-foreground font-semibold">Server Container URL</strong> field to this variable.</li>
                <li>Preview, test, and <strong className="text-foreground font-semibold">publish</strong> your web container.</li>
              </ol>
              <div className="w-72"><VideoThumbnail title="How to configure your web container" /></div>
            </div>
          ) : (
            <div className="space-y-5">
              <ol className="space-y-3 text-sm text-muted-foreground list-decimal list-inside leading-relaxed">
                <li>Open your <strong className="text-foreground font-semibold">server container</strong> at tagmanager.google.com.</li>
                <li>Add a <strong className="text-foreground font-semibold">GA4 client</strong> — go to Clients → New → GA4.</li>
                <li>
                  <span>Set its value to your server endpoint below:</span>
                  <div className="mt-2 flex items-center gap-2 px-4 py-3 rounded-md border border-border bg-muted">
                    <span className="flex-1 font-mono text-sm text-foreground truncate">{endpoint}</span>
                    <CopyButton value={endpoint} />
                  </div>
                </li>
                <li>Create tags to forward data to your destinations (e.g. <strong className="text-foreground font-semibold">Google Analytics 4</strong>, <strong className="text-foreground font-semibold">Meta CAPI</strong>).</li>
                <li>Use <strong className="text-foreground font-semibold">Preview</strong> to verify data is flowing correctly, then publish your server container.</li>
              </ol>
              <div className="w-72"><VideoThumbnail title="How to configure your server container" /></div>
            </div>
          )}

          <a
            href="https://usercentrics.com/docs/sst/sgtm/get-started/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Need more detail? View the full GTM setup guide →
          </a>
        </div>

        {/* Fixed footer */}
        <div className="shrink-0 px-6 py-4 border-t border-border flex items-center justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={onClose}>Mark as configured</Button>
        </div>
      </motion.div>
    </div>
  );
}
