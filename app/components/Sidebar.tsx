'use client';

import React from 'react';
import { LayoutGrid, Box, Share2, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';
import { Tab } from '../types';

interface SidebarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const topNav = [
    { id: 'overview' as const, label: 'Overview', icon: LayoutGrid },
  ];

  const solutionsNav = [
    { id: 'sgtm' as const, label: 'sGTM Containers', icon: Box },
    { id: 'signals' as const, label: 'Signals Gateways', icon: Share2 },
  ];

  const renderNavItem = (item: { id: typeof activeTab; label: string; icon: React.ElementType }) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        onClick={() => onTabChange(item.id)}
        className={cn(
          'w-full flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors mb-0.5',
          isActive
            ? 'bg-accent-active text-accent-foreground font-medium'
            : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
        )}
      >
        <Icon
          className={cn(
            'h-4 w-4 shrink-0',
            isActive ? 'text-brand-700' : 'text-sidebar-foreground/40'
          )}
        />
        {item.label}
      </button>
    );
  };

  return (
    <aside className="w-52 border-r border-sidebar-border bg-sidebar flex flex-col shrink-0 overflow-y-auto">
      {/* Billing Account */}
      <div className="px-3 py-3 border-b border-sidebar-border">
        <button className="w-full flex items-center gap-2.5 rounded-md px-2 py-2 hover:bg-sidebar-accent transition-colors">
          <div className="w-7 h-7 rounded-full bg-brand-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
            VI
          </div>
          <div className="flex-1 text-left min-w-0">
            <p className="text-[10px] text-sidebar-foreground/40">Billing Account</p>
            <p className="text-xs font-semibold text-sidebar-foreground truncate">Vandelay Industries</p>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-sidebar-foreground/40 shrink-0" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-4">
        <div>{topNav.map(renderNavItem)}</div>
        <div>
          <p className="px-3 mb-1 text-[10px] font-semibold text-sidebar-foreground/40 uppercase tracking-widest">Solutions</p>
          {solutionsNav.map(renderNavItem)}
        </div>
      </nav>
    </aside>
  );
}
