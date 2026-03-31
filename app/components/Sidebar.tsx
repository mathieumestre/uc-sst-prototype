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
            ? 'bg-blue-50 text-blue-700 font-medium'
            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
        )}
      >
        <Icon
          className={cn(
            'h-4 w-4 shrink-0',
            isActive ? 'text-blue-600' : 'text-gray-400'
          )}
        />
        {item.label}
      </button>
    );
  };

  return (
    <aside className="w-52 border-r border-gray-200 bg-white flex flex-col shrink-0 overflow-y-auto">
      {/* Billing Account */}
      <div className="px-3 py-3 border-b border-gray-100">
        <button className="w-full flex items-center gap-2.5 rounded-md px-2 py-2 hover:bg-gray-50 transition-colors">
          <div className="w-7 h-7 rounded-full bg-[#2563eb] flex items-center justify-center text-white text-xs font-bold shrink-0">
            VI
          </div>
          <div className="flex-1 text-left min-w-0">
            <p className="text-[10px] text-gray-400">Billing Account</p>
            <p className="text-xs font-semibold text-gray-900 truncate">Vandelay Industries</p>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400 shrink-0" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-4">
        <div>{topNav.map(renderNavItem)}</div>
        <div>
          <p className="px-3 mb-1 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Solutions</p>
          {solutionsNav.map(renderNavItem)}
        </div>
      </nav>
    </aside>
  );
}
