'use client';

import React from 'react';
import { Sparkles, CreditCard, PlusCircle } from 'lucide-react';
import { useCurrentUser } from '@/services/tanstackService';
import { useDashboardStore } from '@/store/dashboardStore';
import { MetricCards } from '@/shared/widgets/dashboard/metric-cards';
import { RecentOrdersTable } from '@/shared/widgets/dashboard/recent-orders-table';
import { TopProductsList } from '@/shared/widgets/dashboard/top-products-list';

export const DashboardPage = () => {
  const { data: user } = useCurrentUser();
  const { selectedTimeRange } = useDashboardStore();

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome & Quick Status Hero Banner */}
      <div className="relative p-7 rounded-3xl bg-linear-to-r from-violet-950/90 via-indigo-900/60 to-cyan-950/70 border border-violet-500/30 overflow-hidden shadow-2xl shadow-violet-950/40">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-linear-to-r from-violet-500/25 to-cyan-500/25 border border-cyan-400/30 text-cyan-200 text-xs font-bold mb-2.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span>Aries Merchant Studio</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              Welcome back,{' '}
              <span className="bg-linear-to-r from-violet-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
                {user?.name || 'Seller'}
              </span>
              !
            </h1>
            <p className="text-sm text-indigo-100/80 mt-1.5 max-w-xl">
              Here is your store performance summary for the last{' '}
              <span className="font-bold text-cyan-300">
                {selectedTimeRange}
              </span>
              . You have{' '}
              <span className="text-fuchsia-300 font-bold underline decoration-fuchsia-400/50 underline-offset-4">
                12 new orders
              </span>{' '}
              ready to fulfill today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/dashboard/payouts"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-slate-900/80 hover:bg-slate-800 border border-emerald-400/30 hover:border-emerald-400/60 rounded-xl transition-all shadow-md"
            >
              <CreditCard className="w-4 h-4 text-emerald-400" />
              <span>Stripe Payouts</span>
            </a>
            <a
              href="/dashboard/products/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-linear-to-r from-violet-600 via-indigo-500 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 rounded-xl shadow-lg shadow-violet-600/35 transition-all hover:scale-[1.02]"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Product</span>
            </a>
          </div>
        </div>

        {/* Vibrant Aurora Orbs inside Banner */}
        <div className="absolute -right-12 -top-16 w-80 h-80 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/3 -bottom-20 w-72 h-72 bg-fuchsia-500/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* KPI Metric Cards */}
      <MetricCards />

      {/* Grid: Recent Orders & Top Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentOrdersTable />
        </div>
        <div className="lg:col-span-1">
          <TopProductsList />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
