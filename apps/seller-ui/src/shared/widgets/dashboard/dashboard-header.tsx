'use client';

import React from 'react';
import { Bell, Search, Plus } from 'lucide-react';
import { useDashboardStore, TimeRange } from '@/store/dashboardStore';

const TIME_RANGES: { label: string; value: TimeRange }[] = [
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 30 Days', value: '30d' },
  { label: 'Last 90 Days', value: '90d' },
  { label: 'Year to Date', value: '1y' },
];

export const DashboardHeader: React.FC = () => {
  const {
    selectedTimeRange,
    setTimeRange,
    searchQuery,
    setSearchQuery,
    unreadNotificationsCount,
    clearNotifications,
  } = useDashboardStore();

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-[#0a0d1d]/75 backdrop-blur-xl border-b border-indigo-500/15">
      {/* Search Input */}
      <div className="relative flex-1 min-w-60 max-w-md group">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-300/60 group-focus-within:text-cyan-400 transition-colors" />
        <input
          type="text"
          suppressHydrationWarning
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search orders, products, customers..."
          className="w-full pl-10 pr-4 py-2 text-sm bg-slate-900/80 border border-indigo-500/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-500/20 transition-all shadow-inner"
        />
      </div>

      {/* Action Controls & Filters */}
      <div className="flex items-center gap-3">
        {/* Time Range Selector */}
        <div className="flex items-center bg-slate-900/90 border border-indigo-500/20 rounded-xl p-1">
          {TIME_RANGES.map((range) => (
            <button
              key={range.value}
              type="button"
              suppressHydrationWarning
              onClick={() => setTimeRange(range.value)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                selectedTimeRange === range.value
                  ? 'bg-linear-to-r from-violet-600 to-cyan-500 text-white shadow-md shadow-violet-600/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            suppressHydrationWarning
            onClick={clearNotifications}
            aria-label="Notifications"
            className="relative p-2.5 rounded-xl bg-slate-900/90 border border-indigo-500/20 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 hover:bg-slate-800/80 transition-all"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <>
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-fuchsia-500 animate-ping" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-fuchsia-400" />
              </>
            )}
          </button>
        </div>

        {/* Add Product Shortcut Button */}
        <a
          href="/dashboard/products/new"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-linear-to-r from-violet-600 via-indigo-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 rounded-xl shadow-lg shadow-violet-600/30 transition-all hover:shadow-cyan-500/30 hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </a>
      </div>
    </header>
  );
};

export default DashboardHeader;
