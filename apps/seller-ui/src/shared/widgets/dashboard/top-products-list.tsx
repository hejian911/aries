'use client';

import React from 'react';
import Link from 'next/link';
import { Package, AlertTriangle } from 'lucide-react';
import {
  Badge,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Separator,
} from '@aries/ui';
import { Button } from '@/components/customUI/customButton';
import { TopProduct } from '@/store/dashboardStore';

const TOP_PRODUCTS: TopProduct[] = [
  {
    id: '1',
    name: 'Wireless Noise-Cancelling Headphones Pro',
    category: 'Audio & Tech',
    salesCount: 420,
    revenue: 41580,
    stock: 35,
    status: 'IN_STOCK',
  },
  {
    id: '2',
    name: 'Ergonomic Mechanical Keyboard RGB',
    category: 'Computer Accessories',
    salesCount: 310,
    revenue: 27900,
    stock: 4,
    status: 'LOW_STOCK',
  },
  {
    id: '3',
    name: 'Ultra-Slim 4K Portable Monitor 15.6"',
    category: 'Displays',
    salesCount: 185,
    revenue: 33300,
    stock: 12,
    status: 'IN_STOCK',
  },
  {
    id: '4',
    name: 'Smart Desk Charging Pad Trio',
    category: 'Office Lifestyle',
    salesCount: 145,
    revenue: 8700,
    stock: 0,
    status: 'OUT_OF_STOCK',
  },
];

const ICON_BADGE_COLORS = [
  'from-violet-500 to-indigo-600 shadow-violet-500/25',
  'from-cyan-400 to-blue-600 shadow-cyan-500/25',
  'from-fuchsia-500 to-purple-600 shadow-fuchsia-500/25',
  'from-emerald-400 to-teal-600 shadow-emerald-500/25',
];

export const TopProductsList: React.FC = () => {
  return (
    <Card className="p-6 gap-5 rounded-2xl bg-slate-900/70 border border-indigo-500/20 backdrop-blur-md shadow-xl ring-0 text-white justify-between h-full">
      <div className="space-y-5">
        <CardHeader className="p-0 items-center">
          <CardTitle role="heading" aria-level={3} className="text-base font-extrabold text-white tracking-tight">
            Top Selling Products
          </CardTitle>
          <CardDescription className="text-xs text-indigo-200/70">
            Highest grossing items this period
          </CardDescription>
          <CardAction>
            <Badge
              variant="outline"
              className="h-auto text-xs font-bold px-2.5 py-1 rounded-full bg-linear-to-r from-fuchsia-500/20 to-violet-500/20 text-fuchsia-300 border-fuchsia-400/30"
            >
              Top 4
            </Badge>
          </CardAction>
        </CardHeader>

        <CardContent className="p-0 space-y-3.5">
          {TOP_PRODUCTS.map((prod, idx) => (
            <div
              key={prod.id}
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 border border-indigo-500/15 hover:border-cyan-400/40 hover:bg-slate-900/80 transition-all group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl bg-linear-to-br ${
                    ICON_BADGE_COLORS[idx % ICON_BADGE_COLORS.length]
                  } flex items-center justify-center text-white shadow-md shrink-0 group-hover:scale-105 transition-transform`}
                >
                  <Package className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-white truncate group-hover:text-cyan-300 transition-colors">
                    {prod.name}
                  </h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-indigo-300/70">
                      {prod.category}
                    </span>
                    <span className="text-slate-600">•</span>
                    <span className="text-xs font-medium text-cyan-300">
                      {prod.salesCount} sold
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0 pl-3">
                <div className="text-sm font-extrabold text-white">
                  ${prod.revenue.toLocaleString()}
                </div>
                <div className="mt-0.5">
                  {prod.status === 'LOW_STOCK' && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                      <AlertTriangle className="w-3 h-3 text-amber-400" />
                      {prod.stock} left
                    </span>
                  )}
                  {prod.status === 'OUT_OF_STOCK' && (
                    <span className="text-[11px] font-bold text-rose-400">
                      Sold out
                    </span>
                  )}
                  {prod.status === 'IN_STOCK' && (
                    <span className="text-[11px] font-medium text-emerald-300">
                      {prod.stock} in stock
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </div>

      <CardFooter className="p-0 flex-col gap-3">
        <Separator className="bg-indigo-500/15" />
        <Button
          render={<Link href="/dashboard/products" />}
          nativeButton={false}
          variant="surface"
          size="sm"
          className="w-full h-auto py-2.5 text-xs font-bold text-indigo-200 hover:text-white bg-linear-to-r from-violet-600/20 to-cyan-500/20 hover:from-violet-600 hover:to-cyan-500 border-indigo-500/30 rounded-xl shadow-sm"
        >
          Manage All Products
        </Button>
      </CardFooter>
    </Card>
  );
};

export default TopProductsList;
