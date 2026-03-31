'use client';

import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Tab } from '../types';
import { Bell, HelpCircle, Grid3X3, ChevronRight } from 'lucide-react';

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

const TAB_LABELS: Record<Tab, string> = {
  overview: 'Overview',
  sgtm: 'sGTM Containers',
  signals: 'Signals Gateways',
  cmp: 'CMP',
};

export function Layout({ children, activeTab, onTabChange, breadcrumb }: LayoutProps) {
  return (
    <div className="h-screen flex flex-col">
      {/* Top Nav */}
      <header className="h-12 bg-[#111827] flex items-center px-4 shrink-0">
        {/* Left: logo + product name + breadcrumb */}
        <div className="flex items-center gap-2 shrink-0">
          <img src="/sst-icon.png" alt="Server-Side Tracking" className="w-7 h-7 rounded-md shrink-0" />
          <span className="text-white text-sm font-semibold tracking-tight truncate">Server-Side Tracking</span>
        </div>

        {/* Breadcrumb — left-aligned, inline after product name */}
        {breadcrumb === null || breadcrumb === undefined ? (
          <>
            <div className="w-px h-4 bg-white/20 mx-3 shrink-0" />
            <span className="text-white/50 text-sm">{TAB_LABELS[activeTab]}</span>
          </>
        ) : breadcrumb.sub ? (
          <>
            <div className="w-px h-4 bg-white/20 mx-3 shrink-0" />
            <div className="flex items-center gap-1.5 text-sm">
              <span className="text-white/40">{breadcrumb.base}</span>
              <ChevronRight className="w-3.5 h-3.5 text-white/25" />
              <span className="text-white/80 font-medium">{breadcrumb.sub}</span>
            </div>
          </>
        ) : (
          <>
            <div className="w-px h-4 bg-white/20 mx-3 shrink-0" />
            <span className="text-white/50 text-sm">{breadcrumb.base}</span>
          </>
        )}

        <div className="flex-1" />

        {/* Right: badge + icons + avatar */}
        <div className="flex items-center gap-0.5 w-52 justify-end shrink-0">
          <span className="bg-white/10 text-white/55 text-[11px] font-medium px-2 py-0.5 rounded mr-1.5">
            Starter
          </span>
          <button className="p-1.5 text-white/50 hover:text-white rounded transition-colors">
            <HelpCircle className="w-4 h-4" />
          </button>
          <button className="p-1.5 text-white/50 hover:text-white rounded transition-colors">
            <Bell className="w-4 h-4" />
          </button>
          <button className="p-1.5 text-white/50 hover:text-white rounded transition-colors">
            <Grid3X3 className="w-4 h-4" />
          </button>
          <div className="ml-1 w-7 h-7 rounded-full bg-[#2563eb] flex items-center justify-center text-[11px] font-semibold text-white shrink-0">
            OL
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar activeTab={activeTab} onTabChange={onTabChange} />
        <main className="flex-1 overflow-y-auto bg-gray-50">
          <div className="max-w-6xl mx-auto px-8 py-8">
            {children}
          </div>
        </main>
      </div>

      <footer className="border-t border-gray-100 py-4 px-8 bg-white shrink-0">
        <p className="text-center text-xs text-gray-400">
          Privacy Settings · Privacy Policy · Terms and conditions
        </p>
      </footer>
    </div>
  );
}
