'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, Search, Plus } from 'lucide-react';
import { toast } from '@aries/ui';
import { Button } from '@/components/customUI/customButton';
import { Input } from '@/components/customUI/customInput';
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
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-300/60 group-focus-within:text-cyan-400 transition-colors" />
        <Input
          type="text"
          variant="dashboard"
          suppressHydrationWarning
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search orders, products, customers..."
          className="h-9.5 pl-10 pr-4 bg-slate-900/80 border-indigo-500/20 placeholder:text-slate-400 focus-visible:border-cyan-400/70 shadow-inner"
        />
      </div>

      {/* Action Controls & Filters */}
      <div className="flex items-center gap-3">
        {/* Time Range Selector */}
        <div className="flex items-center bg-slate-900/90 border border-indigo-500/20 rounded-xl p-1 gap-0.5">
          {TIME_RANGES.map((range) => {
            const isSelected = selectedTimeRange === range.value;
            return (
              <Button
                key={range.value}
                type="button"
                variant={isSelected ? 'aurora' : 'ghost'}
                size="sm"
                suppressHydrationWarning
                onClick={() => setTimeRange(range.value)}
                className={
                  isSelected
                    ? 'h-auto px-3 py-1.5 text-xs font-semibold rounded-lg shadow-md shadow-violet-600/25 hover:scale-100'
                    : 'h-auto px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60'
                }
              >
                {range.label}
              </Button>
            );
          })}
        </div>

        {/* Notifications */}
        <div className="relative">
          <Button
            type="button"
            variant="surface"
            size="icon"
            suppressHydrationWarning
            onClick={() => {
              if (unreadNotificationsCount > 0) {
                clearNotifications();
                toast.info('Notifications cleared', {
                  description: 'All unread alerts have been marked as read.',
                });
              } else {
                toast.info('You are all caught up', {
                  description: 'No unread notifications right now.',
                });
              }
            }}
            aria-label="Notifications"
            className="relative size-9 rounded-xl border-indigo-500/20 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <>
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-fuchsia-500 animate-ping" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-fuchsia-400" />
              </>
            )}
          </Button>
        </div>

        {/* Add Product Shortcut Button */}
        <Button
          render={<Link href="/dashboard/products/new" />}
          nativeButton={false}
          variant="aurora"
          size="sm"
          className="h-9 px-4 gap-2 text-xs font-bold hover:shadow-cyan-500/30"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </Button>
      </div>
    </header>
  );
};

export default DashboardHeader;
