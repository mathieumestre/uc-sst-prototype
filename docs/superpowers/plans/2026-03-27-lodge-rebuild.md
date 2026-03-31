# Lodge Rebuild Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace every UI element in the SST prototype with `@usercentrics/ui` Lodge components, building 9 custom DS-local components for patterns Lodge doesn't yet ship.

**Architecture:** Build `components/ds-local/` (9 custom token-based components) first, then rebuild each screen file importing from both `@usercentrics/ui` and `ds-local/`. All logic, routing, and state is preserved untouched. No hardcoded hex values — Lodge CSS variables only.

**Tech Stack:** Next.js 16, React 19, TypeScript, `@usercentrics/ui@0.6.2`, Tailwind CSS v4, `lucide-react`, `motion/react`

**Verification method:** No test framework installed. Each task ends with `npm run build` (must pass with 0 errors) and a note to spot-check in `npm run dev`.

**Spec:** `docs/superpowers/specs/2026-03-27-lodge-rebuild-design.md`

**Backup:** `app-v1/` — do not modify.

---

## Chunk 1: DS-local components

### Task 1: AppHeader

**Files:**
- Create: `app/components/ds-local/AppHeader.tsx`

- [ ] **Step 1: Create AppHeader**

```tsx
'use client';

import { ReactNode } from 'react';
import { Bell, HelpCircle, Grid3X3, ChevronRight } from 'lucide-react';
import {
  Avatar, AvatarFallback,
  Badge,
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
  Button,
} from '@usercentrics/ui';
import { Tab } from '../../types';

interface Breadcrumb {
  base: string;
  sub?: string;
}

interface AppHeaderProps {
  activeTab: Tab;
  breadcrumb?: Breadcrumb | null;
}

const TAB_LABELS: Record<Tab, string> = {
  overview: 'Overview',
  sgtm: 'sGTM Containers',
  signals: 'Signals Gateways',
  cmp: 'CMP',
};

export function AppHeader({ activeTab, breadcrumb }: AppHeaderProps) {
  return (
    <TooltipProvider>
      <header className="h-12 bg-[var(--primary)] flex items-center px-4 shrink-0">
        {/* Left: logo + product name */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-md bg-[var(--brand-600)] flex items-center justify-center shrink-0">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path
                d="M7.5 1.5 L2.5 3.5 v3.5 c0 2.8 2.2 5.2 5 6.0 c2.8-0.8 5-3.2 5-6.0 V3.5 Z"
                fill="white"
                fillOpacity="0.95"
              />
            </svg>
          </div>
          <span className="text-[var(--primary-foreground)] text-sm font-semibold tracking-tight truncate">
            Server-Side Tracking
          </span>
        </div>

        {/* Breadcrumb */}
        {breadcrumb === null || breadcrumb === undefined ? (
          <>
            <div className="w-px h-4 bg-[var(--primary-foreground)]/20 mx-3 shrink-0" />
            <span className="text-[var(--primary-foreground)]/50 text-sm">{TAB_LABELS[activeTab]}</span>
          </>
        ) : breadcrumb.sub ? (
          <>
            <div className="w-px h-4 bg-[var(--primary-foreground)]/20 mx-3 shrink-0" />
            <div className="flex items-center gap-1.5 text-sm">
              <span className="text-[var(--primary-foreground)]/40">{breadcrumb.base}</span>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--primary-foreground)]/25" />
              <span className="text-[var(--primary-foreground)]/80 font-medium">{breadcrumb.sub}</span>
            </div>
          </>
        ) : (
          <>
            <div className="w-px h-4 bg-[var(--primary-foreground)]/20 mx-3 shrink-0" />
            <span className="text-[var(--primary-foreground)]/50 text-sm">{breadcrumb.base}</span>
          </>
        )}

        <div className="flex-1" />

        {/* Right: badge + icons + avatar */}
        <div className="flex items-center gap-1 w-52 justify-end shrink-0">
          <Badge variant="outline" className="border-[var(--brand-400)]/50 text-[var(--primary-foreground)]/70 text-xs mr-1">
            Starter
          </Badge>
          {[
            { icon: HelpCircle, label: 'Help' },
            { icon: Bell, label: 'Notifications' },
            { icon: Grid3X3, label: 'Apps' },
          ].map(({ icon: Icon, label }) => (
            <Tooltip key={label}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-7 h-7 text-[var(--primary-foreground)]/60 hover:text-[var(--primary-foreground)] hover:bg-[var(--primary-foreground)]/10"
                >
                  <Icon className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{label}</TooltipContent>
            </Tooltip>
          ))}
          <Avatar className="ml-1 w-7 h-7 shrink-0">
            <AvatarFallback className="bg-[var(--brand-600)] text-[var(--primary-foreground)] text-[11px] font-semibold">
              OL
            </AvatarFallback>
          </Avatar>
        </div>
      </header>
    </TooltipProvider>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```
Expected: build passes, 0 TypeScript errors.

- [ ] **Step 3: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/ds-local/AppHeader.tsx && git commit -m "feat: add ds-local AppHeader component"
```

---

### Task 2: AppSidebar

**Files:**
- Create: `app/components/ds-local/AppSidebar.tsx`

- [ ] **Step 1: Create AppSidebar**

```tsx
'use client';

import React from 'react';
import { LayoutGrid, Box, Share2, ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Tab } from '../../types';
import {
  Avatar, AvatarFallback,
  Button,
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
  Separator,
} from '@usercentrics/ui';

interface AppSidebarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function AppSidebar({ activeTab, onTabChange }: AppSidebarProps) {
  const topNav = [
    { id: 'overview' as const, label: 'Overview', icon: LayoutGrid },
  ];

  const solutionsNav = [
    { id: 'sgtm' as const, label: 'sGTM Containers', icon: Box },
    { id: 'signals' as const, label: 'Signals Gateways', icon: Share2 },
  ];

