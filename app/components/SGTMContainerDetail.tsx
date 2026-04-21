'use client';

import React, { useState } from 'react';
import { ArrowLeft, MapPin, Globe, Box, Copy, Check, AlertTriangle, ArrowRight, Loader2, Info, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { AnimatePresence } from 'motion/react';
import { GTMConfigModal } from './GTMConfigModal';
import { Badge, Button, toast } from '@usercentrics/ui';

export interface ContainerData {
  id: string;
  name: string;
  config: string;
  location: string;
  domain: string;
  status: 'active' | 'no-data' | 'checking';
  created: string;
  usage?: number;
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
    <div className="flex items-center gap-2 px-4 py-3 rounded-md border border-border bg-muted">
      <span className={cn('flex-1 text-sm text-foreground truncate', mono && 'font-mono')}>{value}</span>
      <button
        onClick={handleCopy}
        className={cn(
          'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors shrink-0',
          copied ? 'bg-success text-success-foreground' : 'bg-card text-muted-foreground hover:bg-accent border border-border'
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
  const [gtmStatus, setGtmStatus] = useState<'checking' | 'active' | null>(null);
  const endpoint = `https://${container.domain}`;
  const effectiveStatus = gtmStatus ?? container.status;

  const handleMarkConfigured = () => {
    setShowGTMModal(false);
    setGtmStatus('checking');
    toast.custom((t) => (
      <div className="flex items-start gap-3 bg-card border border-border rounded-xl p-4 shadow-lg w-96">
        <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground">Verifying your GTM configuration</p>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">We're checking that your containers are connected. This usually takes a few minutes — your status will update automatically.</p>
        </div>
        <button
          onClick={() => toast.dismiss(t)}
          className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    ), { duration: 5000 });

    setTimeout(() => {
      setGtmStatus('active');
      toast.custom((t) => (
        <div className="flex items-start gap-3 bg-card border border-border rounded-xl p-4 shadow-lg w-96">
          <Check className="w-4 h-4 text-success-icon shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground">GTM configuration verified</p>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">Your containers are connected and sending data. Your container status has been updated.</p>
          </div>
          <button
            onClick={() => toast.dismiss(t)}
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ), { duration: 5000 });
    }, 5000);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Back navigation */}
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          sGTM Containers
        </button>

        {/* Page header */}
        <header className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-md bg-muted border border-border flex items-center justify-center shrink-0">
            <Box className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-semibold text-foreground">{container.name}</h1>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">Created {container.created}</p>
          </div>
        </header>

        {/* Info cards */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-card rounded-lg border border-border p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Container status</p>
            {effectiveStatus === 'active' && <Badge variant="success" size="sm">Active</Badge>}
            {effectiveStatus === 'no-data' && <Badge variant="warning" size="sm">No data received</Badge>}
            {effectiveStatus === 'checking' && (
              <Badge variant="secondary" size="sm" className="gap-1">
                <Loader2 className="w-3 h-3 animate-spin" />
                Checking…
              </Badge>
            )}
          </div>
          <div className="bg-card rounded-lg border border-border p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Domain</p>
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span className="text-sm text-foreground font-medium truncate">{container.domain}</span>
            </div>
          </div>
          <div className="bg-card rounded-lg border border-border p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Server location</p>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span className="text-sm text-foreground font-medium">{container.location}</span>
            </div>
          </div>
        </div>

        {/* No data received banner */}
        {effectiveStatus === 'no-data' && (
          <div className="bg-warning border border-warning-border rounded-lg px-5 py-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-warning-icon shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-warning-foreground">No data received yet</p>
                <p className="text-sm text-warning-foreground/80 mt-0.5">Your container hasn't received any tracking events. Connect your GTM containers to start sending data.</p>
              </div>
            </div>
            <Button onClick={() => setShowGTMModal(true)} size="sm" className="shrink-0">
              Set up GTM
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}

        {/* Container information */}
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground">Container information</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Key details for your sGTM container</p>
          </div>
          <div className="px-6 py-5 space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Container name</label>
              <p className="text-sm text-foreground font-medium">{container.name}</p>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Container config string</label>
              <CopyField value={container.config} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Server endpoint</label>
              <CopyField value={endpoint} mono />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Server location</label>
              <p className="text-sm text-foreground font-medium">{container.location}</p>
            </div>
          </div>
        </div>

      </div>

      <AnimatePresence>
        {showGTMModal && (
          <GTMConfigModal endpoint={endpoint} onClose={() => setShowGTMModal(false)} onMarkConfigured={handleMarkConfigured} />
        )}
      </AnimatePresence>
    </>
  );
}
