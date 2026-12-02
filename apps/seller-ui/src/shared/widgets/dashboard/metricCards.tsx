'use client';

import React from 'react';
import {
  DollarSign,
  ShoppingBag,
  Package,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Badge, Card, CardContent } from '@aries/ui';
import { useDashboardStore } from '@/store/dashboardStore';

export const MetricCards: React.FC = () => {
  const { selectedTimeRange } = useDashboardStore();

  const metrics = [
    {
      title: 'Total Gross Revenue',
      value: '$28,450.00',
      change: '+14.2%',
      isPositive: true,
      timeframe: `vs. previous ${selectedTimeRange}`,
      icon: DollarSign,
      cardBg: 'from-violet-600/15 via-indigo-900/20 to-slate-900/90',
      iconGradient: 'from-violet-500 to-indigo-600 shadow-violet-500/30',
      borderColor: 'border-violet-500/30 hover:border-violet-400/60',
      glowColor: 'bg-violet-500/20',
    },
    {
      title: 'Total Orders',
      value: '1,428',
      change: '+8.4%',
      isPositive: true,
      timeframe: `vs. previous ${selectedTimeRange}`,
      icon: ShoppingBag,
      cardBg: 'from-cyan-500/15 via-sky-900/20 to-slate-900/90',
      iconGradient: 'from-cyan-400 to-blue-600 shadow-cyan-500/30',
      borderColor: 'border-cyan-500/30 hover:border-cyan-400/60',
      glowColor: 'bg-cyan-400/20',
    },
    {
      title: 'Active Products',
      value: '84',
      change: '3 Low Stock',
      isPositive: false,
      isWarning: true,
      timeframe: 'Inventory status',
      icon: Package,
      cardBg: 'from-amber-500/15 via-orange-900/20 to-slate-900/90',
      iconGradient: 'from-amber-400 to-orange-600 shadow-amber-500/30',
      borderColor: 'border-amber-500/30 hover:border-amber-400/60',
      glowColor: 'bg-amber-400/20',
    },
    {
      title: 'Average Order Value',
      value: '$78.20',
      change: '+5.1%',
      isPositive: true,
      timeframe: `vs. previous ${selectedTimeRange}`,
      icon: TrendingUp,
      cardBg: 'from-fuchsia-500/15 via-purple-900/20 to-slate-900/90',
      iconGradient: 'from-fuchsia-500 to-pink-600 shadow-fuchsia-500/30',
      borderColor: 'border-fuchsia-500/30 hover:border-fuchsia-400/60',
      glowColor: 'bg-fuchsia-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          <Card
            key={metric.title}
            className={`relative p-5 gap-0 rounded-2xl bg-transparent bg-linear-to-br ${metric.cardBg} border ${metric.borderColor} overflow-hidden backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl ring-0 text-white`}
          >
            {/* Subtle Corner Glow */}
            <div
              className={`pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full ${metric.glowColor} blur-2xl`}
            />

            <CardContent className="relative z-10 p-0">
              {/* Top row */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-200/80 tracking-wider uppercase">
                  {metric.title}
                </span>
                <div
                  className={`p-2.5 rounded-xl bg-linear-to-br ${metric.iconGradient} text-white shadow-lg`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              {/* Metric Value */}
              <div className="mt-3.5">
                <h4 className="text-2xl font-extrabold tracking-tight text-white">
                  {metric.value}
                </h4>
              </div>

              {/* Growth / Subtext */}
              <div className="mt-2.5 flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={`h-auto gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full ${
                    metric.isWarning
                      ? 'bg-amber-500/20 text-amber-300 border-amber-400/30'
                      : metric.isPositive
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                        : 'bg-rose-500/20 text-rose-300 border-rose-400/30'
                  }`}
                >
                  {metric.isPositive && !metric.isWarning && (
                    <ArrowUpRight className="w-3 h-3" />
                  )}
                  {!metric.isPositive && !metric.isWarning && (
                    <ArrowDownRight className="w-3 h-3" />
                  )}
                  {metric.change}
                </Badge>
                <span className="text-xs text-slate-300/80">
                  {metric.timeframe}
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default MetricCards;
