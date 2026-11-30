'use client';

import React from 'react';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  ExternalLink,
} from 'lucide-react';
import { useDashboardStore, RecentOrder } from '@/store/dashboardStore';

const MOCK_ORDERS: RecentOrder[] = [
  {
    id: '1',
    orderNumber: '#ORD-8924',
    customerName: 'Sarah Jenkins',
    customerEmail: 'sarah.j@example.com',
    date: '10 mins ago',
    amount: 149.99,
    status: 'COMPLETED',
    itemsCount: 3,
  },
  {
    id: '2',
    orderNumber: '#ORD-8923',
    customerName: 'Michael Chang',
    customerEmail: 'm.chang@example.com',
    date: '35 mins ago',
    amount: 89.5,
    status: 'PROCESSING',
    itemsCount: 1,
  },
  {
    id: '3',
    orderNumber: '#ORD-8922',
    customerName: 'Emma Watson',
    customerEmail: 'emma.w@example.com',
    date: '2 hours ago',
    amount: 320.0,
    status: 'PENDING',
    itemsCount: 5,
  },
  {
    id: '4',
    orderNumber: '#ORD-8921',
    customerName: 'David Miller',
    customerEmail: 'david.m@example.com',
    date: '4 hours ago',
    amount: 45.0,
    status: 'COMPLETED',
    itemsCount: 1,
  },
  {
    id: '5',
    orderNumber: '#ORD-8920',
    customerName: 'Sophia Lee',
    customerEmail: 'sophia.l@example.com',
    date: 'Yesterday',
    amount: 210.25,
    status: 'CANCELLED',
    itemsCount: 2,
  },
];

export const RecentOrdersTable: React.FC = () => {
  const { searchQuery } = useDashboardStore();

  const filteredOrders = MOCK_ORDERS.filter(
    (order) =>
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const getStatusBadge = (status: RecentOrder['status']) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Completed
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            Processing
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30 shadow-2xs">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            Pending
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/30 shadow-2xs">
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
            Cancelled
          </span>
        );
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-slate-900/70 border border-indigo-500/20 backdrop-blur-md shadow-xl">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-extrabold text-white tracking-tight">
            Recent Orders
          </h3>
          <p className="text-xs text-indigo-200/70 mt-0.5">
            Latest sales and fulfillment activity
          </p>
        </div>
        <a
          href="/dashboard/orders"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500/15 border border-violet-400/30 text-xs font-bold text-violet-300 hover:bg-violet-500/25 hover:text-white transition-all"
        >
          <span>View All</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-indigo-500/20 text-xs font-bold uppercase text-indigo-300/70 tracking-wider">
              <th className="pb-3.5 px-2">Order ID</th>
              <th className="pb-3.5 px-2">Customer</th>
              <th className="pb-3.5 px-2">Items</th>
              <th className="pb-3.5 px-2">Total</th>
              <th className="pb-3.5 px-2">Status</th>
              <th className="pb-3.5 px-2 text-right">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-indigo-500/10">
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-indigo-500/10 transition-colors group"
                >
                  <td className="py-3.5 px-2 font-bold text-cyan-300 group-hover:text-cyan-200 transition-colors">
                    {order.orderNumber}
                  </td>
                  <td className="py-3.5 px-2">
                    <div className="flex flex-col">
                      <span className="text-white font-semibold">
                        {order.customerName}
                      </span>
                      <span className="text-xs text-slate-400">
                        {order.customerEmail}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-2 text-slate-300">
                    {order.itemsCount} {order.itemsCount > 1 ? 'items' : 'item'}
                  </td>
                  <td className="py-3.5 px-2 font-extrabold text-white">
                    ${order.amount.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-2">
                    {getStatusBadge(order.status)}
                  </td>
                  <td className="py-3.5 px-2 text-right text-xs text-slate-400">
                    {order.date}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  No orders match the search query "{searchQuery}".
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentOrdersTable;
