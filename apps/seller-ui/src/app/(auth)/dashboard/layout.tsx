'use client';

import React, { useEffect } from 'react';
import { SidebarBarWrapper } from '@/shared/widgets/sidebar/sidebarbarwrapper';
import { DashboardHeader } from '@/shared/widgets/dashboard/dashboard-header';
import { useDashboardStore } from '@/store/dashboardStore';

export const Layout = ({ children }: { children: React.ReactNode }) => {
  // Rehydrate persisted Zustand state after initial client mount so SSR HTML
  // and first client render always match 100%
  useEffect(() => {
    useDashboardStore.persist.rehydrate();
  }, []);

  return (
    <div className="relative flex h-screen min-h-screen bg-[#070913] text-slate-50 overflow-hidden selection:bg-violet-500/30 selection:text-violet-200">
      {/* Ambient Vibrant Aurora Background Glows */}
      <div className="pointer-events-none fixed -top-40 -left-40 w-130 h-130 rounded-full bg-violet-600/15 blur-[130px] z-0" />
      <div className="pointer-events-none fixed top-1/3 -right-32 w-115 h-115 rounded-full bg-cyan-500/10 blur-[130px] z-0" />
      <div className="pointer-events-none fixed -bottom-40 left-1/3 w-125 h-125 rounded-full bg-fuchsia-600/10 blur-[140px] z-0" />

      {/* Dynamic Collapsible Sidebar powered by Zustand */}
      <SidebarBarWrapper />

      {/* Main Content Area */}
      <div className="relative z-10 flex flex-col flex-1 h-screen overflow-hidden">
        {/* Sticky Dashboard Global Header */}
        <DashboardHeader />

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto px-6 py-6 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
