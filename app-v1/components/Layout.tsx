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
          <div className="w-7 h-7 rounded-md bg-[#2563eb] flex items-center justify-center shrink-0">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path
                d="M7.5 1.5 L2.5 3.5 v3.5 c0 2.8 2.2 5.2 5 6.0 c2.8-0.8 5-3.2 5-6.0 V3.5 Z"
                fill="white"
                fillOpacity="0.95"
              />
            </svg>
          </div>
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
        <div className="flex items-center gap-1 w-52 justify-end shrink-0">
          <span className="border border-blue-400/50 text-blue-200 text-xs px-2 py-0.5 rounded mr-1">
            Starter
          </span>
          <button className="p-1.5 text-white/60 hover:text-white rounded transition-colors">
            <HelpCircle className="w-4 h-4" />
          </button>
          <button className="p-1.5 text-white/60 hover:text-white rounded transition-colors">
            <Bell className="w-4 h-4" />
          </button>
          <button className="p-1.5 text-white/60 hover:text-white rounded transition-colors">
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