  const renderNavItem = (item: { id: Tab; label: string; icon: React.ElementType }) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <Button
        key={item.id}
        variant="ghost"
        onClick={() => onTabChange(item.id)}
        className={cn(
          'w-full justify-start gap-2.5 px-3 py-2 h-auto text-sm mb-0.5',
          isActive
            ? 'bg-[var(--sidebar-accent)] text-[var(--sidebar-accent-foreground)] font-medium'
            : 'text-[var(--muted-foreground)] hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-accent-foreground)]'
        )}
      >
        <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-[var(--sidebar-primary)]' : 'text-[var(--muted-foreground)]')} />
        {item.label}
      </Button>
    );
  };

  return (
    <aside className="w-52 border-r border-[var(--sidebar-border)] bg-[var(--sidebar)] flex flex-col shrink-0 overflow-y-auto">
      {/* Billing Account */}
      <div className="px-3 py-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="w-full justify-start gap-2.5 px-2 py-2 h-auto hover:bg-[var(--sidebar-accent)]"
            >
              <Avatar className="w-7 h-7 shrink-0">
                <AvatarFallback className="bg-[var(--brand-600)] text-[var(--primary-foreground)] text-xs font-bold">
                  VI
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-left min-w-0">
                <p className="text-[10px] text-[var(--muted-foreground)]">Billing Account</p>
                <p className="text-xs font-semibold text-[var(--sidebar-foreground)] truncate">Vandelay Industries</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[var(--muted-foreground)] shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem>Switch account</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Separator className="bg-[var(--sidebar-border)]" />

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-4">
        <div>{topNav.map(renderNavItem)}</div>
        <div>
          <p className="px-3 mb-1 text-[10px] font-semibold text-[var(--muted-foreground)] uppercase tracking-widest">
            Solutions
          </p>
          {solutionsNav.map(renderNavItem)}
        </div>
      </nav>
    </aside>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```

- [ ] **Step 3: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/ds-local/AppSidebar.tsx && git commit -m "feat: add ds-local AppSidebar component"
```

---

### Task 3: DataTable

**Files:**
- Create: `app/components/ds-local/DataTable.tsx`

- [ ] **Step 1: Create DataTable**

```tsx
import React from 'react';

interface Column<T> {
  key: string;
  label: string;
  render?: (value: unknown, row: T) => React.ReactNode;
}

interface DataTableProps<T extends Record<string, unknown>> {
  columns: Column<T>[];
  rows: T[];
}

export function DataTable<T extends Record<string, unknown>>({ columns, rows }: DataTableProps<T>) {
  return (
    <div className="bg-[var(--card)] rounded-lg border border-[var(--border)] overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-[var(--muted)] border-b border-[var(--border)]">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-5 py-3 text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="text-[var(--muted-foreground)] text-sm text-center py-8"
              >
                No data
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={i}
                className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--accent)] transition-colors cursor-pointer group"
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-5 py-4 text-sm text-[var(--foreground)]">
                    {col.render
                      ? col.render(row[col.key], row)
                      : String(row[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```

- [ ] **Step 3: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/ds-local/DataTable.tsx && git commit -m "feat: add ds-local DataTable component"
```

---

### Task 4: WizardStepper

**Files:**
- Create: `app/components/ds-local/WizardStepper.tsx`

- [ ] **Step 1: Create WizardStepper**

```tsx
import { CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';

interface WizardStepperProps {
  steps: string[];
  currentStep: number;
  maxReached: number;
  onStepClick: (i: number) => void;
}

export function WizardStepper({ steps, currentStep, maxReached, onStepClick }: WizardStepperProps) {
  return (
    <nav className="px-6 py-8 space-y-5">
      {steps.map((step, idx) => {
        const isCompleted = idx < maxReached;
        const isActive = idx === currentStep;
        const isPending = idx > maxReached;

        return (
          <button
            key={idx}
            onClick={() => onStepClick(idx)}
            disabled={isPending}
            className={cn(
              'flex items-center gap-3 w-full text-left transition-all group',
              isPending ? 'opacity-35 pointer-events-none' : 'cursor-pointer',
              isCompleted && !isActive && 'opacity-40'
            )}
          >
            <div className="shrink-0">
              {isCompleted ? (
                <div className="w-6 h-6 rounded-full bg-[var(--success)]/30 flex items-center justify-center">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success-icon)]" />
                </div>
              ) : isActive ? (
                <div className="w-6 h-6 rounded-full bg-[var(--primary)] flex items-center justify-center text-[var(--primary-foreground)] text-[10px] font-semibold">
                  {idx + 1}
                </div>
              ) : (
                <div className="w-6 h-6 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] text-[10px] font-semibold group-hover:border-[var(--ring)] transition-colors">
                  {idx + 1}
                </div>
              )}
            </div>
            <span
              className={cn(
                'text-sm transition-colors',
                isActive
                  ? 'text-[var(--foreground)] font-semibold'
                  : isCompleted
                  ? 'text-[var(--muted-foreground)]'
                  : 'text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]'
              )}
            >
              {step}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```

- [ ] **Step 3: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/ds-local/WizardStepper.tsx && git commit -m "feat: add ds-local WizardStepper component"
```

---

### Task 5: CircularProgress

**Files:**
- Create: `app/components/ds-local/CircularProgress.tsx`

- [ ] **Step 1: Create CircularProgress**

```tsx
interface CircularProgressProps {
  value: number; // 0–100
  size?: number; // default 52, minimum 24
}

export function CircularProgress({ value, size = 52 }: CircularProgressProps) {
  const clampedSize = Math.max(24, size);
  const r = (clampedSize / 2) - 4;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - Math.max(0, Math.min(100, value)) / 100);

  return (
    <svg
      width={clampedSize}
      height={clampedSize}
      viewBox={`0 0 ${clampedSize} ${clampedSize}`}
      className="-rotate-90"
    >
      <circle
        cx={clampedSize / 2}
        cy={clampedSize / 2}
        r={r}
        fill="none"
        stroke="var(--border)"
        strokeWidth={4}
      />
      <circle
        cx={clampedSize / 2}
        cy={clampedSize / 2}
        r={r}
        fill="none"
        stroke="var(--primary)"
        strokeWidth={4}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-all duration-500"
      />
    </svg>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```

- [ ] **Step 3: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/ds-local/CircularProgress.tsx && git commit -m "feat: add ds-local CircularProgress component"
```

---

### Task 6: VideoPlaceholder and DnsBlock

**Files:**
- Create: `app/components/ds-local/VideoPlaceholder.tsx`
- Create: `app/components/ds-local/DnsBlock.tsx`

- [ ] **Step 1: Create VideoPlaceholder**

```tsx
import { Play } from 'lucide-react';

interface VideoPlaceholderProps {
  title: string;
}

export function VideoPlaceholder({ title }: VideoPlaceholderProps) {
  return (
    <div className="w-72 rounded-lg border border-[var(--border)] overflow-hidden cursor-pointer hover:border-[var(--ring)] transition-colors group bg-[var(--muted)]">
      <div className="aspect-video bg-[var(--muted)] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full bg-[var(--card)] shadow-sm flex items-center justify-center text-[var(--muted-foreground)] group-hover:scale-105 transition-transform">
          <Play className="w-4 h-4 fill-current ml-0.5" />
        </div>
      </div>
      <div className="px-3 py-2 border-t border-[var(--border)]">
        <p className="text-xs text-[var(--muted-foreground)] font-medium">{title}</p>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create DnsBlock**

```tsx
'use client';

import { useState } from 'react';
import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@usercentrics/ui';
import { Copy, CheckCircle2 } from 'lucide-react';

interface DnsRecord {
  type: string;
  name: string;
  value: string;
}

interface DnsBlockProps {
  records: DnsRecord[];
}

function CopyRowButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <TooltipProvider>
      <Tooltip open={copied || undefined}>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-7 px-2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            {copied ? (
              <CheckCircle2 className="w-3 h-3 text-[var(--success-icon)]" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{copied ? 'Copied!' : 'Copy'}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function DnsBlock({ records }: DnsBlockProps) {
  return (
    <div className="bg-[var(--muted)] rounded-lg border border-[var(--border)] overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-[var(--border)]">
          <tr>
            <th className="px-4 py-3 text-xs font-semibold text-[var(--muted-foreground)]">Type</th>
            <th className="px-4 py-3 text-xs font-semibold text-[var(--muted-foreground)]">Host</th>
            <th className="px-4 py-3 text-xs font-semibold text-[var(--muted-foreground)]">Value</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {records.map((rec, i) => (
            <tr key={i}>
              <td className="px-4 py-3.5 text-xs font-bold text-[var(--foreground)]">{rec.type}</td>
              <td className="px-4 py-3.5 font-mono text-xs text-[var(--muted-foreground)]">{rec.name}</td>
              <td className="px-4 py-3.5 font-mono text-xs text-[var(--foreground)]">{rec.value}</td>
              <td className="px-4 py-3.5 text-right">
                <CopyRowButton value={rec.value} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```

- [ ] **Step 4: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/ds-local/VideoPlaceholder.tsx app/components/ds-local/DnsBlock.tsx && git commit -m "feat: add ds-local VideoPlaceholder and DnsBlock components"
```

---

### Task 7: EmailDraft

**Files:**
- Create: `app/components/ds-local/EmailDraft.tsx`

- [ ] **Step 1: Create EmailDraft**

```tsx
'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@usercentrics/ui';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface EmailDraftProps {
  subject: string;
  body: string;
}

export function EmailDraft({ subject, body }: EmailDraftProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-[var(--muted)] border border-[var(--border)] p-5 rounded-lg space-y-3">
      <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
        Can&apos;t edit DNS yourself? We&apos;ve drafted an email to your IT team.
      </p>
      <Button
        variant="ghost"
        onClick={() => setOpen(!open)}
        className="h-auto p-0 text-[var(--foreground)] font-semibold text-sm hover:bg-transparent gap-1"
      >
        {open ? 'Hide email draft' : 'Show email draft'}
        <ChevronDown
          className={cn('w-4 h-4 transition-transform', open && 'rotate-180')}
        />
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 rounded-lg border border-[var(--border)] bg-[var(--card)] overflow-hidden">
              <div className="px-4 pt-4 pb-3 space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-[10px] font-semibold text-[var(--muted-foreground)] uppercase tracking-wider shrink-0 w-14">To</span>
                    <span className="text-xs text-[var(--muted-foreground)]">IT Team</span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-[10px] font-semibold text-[var(--muted-foreground)] uppercase tracking-wider shrink-0 w-14">Subject</span>
                    <span className="text-xs font-semibold text-[var(--foreground)]">{subject}</span>
                  </div>
                </div>
                <div className="border-t border-[var(--border)]" />
                <div className="text-xs text-[var(--muted-foreground)] leading-relaxed whitespace-pre-wrap">{body}</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```

- [ ] **Step 3: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/ds-local/EmailDraft.tsx && git commit -m "feat: add ds-local EmailDraft component"
```

---

### Task 8: ConfettiBurst

**Files:**
- Create: `app/components/ds-local/ConfettiBurst.tsx`

- [ ] **Step 1: Create ConfettiBurst**

```tsx
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';

export function ConfettiBurst() {
  const [colors, setColors] = useState<string[]>([]);

  useEffect(() => {
    // Resolve Lodge CSS variables to actual color values at runtime
    const style = getComputedStyle(document.documentElement);
    const resolve = (token: string) => style.getPropertyValue(token).trim();
    setColors([
      resolve('--brand-400'),
      resolve('--brand-600'),
      resolve('--success-icon'),
      resolve('--warning-icon'),
      resolve('--destructive'),
      resolve('--muted-foreground'),
      resolve('--primary'),
    ]);
  }, []);

  const [particles] = useState(() =>
    Array.from({ length: 45 }, (_, i) => ({
      id: i,
      x: 10 + Math.random() * 80,
      colorIndex: Math.floor(Math.random() * 7),
      delay: Math.random() * 0.6,
      duration: 1.0 + Math.random() * 0.8,
      size: 5 + Math.random() * 6,
      rotate: Math.random() > 0.5 ? 420 : -420,
      isCircle: Math.random() > 0.4,
    }))
  );

  if (colors.length === 0) return null;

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
            background: colors[p.colorIndex] || colors[0],
          }}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```

- [ ] **Step 3: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/ds-local/ConfettiBurst.tsx && git commit -m "feat: add ds-local ConfettiBurst component"
```

---

## Chunk 2: Layout and screens

### Task 9: Layout.tsx

Replace `app/components/Layout.tsx` with Lodge + ds-local components. Sidebar.tsx becomes unused — delete it after Layout is updated.

**Files:**
- Modify: `app/components/Layout.tsx`
- Delete: `app/components/Sidebar.tsx` (replaced by AppSidebar inside Layout)

- [ ] **Step 1: Rewrite Layout.tsx**

```tsx
'use client';

import { ReactNode } from 'react';
import { AppHeader } from './ds-local/AppHeader';
import { AppSidebar } from './ds-local/AppSidebar';
import { Link } from '@usercentrics/ui';
import { Tab } from '../types';

interface Breadcrumb {
  base: string;
  sub?: string;
}

interface LayoutProps {
  children: ReactNode;
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  breadcrumb?: Breadcrumb | null;
}

export function Layout({ children, activeTab, onTabChange, breadcrumb }: LayoutProps) {
  return (
    <div className="h-screen flex flex-col">
      <AppHeader activeTab={activeTab} breadcrumb={breadcrumb} />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <AppSidebar activeTab={activeTab} onTabChange={onTabChange} />
        <main className="flex-1 overflow-y-auto bg-[var(--background)]">
          <div className="max-w-6xl mx-auto px-8 py-8">
            {children}
          </div>
        </main>
      </div>

      <footer className="border-t border-[var(--border)] py-4 px-8 bg-[var(--card)] shrink-0">
        <p className="text-center text-xs text-[var(--muted-foreground)]">
          <Link href="#" variant="muted" className="text-xs">Privacy Settings</Link>
          {' · '}
          <Link href="#" variant="muted" className="text-xs">Privacy Policy</Link>
          {' · '}
          <Link href="#" variant="muted" className="text-xs">Terms and conditions</Link>
        </p>
      </footer>
    </div>
  );
}
```

- [ ] **Step 2: Delete Sidebar.tsx**

```bash
rm /Users/mathieu.mestre/uc-sst-prototype/app/components/Sidebar.tsx
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```

- [ ] **Step 4: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/Layout.tsx && git rm app/components/Sidebar.tsx && git commit -m "feat: rebuild Layout with AppHeader + AppSidebar Lodge components"
```

---

### Task 10: Overview.tsx

**Files:**
- Modify: `app/components/Overview.tsx`

- [ ] **Step 1: Rewrite Overview.tsx**

```tsx
'use client';

import React from 'react';
import { CheckCircle2, ArrowRight, Clock, Box, Share2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { SGTMState, SignalsState, SetupStatus } from '../types';
import { motion } from 'motion/react';
import {
  Badge,
  Button,
  Card, CardContent, CardHeader, CardTitle,
  Progress,
  Link,
} from '@usercentrics/ui';

interface OverviewProps {
  sgtm: SGTMState;
  signals: SignalsState;
  onStartSGTM: () => void;
  onStartSignals: () => void;
  onOpenStep: (type: 'sgtm' | 'signals', step: number) => void;
  onViewContainer: () => void;
}

export const Overview: React.FC<OverviewProps> = ({
  sgtm, signals, onStartSGTM, onStartSignals, onOpenStep, onViewContainer,
}) => {
  const isBothInProgress = sgtm.status !== 'idle' && signals.status !== 'idle';

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-[var(--foreground)] mb-1">
          {sgtm.status === 'idle' && signals.status === 'idle' ? "Let's get started" : 'Overview'}
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          {sgtm.status === 'idle' && signals.status === 'idle'
            ? 'Based on your onboarding answers, Server GTM is the best fit for your account. Complete the steps below to get started.'
            : 'Track the progress of your server-side tracking products below.'}
        </p>
      </header>

      <div className={cn('grid gap-5', isBothInProgress ? 'grid-cols-2 max-w-[900px]' : 'grid-cols-1 max-w-[600px]')}>
        <SetupCard
          title={sgtm.status === 'completed' ? 'sGTM container active' : 'sGTM container setup'}
          subtitle={
            sgtm.status === 'completed'
              ? 'Your server-side tracking infrastructure is deployed and actively processing requests.'
              : 'Deploy a server-side container and start sending cleaner, more reliable tracking data.'
          }
          icon={<Box className="w-4 h-4 text-[var(--foreground)]" />}
          status={sgtm.status}
          currentStep={sgtm.currentStep}
          maxStepReached={sgtm.maxStepReached}
          steps={[
            { title: 'Set up your container', description: 'Connect your Google Tag Manager server container configuration to our infrastructure.' },
            { title: 'Create your custom domain', description: 'Configure your DNS records to proxy tracking requests through your own branded domain.' },
            { title: 'Send your first request', description: 'Verify that events are flowing correctly through your client and server-side setup.' },
          ]}
          onStart={onStartSGTM}
          onOpenStep={(step) => onOpenStep('sgtm', step)}
          onView={onViewContainer}
          otherProductLink={
            signals.status === 'idle' ? (
              <Link
                onClick={onStartSignals}
                className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
              >
                Looking to set up Signals Gateway instead? →
              </Link>
            ) : null
          }
        />

        {(signals.status !== 'idle' || isBothInProgress) && (
          <SetupCard
            title={signals.status === 'completed' ? 'Meta CAPI Gateway active' : 'Meta Conversions API Gateway'}
            subtitle={
              signals.status === 'completed'
                ? 'Your Conversions API Gateway is successfully connected and sending events to Meta.'
                : 'The fastest way to implement Meta CAPI without writing a single line of code.'
            }
            icon={<Share2 className="w-4 h-4 text-[var(--foreground)]" />}
            status={signals.status}
            currentStep={signals.currentStep}
            maxStepReached={signals.maxStepReached}
            steps={[
              { title: 'Gateway Info', description: 'Provide basic information about your gateway setup.' },
              { title: 'Pipeline & Connection', description: 'Connect your Meta pixel and CAPI access token to start sending data.' },
              { title: 'Domain & Verification', description: 'Configure your custom domain and verify that events are flowing correctly.' },
            ]}
            onStart={onStartSignals}
            onOpenStep={(step) => onOpenStep('signals', step)}
            onView={() => {}}
            otherProductLink={
              sgtm.status === 'idle' ? (
                <Link
                  onClick={onStartSGTM}
                  className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
                >
                  Looking to set up Server GTM instead? →
                </Link>
              ) : null
            }
          />
        )}
      </div>
    </div>
  );
};

interface Step {
  title: string;
  description: string;
}

interface SetupCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  status: SetupStatus;
  currentStep: number;
  maxStepReached: number;
  steps: Step[];
  onStart: () => void;
  onOpenStep: (step: number) => void;
  onView: () => void;
  otherProductLink: React.ReactNode;
}

function SetupCard({
  title, subtitle, icon, status, currentStep, maxStepReached,
  steps, onStart, onOpenStep, onView, otherProductLink,
}: SetupCardProps) {
  const progress = status === 'completed' ? 100 : (maxStepReached / steps.length) * 100;
  const completedCount = status === 'completed' ? steps.length : maxStepReached;

  return (
    <div className="space-y-3">
      <Card>
        <CardHeader className="pb-0">
          <div className="w-9 h-9 rounded-md bg-[var(--muted)] border border-[var(--border)] flex items-center justify-center mb-3">
            {icon}
          </div>
          <div className="flex items-center gap-2.5 mb-1">
            <CardTitle className="text-base">{title}</CardTitle>
            {status === 'completed' ? (
              <Badge variant="success" className="shrink-0">Setup complete</Badge>
            ) : (
              <span className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                <Clock className="w-3 h-3" /> ~10 min
              </span>
            )}
          </div>
          <p className="text-sm text-[var(--muted-foreground)] leading-relaxed mb-3">{subtitle}</p>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--foreground)]">
                {status === 'completed' ? 'All steps completed' : `${completedCount} of ${steps.length} steps completed`}
              </span>
              <span className="text-xs text-[var(--muted-foreground)]">{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className={cn(
                  'h-full rounded-full',
                  status === 'completed' ? 'bg-[var(--success-icon)]' : 'bg-[var(--primary)]'
                )}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-4 flex flex-col">
          <div className="space-y-1.5 mb-4">
            {steps.map((step, idx) => {
              const isCompleted = status === 'completed' || (status === 'in-progress' && idx < maxStepReached);
              const isCurrent = (status === 'in-progress' && idx === maxStepReached) || (status === 'idle' && idx === 0);
              const isPending = status === 'in-progress' && idx > maxStepReached;
              const isIdleStep = status === 'idle' && idx > 0;
              const isDisabled = isPending || isIdleStep;

              return (
                <button
                  key={idx}
                  disabled={isDisabled}
                  onClick={() => {
                    if (status === 'idle' && idx === 0) onStart();
                    else if (!isDisabled) onOpenStep(idx);
                  }}
                  className={cn(
                    'w-full flex items-start gap-3 px-3 py-2.5 rounded-md text-left transition-all border',
                    isCurrent ? 'bg-[var(--muted)] border-[var(--border)] shadow-sm' : 'bg-[var(--card)] border-[var(--border)]/50',
                    !isDisabled && !isCurrent && 'hover:bg-[var(--muted)] hover:border-[var(--border)]',
                    isDisabled && 'opacity-50 cursor-default'
                  )}
                >
                  <div className="shrink-0 mt-0.5">
                    {isCompleted ? (
                      <div className="w-6 h-6 rounded-full bg-[var(--success)]/30 border border-[var(--success-border)] flex items-center justify-center">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success-icon)]" />
                      </div>
                    ) : isCurrent ? (
                      <div className="w-6 h-6 rounded-full bg-[var(--primary)] flex items-center justify-center text-[var(--primary-foreground)] text-[10px] font-bold">
                        {idx + 1}
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] text-[10px] font-semibold">
                        {idx + 1}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <span className={cn(
                        'text-sm font-medium',
                        isCurrent ? 'text-[var(--foreground)]' : isCompleted ? 'text-[var(--muted-foreground)]' : 'text-[var(--border)]'
                      )}>
                        {step.title}
                      </span>
                      {isCurrent && (status === 'in-progress' || status === 'idle') && (
                        <Badge variant="warning" className="shrink-0 text-xs">Action required</Badge>
                      )}
                    </div>
                    <p className={cn('text-xs leading-relaxed', isCurrent ? 'text-[var(--muted-foreground)]' : 'text-[var(--muted-foreground)]/60')}>
                      {step.description}
                    </p>
                  </div>

                  <ArrowRight className={cn('w-3.5 h-3.5 shrink-0 self-center', isCurrent ? 'text-[var(--muted-foreground)]' : 'text-[var(--border)]')} />
                </button>
              );
            })}
          </div>

          <div className="mt-auto">
            {status === 'idle' ? (
              <Button onClick={onStart} className="w-full gap-2">
                Start setup <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            ) : status === 'completed' ? (
              <Button onClick={onView} className="w-full">View container</Button>
            ) : (
              <Button onClick={() => onOpenStep(maxStepReached)} className="w-full gap-2">
                Resume setup <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {otherProductLink && <div>{otherProductLink}</div>}
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```

- [ ] **Step 3: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/Overview.tsx && git commit -m "feat: rebuild Overview with Lodge Card, Progress, Badge, Button"
```

---

### Task 11: SGTMContainers.tsx

**Files:**
- Modify: `app/components/SGTMContainers.tsx`

- [ ] **Step 1: Rewrite SGTMContainers.tsx**

```tsx
'use client';

import React from 'react';
import { Box, CheckCircle2, Shield, Zap, ExternalLink, Plus, ArrowRight, Play } from 'lucide-react';
import { SGTMState } from '../types';
import { Button, Badge, Card, CardContent, CardHeader, CardTitle, Link } from '@usercentrics/ui';
import { DataTable } from './ds-local/DataTable';
import { CircularProgress } from './ds-local/CircularProgress';

interface SGTMContainersProps {
  state: SGTMState;
  onStartSetup: () => void;
  onViewSignals: () => void;
}

export const SGTMContainers: React.FC<SGTMContainersProps> = ({ state, onStartSetup, onViewSignals }) => {
  const isSetupComplete = state.status === 'completed';
  const isInProgress = state.status === 'in-progress';

  const containerRows = isSetupComplete ? [
    {
      name: 'Production Container',
      status: 'active',
      domain: `${state.subdomain || 'tagging'}.${state.domain || 'example.com'}`,
      created: 'Mar 24, 2026',
      actions: '',
    },
  ] : [];

  const containerColumns = [
    { key: 'name', label: 'Name', render: (v: unknown) => <span className="font-medium text-[var(--foreground)]">{String(v)}</span> },
    {
      key: 'status', label: 'Status', render: () => (
        <Badge variant="success" className="gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-[var(--success-icon)]" />
          Active
        </Badge>
      ),
    },
    { key: 'domain', label: 'Domain', render: (v: unknown) => <span className="text-[var(--muted-foreground)]">{String(v)}</span> },
    { key: 'created', label: 'Created', render: (v: unknown) => <span className="text-[var(--muted-foreground)]">{String(v)}</span> },
    {
      key: 'actions', label: '', render: () => (
        <Button variant="ghost" size="sm" className="gap-1.5 ml-auto flex">
          Manage <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      ),
    },
  ];

  const stepLabel = state.currentStep === 0
    ? 'Connect Domain' : state.currentStep === 1
    ? 'Configure DNS' : state.currentStep === 2
    ? 'Setup GTM' : 'Verify Connection';

  const resumeLabel = state.currentStep === 0
    ? 'Set Up Container' : state.currentStep === 1
    ? 'Configure Domain' : 'Send First Request';

  const progressValue = ((state.currentStep + 1) / 4) * 100;

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)] mb-1">sGTM Containers</h1>
          <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
            Full server-side tag management with complete control over your tracking infrastructure.
          </p>
        </div>
        {isSetupComplete && (
          <Button onClick={onStartSetup} size="sm" className="gap-1.5 shrink-0">
            <Plus className="w-3.5 h-3.5" /> New Container
          </Button>
        )}
      </header>

      {isSetupComplete && (
        <div className="space-y-4">
          <h2 className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Active Containers</h2>
          <DataTable columns={containerColumns} rows={containerRows} />
        </div>
      )}

      {isInProgress && (
        <div className="bg-[var(--warning)]/30 border border-[var(--warning-border)] rounded-lg p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[var(--warning)]/20 flex items-center justify-center text-[var(--warning-foreground)] relative shrink-0">
              <Play className="w-5 h-5 fill-current" />
              <div className="absolute inset-0">
                <CircularProgress value={progressValue} size={48} />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Resume Container Setup</h3>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Step {state.currentStep + 1} of 4: {stepLabel}
              </p>
            </div>
          </div>
          <Button onClick={onStartSetup} size="sm" className="gap-1.5 shrink-0">
            {resumeLabel} <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}

      <div className="grid grid-cols-5 gap-5">
        <Card className="col-span-3 flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-[var(--muted)] flex items-center justify-center">
                <Box className="w-4 h-4 text-[var(--muted-foreground)]" />
              </div>
              <CardTitle className="text-base">About sGTM</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-1 justify-between">
            <div className="space-y-4">
              <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                Server-side Google Tag Manager (sGTM) moves your tracking tags from the user&apos;s browser to a secure server.
                This gives you full control over the data sent to third-party platforms while improving your site&apos;s performance.
              </p>
              <div className="pt-4 border-t border-[var(--border)]">
                <h4 className="text-sm font-semibold text-[var(--foreground)] mb-1.5">Typical Use Case</h4>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                  Enterprise-level tracking where you need to control data flow, enrich events server-side, and ensure maximum
                  data quality across multiple platforms like GA4, Facebook, and TikTok.
                </p>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-[var(--border)] flex items-center gap-3">
              {state.status === 'idle' && (
                <Button onClick={onStartSetup} size="sm" className="gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Create Container
                </Button>
              )}
              <Button variant="outline" size="sm" className="gap-1.5">
                Documentation <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Key Benefits</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {[
                { title: 'Ad Blocker Resilience', icon: Shield, desc: 'Bypass tracking prevention by serving scripts from your own domain.' },
                { title: 'Data Accuracy', icon: CheckCircle2, desc: 'Improve attribution accuracy by up to 30% with first-party cookies.' },
                { title: 'Performance Boost', icon: Zap, desc: 'Reduce client-side script load and improve page speed significantly.' },
              ].map((b) => (
                <li key={b.title} className="flex gap-3">
                  <b.icon className="w-4 h-4 shrink-0 mt-0.5 text-[var(--muted-foreground)]" />
                  <div>
                    <h4 className="text-sm font-medium text-[var(--foreground)]">{b.title}</h4>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5 leading-relaxed">{b.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div>
        <Link
          onClick={onViewSignals}
          className="group flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer font-medium"
        >
          Need something simpler? Try Signals Gateway
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```

- [ ] **Step 3: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/SGTMContainers.tsx && git commit -m "feat: rebuild SGTMContainers with Lodge components"
```

---

### Task 12: SignalsGateway.tsx

**Files:**
- Modify: `app/components/SignalsGateway.tsx`

- [ ] **Step 1: Rewrite SignalsGateway.tsx**

```tsx
'use client';

import React from 'react';
import { Zap, CheckCircle2, Shield, ExternalLink, Plus, ArrowRight, Play, Share2 } from 'lucide-react';
import { SignalsState } from '../types';
import { Button, Badge, Card, CardContent, CardHeader, CardTitle, Link } from '@usercentrics/ui';
import { DataTable } from './ds-local/DataTable';
import { CircularProgress } from './ds-local/CircularProgress';

interface SignalsGatewayProps {
  state: SignalsState;
  onStartSetup: () => void;
  onViewSGTM: () => void;
}

export const SignalsGateway: React.FC<SignalsGatewayProps> = ({ state, onStartSetup, onViewSGTM }) => {
  const isSetupComplete = state.status === 'completed';
  const isInProgress = state.status === 'in-progress';

  const gatewayRows = isSetupComplete ? [
    {
      name: state.gatewayName || 'Meta Production Gateway',
      status: 'active',
      platform: 'Meta (CAPI)',
      created: 'Mar 24, 2026',
      actions: '',
    },
  ] : [];

  const gatewayColumns = [
    { key: 'name', label: 'Name', render: (v: unknown) => <span className="font-medium text-[var(--foreground)]">{String(v)}</span> },
    {
      key: 'status', label: 'Status', render: () => (
        <Badge variant="success" className="gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-[var(--success-icon)]" />
          Active
        </Badge>
      ),
    },
    { key: 'platform', label: 'Platform', render: (v: unknown) => <span className="text-[var(--muted-foreground)]">{String(v)}</span> },
    { key: 'created', label: 'Created', render: (v: unknown) => <span className="text-[var(--muted-foreground)]">{String(v)}</span> },
    {
      key: 'actions', label: '', render: () => (
        <Button variant="ghost" size="sm" className="gap-1.5 ml-auto flex">
          Manage <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      ),
    },
  ];

  const stepLabel = state.currentStep === 0
    ? 'Gateway Info' : state.currentStep === 1
    ? 'Configure Pipeline' : state.currentStep === 2
    ? 'Connect Domain' : 'Verify Setup';

  const resumeLabel = state.currentStep === 0
    ? 'Set Up Gateway' : state.currentStep === 1
    ? 'Configure Pipeline' : 'Connect Domain';

  const progressValue = ((state.currentStep + 1) / 4) * 100;

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)] mb-1">Signals Gateways</h1>
          <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
            The fastest way to implement server-side event forwarding for platforms like Meta Conversions API.
          </p>
        </div>
        {isSetupComplete && (
          <Button onClick={onStartSetup} size="sm" className="gap-1.5 shrink-0">
            <Plus className="w-3.5 h-3.5" /> New Gateway
          </Button>
        )}
      </header>

      {isSetupComplete && (
        <div className="space-y-4">
          <h2 className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Active Gateways</h2>
          <DataTable columns={gatewayColumns} rows={gatewayRows} />
        </div>
      )}

      {isInProgress && (
        <div className="bg-[var(--warning)]/30 border border-[var(--warning-border)] rounded-lg p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[var(--warning)]/20 flex items-center justify-center text-[var(--warning-foreground)] relative shrink-0">
              <Play className="w-5 h-5 fill-current" />
              <div className="absolute inset-0">
                <CircularProgress value={progressValue} size={48} />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Resume Gateway Setup</h3>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Step {state.currentStep + 1} of 4: {stepLabel}
              </p>
            </div>
          </div>
          <Button onClick={onStartSetup} size="sm" className="gap-1.5 shrink-0">
            {resumeLabel} <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}

      <div className="grid grid-cols-5 gap-5">
        <Card className="col-span-3 flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-[var(--muted)] flex items-center justify-center">
                <Share2 className="w-4 h-4 text-[var(--muted-foreground)]" />
              </div>
              <CardTitle className="text-base">About Signals Gateway</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-1 justify-between">
            <div className="space-y-4">
              <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                Signals Gateway is a streamlined solution for server-side event forwarding. It automatically maps your website
                events to platform-specific APIs like Meta Conversions API, bypassing browser limitations without the need for
                a full sGTM container.
              </p>
              <div className="pt-4 border-t border-[var(--border)]">
                <h4 className="text-sm font-semibold text-[var(--foreground)] mb-1.5">No manual tagging required</h4>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                  It&apos;s a self-served integration that handles infrastructure and data mapping automatically. You don&apos;t need to
                  write custom code or manage complex server configurations.
                </p>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-[var(--border)] flex items-center gap-3">
              {state.status === 'idle' && (
                <Button onClick={onStartSetup} size="sm" className="gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Create Gateway
                </Button>
              )}
              <Button variant="outline" size="sm" className="gap-1.5">
                Documentation <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Key Benefits</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {[
                { title: 'Bypass Ad Blockers', icon: Shield, desc: 'Overcome cookie restrictions and browser-based tracking prevention.' },
                { title: 'Improve Attribution', icon: CheckCircle2, desc: 'Boost your ad performance with more reliable conversion signals.' },
                { title: 'Reduce CPA', icon: Zap, desc: 'Lower your cost per acquisition by providing better data to ad algorithms.' },
              ].map((b) => (
                <li key={b.title} className="flex gap-3">
                  <b.icon className="w-4 h-4 shrink-0 mt-0.5 text-[var(--muted-foreground)]" />
                  <div>
                    <h4 className="text-sm font-medium text-[var(--foreground)]">{b.title}</h4>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5 leading-relaxed">{b.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div>
        <Link
          onClick={onViewSGTM}
          className="group flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer font-medium"
        >
          Need broader platform coverage? Try Server GTM
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```

- [ ] **Step 3: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/SignalsGateway.tsx && git commit -m "feat: rebuild SignalsGateway with Lodge components"
```

---

## Chunk 3: SetupWizard

### Task 13: SetupWizard.tsx

Most complex component. Uses Lodge Input, Textarea, Field, Alert, RadioGroup, RadioGroupItem, Button, Spinner, Badge, Link + all ds-local components.

> **Note — Dialog deviation:** The wizard uses a custom `fixed inset-0` overlay with `motion/react` entrance/exit animations (`scale + y + opacity`) rather than Lodge `Dialog`/`DialogContent`. This is intentional: Lodge's Dialog does not support `motion/react` AnimatePresence exit animations, `max-w-6xl` sizing, or `backdrop-blur-sm`. The wizard is already wrapped in `AnimatePresence` in `page.tsx`. All visual tokens (`--card`, `--border`, `--muted`) are used as specified — only the shell component deviates.

**Files:**
- Modify: `app/components/SetupWizard.tsx`

- [ ] **Step 1: Rewrite SetupWizard.tsx**

```tsx
'use client';

import {
  X, CheckCircle2, ArrowRight, Box, Share2,
  PartyPopper, Monitor, Server,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { SGTMState, SignalsState } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect, useRef } from 'react';
import {
  Button,
  Input,
  Textarea,
  Field, FieldLabel, FieldDescription,
  Alert, AlertIcon, AlertTitle, AlertDescription,
  Spinner,
  Link,
  Badge,
  RadioGroup, RadioGroupItem,
} from '@usercentrics/ui';
import { WizardStepper } from './ds-local/WizardStepper';
import { VideoPlaceholder } from './ds-local/VideoPlaceholder';
import { DnsBlock } from './ds-local/DnsBlock';
import { EmailDraft } from './ds-local/EmailDraft';
import { ConfettiBurst } from './ds-local/ConfettiBurst';

let confettiHasPlayed = false;

interface SetupWizardProps {
  type: 'sgtm' | 'signals';
  sgtmState: SGTMState;
  signalsState: SignalsState;
  onClose: () => void;
  onUpdateSGTM: (state: Partial<SGTMState>) => void;
  onUpdateSignals: (state: Partial<SignalsState>) => void;
}

interface NavConfig {
  back?: () => void;
  next?: () => void;
  nextLabel?: string;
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
    if (s.currentStep === 0) return { next: () => u({ currentStep: 1, subStep: 'domain', maxStepReached: Math.max(s.maxStepReached, 1) }), nextLabel: 'Next' };
    if (s.currentStep === 1) {
      if (s.subStep === 'domain') return { back: () => u({ currentStep: 0 }), next: () => u({ subStep: 'dns' }), nextLabel: 'Next' };
      return { back: () => u({ subStep: 'domain' }), next: () => u({ currentStep: 2, maxStepReached: Math.max(s.maxStepReached, 2) }), nextLabel: 'Confirm DNS setup' };
    }
    if (s.currentStep === 2) {
      if (s.subStep === 'verify') return { back: () => u({ subStep: 'instructions' }), showExtraLinks: true };
      return { back: () => u({ currentStep: 1, subStep: 'dns' }), next: () => u({ status: 'completed' }), nextLabel: 'Finalize setup' };
    }
  } else {
    const s = signalsState;
    const u = onUpdateSignals;
    if (s.currentStep === 0) return { next: () => u({ currentStep: 1, subStep: 'pipeline', maxStepReached: Math.max(s.maxStepReached, 1) }), nextLabel: 'Next' };
    if (s.currentStep === 1) return { back: () => u({ currentStep: 0, subStep: 'info' }), next: () => u({ currentStep: 2, subStep: 'domain', maxStepReached: Math.max(s.maxStepReached, 2) }), nextLabel: 'Next' };
    if (s.currentStep === 2) {
      if (s.subStep === 'verify') return { back: () => u({ subStep: 'domain' }), showExtraLinks: true };
      return { back: () => u({ currentStep: 1, subStep: 'pipeline' }), next: () => u({ subStep: 'verify' }), nextLabel: 'Next' };
    }
  }
  return {};
}

export function SetupWizard({
  type, sgtmState, signalsState, onClose, onUpdateSGTM, onUpdateSignals,
}: SetupWizardProps) {
  const isSGTM = type === 'sgtm';
  const state = isSGTM ? sgtmState : signalsState;
  const currentStep = state.currentStep;

  const sgtmSteps = ['Setup your container', 'Create your custom domain', 'Send your first request'];
  const signalsSteps = ['Gateway Info', 'Pipeline & Connection', 'Domain & Verification'];
  const steps = isSGTM ? sgtmSteps : signalsSteps;

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const nav = getNavConfig(type, sgtmState, signalsState, onUpdateSGTM, onUpdateSignals);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentStep]);

  const handleStepClick = (idx: number) => {
    if (isSGTM) onUpdateSGTM({ currentStep: idx });
    else onUpdateSignals({ currentStep: idx });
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
        initial={{ opacity: 0, scale: 0.97, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 16 }}
        className="relative w-full max-w-6xl bg-[var(--card)] rounded-xl shadow-2xl border border-[var(--border)] overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal header */}
        <div className="px-8 py-5 border-b border-[var(--border)] flex justify-between items-center bg-[var(--card)] shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-md bg-[var(--muted)] border border-[var(--border)] flex items-center justify-center">
              {isSGTM ? <Box className="w-5 h-5 text-[var(--foreground)]" /> : <Share2 className="w-5 h-5 text-[var(--foreground)]" />}
            </div>
            <div>
              <h2 className="text-base font-semibold text-[var(--foreground)]">
                {isSGTM ? 'Server Google Tag Manager Setup' : 'Meta Conversions API Gateway Setup'}
              </h2>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Follow the steps to set up your server-side tracking infrastructure
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Body */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left sidebar — step nav */}
          <div className="w-64 border-r border-[var(--border)] bg-[var(--muted)] overflow-y-auto shrink-0">
            <WizardStepper
              steps={steps}
              currentStep={currentStep}
              maxReached={state.maxStepReached}
              onStepClick={handleStepClick}
            />
          </div>

          {/* Right — scrollable content */}
          <div ref={scrollContainerRef} className="flex-1 overflow-y-auto bg-[var(--card)] px-10 pt-8">
            <div className="max-w-3xl mx-auto pb-8">
              {isSGTM ? (
                <SGTMStepContent state={sgtmState} onUpdate={onUpdateSGTM} />
              ) : (
                <SignalsStepContent state={signalsState} onUpdate={onUpdateSignals} />
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 flex border-t border-[var(--border)]">
          <div className="w-64 border-r border-[var(--border)] bg-[var(--muted)] px-6 py-4 shrink-0 flex items-center">
            <p className="text-xs text-[var(--muted-foreground)]">
              Need help?{' '}
              <Link href="#" className="text-xs font-medium">Contact us</Link>
            </p>
          </div>
          <div className="flex-1 bg-[var(--card)] px-10 py-4 flex items-center justify-between">
            <div>
              {nav.back && (
                <Button variant="ghost" onClick={nav.back} className="text-sm text-[var(--muted-foreground)]">
                  ← Back
                </Button>
              )}
            </div>
            <div className="flex items-center gap-5">
              {nav.showExtraLinks && (
                <>
                  <Button variant="ghost" size="sm" className="text-xs text-[var(--muted-foreground)]">Video instructions</Button>
                  <Button variant="ghost" size="sm" className="text-xs text-[var(--muted-foreground)]">Contact us</Button>
                </>
              )}
              {nav.next && (
                <Button onClick={nav.next} className="px-8">
                  {nav.nextLabel}
                </Button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ------------------------------------------------------------
// sGTM step content
// ------------------------------------------------------------

function SGTMStepContent({ state, onUpdate }: { state: SGTMState; onUpdate: (s: Partial<SGTMState>) => void }) {
  const { currentStep, subStep } = state;

  if (currentStep === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-[var(--foreground)] mb-1">Set up your container</h3>
          <p className="text-sm text-[var(--muted-foreground)]">Connect your Google Tag Manager server container to our infrastructure.</p>
        </div>
        <div className="space-y-6">
          <ol className="space-y-3 text-sm text-[var(--muted-foreground)] list-decimal list-inside leading-relaxed">
            <li>Go to <span className="text-[var(--foreground)] font-medium">tagmanager.google.com</span> and create or open your GTM account.</li>
            <li>Create a new container — select <span className="font-semibold text-[var(--foreground)]">"Server"</span> as the container type.</li>
            <li>Go to: <span className="font-semibold text-[var(--foreground)]">Admin → Container Settings → Set up tagging server → Manually provision tagging server</span>.</li>
            <li>Copy the Container Config string (looks like <span className="font-mono text-xs bg-[var(--muted)] px-1 rounded">aWQ9R1RNLVBWQ...</span>) and paste it below.</li>
          </ol>

          <Field>
            <FieldLabel>Container Config String</FieldLabel>
            <Input
              value={state.containerConfig}
              onChange={(e) => onUpdate({ containerConfig: e.target.value })}
              placeholder="Paste your container config string here (e.g., aWQ9R1RNLVBWQ...)"
            />
          </Field>

          <VideoPlaceholder title="How to get your Container Config" />
        </div>
      </div>
    );
  }

  if (currentStep === 1) {
    return (
      <div className="space-y-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h3 className="text-xl font-semibold text-[var(--foreground)]">Configure your custom domain</h3>
            <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider">
              {subStep === 'domain' ? '1/2' : '2/2'}
            </Badge>
            {subStep === 'dns' && (
              <Badge variant={state.maxStepReached > 1 ? 'success' : 'warning'} className="gap-1.5">
                <span className={cn(
                  'w-1.5 h-1.5 rounded-full shrink-0',
                  state.maxStepReached > 1 ? 'bg-[var(--success-icon)]' : 'bg-[var(--warning-icon)] animate-pulse'
                )} />
                {state.maxStepReached > 1 ? 'DNS Confirmed' : 'Awaiting DNS'}
              </Badge>
            )}
          </div>
          <p className="text-sm text-[var(--muted-foreground)]">
            {subStep === 'domain'
              ? 'Custom domains allow you to proxy gtm.js and tracking events through your own domain.'
              : 'Add these DNS records at your domain provider to point your subdomain to Usercentrics infrastructure.'}
          </p>
        </div>

        {subStep === 'domain' ? (
          <div className="space-y-6">
            <ol className="space-y-3 text-sm text-[var(--muted-foreground)] list-decimal list-inside leading-relaxed">
              <li>Enter your root domain — e.g. <span className="font-medium text-[var(--foreground)]">example.com</span>.</li>
              <li>Enter a dedicated subdomain — e.g. <span className="font-medium text-[var(--foreground)]">tagging</span> (resulting in tagging.example.com).</li>
              <li>Click Next — we&apos;ll generate the DNS records you need.</li>
            </ol>

            <Alert variant="info">
              <AlertIcon />
              <AlertTitle>Example</AlertTitle>
              <AlertDescription>
                If your website is www.example.com, use tagging.example.com for your server container.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Domain</FieldLabel>
                <Input
                  value={state.domain}
                  onChange={(e) => onUpdate({ domain: e.target.value })}
                  placeholder="example.com"
                />
                <FieldDescription>Do not use www</FieldDescription>
              </Field>
              <Field>
                <FieldLabel>Subdomain</FieldLabel>
                <Input
                  value={state.subdomain}
                  onChange={(e) => onUpdate({ subdomain: e.target.value })}
                  placeholder="tagging"
                />
              </Field>
            </div>

            <VideoPlaceholder title="How to configure your custom domain" />
          </div>
        ) : (
          <div className="space-y-6">
            <DnsBlock
              records={[{
                type: 'A',
                name: `${state.subdomain || '[subdomain]'}.${state.domain || 'example.com'}`,
                value: '34.107.164.5',
              }]}
            />
            <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
              DNS changes can take up to 72 hours to propagate. Most often this happens within a few hours.
            </p>

            <ol className="space-y-2 text-sm text-[var(--muted-foreground)] list-decimal list-inside leading-relaxed">
              <li>Log in to your <strong className="text-[var(--foreground)] font-semibold">domain provider</strong> (GoDaddy, Namecheap, Cloudflare, etc.).</li>
              <li>Navigate to <strong className="text-[var(--foreground)] font-semibold">DNS management</strong> settings.</li>
              <li>Add the record — copy the <strong className="text-[var(--foreground)] font-semibold">Host</strong> and <strong className="text-[var(--foreground)] font-semibold">Value</strong> exactly as shown.</li>
              <li>Save your changes.</li>
            </ol>

            <EmailDraft
              subject="DNS Record Update for Server-side Tagging"
              body={`Hi IT Team,\n\nPlease add the following DNS record to ${state.domain || '[domain]'}:\n\nType: A\nHost: ${state.subdomain || '[subdomain]'}.${state.domain || '[domain]'}\nValue: 34.107.164.5\n\nThanks!`}
            />

            <VideoPlaceholder title="How to configure DNS records" />
          </div>
        )}
      </div>
    );
  }

  if (currentStep === 2) {
    if (subStep === 'verify') {
      return <VerificationStep type="sgtm" onComplete={() => onUpdate({ status: 'completed' })} />;
    }
    return <SGTMStep2Congrats state={state} onUpdate={onUpdate} />;
  }

  return null;
}

function SGTMStep2Congrats({ state, onUpdate }: { state: SGTMState; onUpdate: (s: Partial<SGTMState>) => void }) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (!confettiHasPlayed) {
      confettiHasPlayed = true;
      setShowConfetti(true);
    }
  }, []);

  return (
    <div className="space-y-8">
      {showConfetti && <ConfettiBurst />}

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-[var(--success)]/20 border border-[var(--success-border)] flex items-center justify-center text-[var(--success-icon)] shrink-0">
            <PartyPopper className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-semibold text-[var(--foreground)]">Congratulations! Your container is ready</h3>
        </div>
        <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
          Your tagging container is deployed. Watch the video to connect your GTM containers and start sending events, or finalize setup now and return to this step later.
        </p>
      </motion.div>

      <div className="grid grid-cols-2 gap-5">
        {[
          { icon: Monitor, title: 'Client-side GTM', desc: 'Configure your web container to send data to your new server endpoint.' },
          { icon: Server, title: 'Server-side GTM', desc: 'Finalize your server-side tags, triggers, and clients to process incoming data.' },
        ].map((item) => (
          <div key={item.title} className="bg-[var(--muted)] border border-[var(--border)] rounded-lg p-5 space-y-3 hover:border-[var(--ring)] transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)]">
                <item.icon className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-semibold text-[var(--foreground)]">{item.title}</h4>
            </div>
            <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">{item.desc}</p>
            <Button variant="ghost" size="sm" className="gap-1.5 p-0 h-auto text-xs font-semibold">
              Configure now <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))}
      </div>

      <Alert variant="info">
        <AlertIcon />
        <AlertDescription>
          Watch the video below to learn how to connect your GTM containers and send your first request. Or <strong>finalize setup now</strong> and come back later — your container will be marked active once it receives its first request.
        </AlertDescription>
      </Alert>

      <VideoPlaceholder title="How to connect your GTM containers" />
    </div>
  );
}

// ------------------------------------------------------------
// Signals step content
// ------------------------------------------------------------

function SignalsStepContent({ state, onUpdate }: { state: SignalsState; onUpdate: (s: Partial<SignalsState>) => void }) {
  const { currentStep, subStep } = state;

  if (currentStep === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-[var(--foreground)] mb-1">Gateway Info</h3>
          <p className="text-sm text-[var(--muted-foreground)]">Provide basic information for your new Meta Conversions API Gateway.</p>
        </div>

        <div className="max-w-md space-y-6">
          <Field>
            <FieldLabel>Gateway Name</FieldLabel>
            <Input
              value={state.gatewayName}
              onChange={(e) => onUpdate({ gatewayName: e.target.value })}
              placeholder="e.g. Meta Production Gateway"
            />
          </Field>

          <Field>
            <FieldLabel>Hosting Location</FieldLabel>
            <div className="grid grid-cols-2 gap-3 mt-1">
              {[
                { id: 'europe', label: 'Europe', sub: 'Frankfurt, Germany' },
                { id: 'north-america', label: 'North America', sub: 'Iowa, USA' },
              ].map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => onUpdate({ location: loc.id as 'europe' | 'north-america' })}
                  className={cn(
                    'p-4 rounded-md border text-left transition-all',
                    state.location === loc.id
                      ? 'border-[var(--primary)] bg-[var(--accent-active)] ring-1 ring-[var(--ring)]'
                      : 'border-[var(--border)] hover:border-[var(--ring)] bg-[var(--card)]'
                  )}
                >
                  <p className="text-sm font-semibold text-[var(--foreground)]">{loc.label}</p>
                  <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{loc.sub}</p>
                </button>
              ))}
            </div>
          </Field>
        </div>
      </div>
    );
  }

  if (currentStep === 1) {
    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-[var(--foreground)] mb-1">Pipeline & Connection</h3>
          <p className="text-sm text-[var(--muted-foreground)]">Connect your Meta pixel and CAPI access token to start sending data.</p>
        </div>

        <div className="max-w-md space-y-6">
          <Field>
            <FieldLabel>Pixel ID</FieldLabel>
            <Input
              value={state.pixelId}
              onChange={(e) => onUpdate({ pixelId: e.target.value })}
              placeholder="Enter your Meta Pixel ID"
            />
          </Field>

          <Field>
            <FieldLabel>Access Token</FieldLabel>
            <Textarea
              value={state.accessToken}
              onChange={(e) => onUpdate({ accessToken: e.target.value })}
              placeholder="Paste your Meta CAPI Access Token"
              rows={4}
              className="resize-none"
            />
          </Field>
        </div>
      </div>
    );
  }

  if (currentStep === 2) {
    if (subStep === 'verify') {
      return <VerificationStep type="signals" onComplete={() => onUpdate({ status: 'completed' })} />;
    }

    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-[var(--foreground)] mb-1">Domain Configuration</h3>
          <p className="text-sm text-[var(--muted-foreground)]">Configure your custom domain for the Signals Gateway.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 max-w-md">
          <Field>
            <FieldLabel>Domain</FieldLabel>
            <Input
              value={state.domain}
              onChange={(e) => onUpdate({ domain: e.target.value })}
              placeholder="example.com"
            />
          </Field>
          <Field>
            <FieldLabel>Subdomain</FieldLabel>
            <Input
              value={state.subdomain}
              onChange={(e) => onUpdate({ subdomain: e.target.value })}
              placeholder="signals"
            />
          </Field>
        </div>
      </div>
    );
  }

  return null;
}

// ------------------------------------------------------------
// Verification step
// ------------------------------------------------------------

function VerificationStep({ type, onComplete }: { type: 'sgtm' | 'signals'; onComplete: () => void }) {
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsVerifying(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  if (isVerifying) {
    return (
      <div>
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-[var(--foreground)] mb-1">Verification</h3>
          <p className="text-sm text-[var(--muted-foreground)]">
            {type === 'sgtm'
              ? 'Connect your GTM containers to start sending data.'
              : 'Your gateway is configured. Verifying connection...'}
          </p>
        </div>

        <div className="py-14 flex flex-col items-center justify-center space-y-5">
          <Spinner className="w-14 h-14 text-[var(--brand-600)]" />
          <div className="text-center">
            <p className="text-base font-semibold text-[var(--foreground)] mb-1">Listening for events...</p>
            <p className="text-sm text-[var(--muted-foreground)] max-w-xs mx-auto leading-relaxed">
              {type === 'sgtm'
                ? "Make sure you've published both GTM containers, then visit your website to trigger page views."
                : 'Visit your website to trigger a conversion event.'}
            </p>
          </div>
        </div>

        {type === 'sgtm' && (
          <div className="grid grid-cols-3 gap-4">
            {[
              { title: 'GTM Preview Mode', desc: 'Open server-side GTM → Preview. Console should show GA4 client claiming incoming request.' },
              { title: 'Client-side Preview', desc: 'Open client-side GTM → Preview. Trigger a page view. Verify Google tag fires.' },
              { title: 'Browser Network Tab', desc: 'Open Developer Tools → Network. Filter for collect. Requests should go to your domain.' },
            ].map((check, idx) => (
              <div key={idx} className="p-4 rounded-md border border-[var(--border)] bg-[var(--muted)] space-y-1.5">
                <p className="text-xs font-semibold text-[var(--foreground)]">Check {idx + 1} — {check.title}</p>
                <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed">{check.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center text-center space-y-6 py-16"
    >
      <div className="w-16 h-16 rounded-full bg-[var(--success)]/20 flex items-center justify-center text-[var(--success-icon)]">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <div className="space-y-1.5">
        <h3 className="text-2xl font-semibold text-[var(--foreground)]">
          {type === 'sgtm' ? 'Your server-side tracking is live!' : 'Meta Signals Gateway is live!'}
        </h3>
        <p className="text-sm text-[var(--muted-foreground)]">Events are flowing through your server container. Setup complete.</p>
      </div>

      <div className="w-full max-w-sm bg-[var(--success)]/10 border border-[var(--success-border)] rounded-lg p-5 text-left space-y-3">
        <p className="text-xs font-semibold text-[var(--success-foreground)] uppercase tracking-wider">What&apos;s active</p>
        <ul className="space-y-2">
          {(type === 'sgtm'
            ? ['Server container provisioned', 'Custom domain configured', 'DNS records verified', 'GTM containers connected', 'Events flowing to server']
            : ['Gateway provisioned', 'Meta Pixel connected', 'Access token verified', 'Custom domain configured', 'Events flowing to Meta CAPI']
          ).map((item) => (
            <li key={item} className="flex items-center gap-2 text-xs text-[var(--success-foreground)]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[var(--success-icon)]" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <Button onClick={onComplete} className="px-8">
        {type === 'sgtm' ? 'View container' : 'View gateway'}
      </Button>
    </motion.div>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```
Expected: clean build, 0 TypeScript errors.

- [ ] **Step 3: Visual spot-check in dev server**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run dev
```
Open http://localhost:3000 and verify:
- Dark header with Lodge token colors
- Sidebar nav with Lodge button styles
- Overview setup cards render with Lodge Card + Progress
- Clicking "Start setup" opens the wizard modal
- All wizard steps navigate correctly
- Confetti fires on completion
- sGTM and Signals tabs render tables after completion

- [ ] **Step 4: Commit**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && git add app/components/SetupWizard.tsx && git commit -m "feat: rebuild SetupWizard with Lodge Dialog, Input, Field, Alert + ds-local components"
```

---

## Final cleanup

- [ ] **Add .superpowers to .gitignore**

```bash
echo ".superpowers/" >> /Users/mathieu.mestre/uc-sst-prototype/.gitignore
git add .gitignore && git commit -m "chore: ignore .superpowers brainstorm directory"
```

- [ ] **Final build verification**

```bash
cd /Users/mathieu.mestre/uc-sst-prototype && npm run build
```
Expected: all pages generate cleanly, 0 errors.
