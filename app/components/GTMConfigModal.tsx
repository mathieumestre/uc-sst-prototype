'use client';

import React, { useState, useRef } from 'react';
import { X, Monitor, Server, Copy, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { Button } from '@usercentrics/ui';

interface GTMConfigModalProps {
  endpoint: string;
  onClose: () => void;
  onMarkConfigured?: () => void;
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
        'flex items-center gap-1.5 rounded-md transition-colors shrink-0 p-1',
        copied
          ? 'text-success-icon'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
      )}
    >
      {copied
        ? <CheckCircle2 className="w-3.5 h-3.5" />
        : <Copy className="w-3.5 h-3.5" />
      }
    </button>
  );
}

export function GTMConfigModal({ endpoint, onClose, onMarkConfigured }: GTMConfigModalProps) {
  const [activeTab, setActiveTab] = useState<'client' | 'server'>('client');
  const videoRef = useRef<HTMLVideoElement | null>(null);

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
        <div className="px-8 py-5 border-b border-border flex items-center justify-between bg-card shrink-0">
          <div>
            <h2 className="text-base font-semibold text-foreground">GTM Configuration</h2>
            <p className="text-sm text-foreground mt-0.5">Connect your web and server GTM containers to start sending data.</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-8 py-8 space-y-6">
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

            <p className="text-sm text-foreground">
              {activeTab === 'client'
                ? "Point your website's tag manager to your new server endpoint."
                : 'Set up your server container to receive and forward tracking events.'}
            </p>

            {activeTab === 'client' ? (
              <ol className="space-y-3 text-sm text-foreground list-decimal list-inside leading-relaxed">
                <li>Open your <strong className="font-semibold">web container</strong> at <a href="https://tagmanager.google.com" onClick={handleOpenGTM} className="font-medium underline underline-offset-2 hover:opacity-70 transition-opacity">tagmanager.google.com</a>.</li>
                <li>Go to <strong className="font-semibold">Variables → User-Defined Variables → New</strong> and create a Constant named <strong className="font-semibold">Server Container URL</strong>.</li>
                <li>
                  Set its value to your server endpoint below:
                  <div className="mt-2 flex items-center gap-2 px-4 py-2 rounded-md border border-border bg-muted">
                    <span className="flex-1 font-mono text-xs text-foreground truncate">{endpoint}</span>
                    <CopyButton value={endpoint} />
                  </div>
                </li>
                <li>Open your <strong className="font-semibold">GA4 Configuration tag</strong> and set the <strong className="font-semibold">Server Container URL</strong> field to this variable.</li>
                <li>Preview, test, and <strong className="font-semibold">publish</strong> your web container.</li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm text-foreground list-decimal list-inside leading-relaxed">
                <li>Open your <strong className="font-semibold">server container</strong> at <a href="https://tagmanager.google.com" onClick={handleOpenGTM} className="font-medium underline underline-offset-2 hover:opacity-70 transition-opacity">tagmanager.google.com</a>.</li>
                <li>Add a <strong className="font-semibold">GA4 client</strong> — go to Clients → New → GA4.</li>
                <li>
                  Set its value to your server endpoint below:
                  <div className="mt-2 flex items-center gap-2 px-4 py-2 rounded-md border border-border bg-muted">
                    <span className="flex-1 font-mono text-xs text-foreground truncate">{endpoint}</span>
                    <CopyButton value={endpoint} />
                  </div>
                </li>
                <li>Create tags to forward data to your destinations (e.g. <strong className="font-semibold">Google Analytics 4</strong>, <strong className="font-semibold">Meta CAPI</strong>).</li>
                <li>Use <strong className="font-semibold">Preview</strong> to verify data is flowing correctly, then publish your server container.</li>
              </ol>
            )}

            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Tutorial</p>
              <div className="w-72 aspect-video rounded-lg overflow-hidden border border-border relative">
                <video
                  ref={videoRef}
                  src="https://www.w3schools.com/html/mov_bbb.mp4"
                  className="absolute inset-0 w-full h-full block"
                  width="100%"
                  controls
                  muted
                  playsInline
                  preload="auto"
                />
              </div>
            </div>

            <a
              href="https://usercentrics.com/docs/sst/sgtm/get-started/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Need more detail? View the full GTM setup guide →
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-8 py-4 border-t border-border flex items-center justify-end gap-3 bg-card">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={onMarkConfigured ?? onClose}>Mark as configured</Button>
        </div>
      </motion.div>
    </div>
  );
}
