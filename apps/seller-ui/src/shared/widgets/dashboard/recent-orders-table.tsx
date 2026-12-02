'use client';

import React from 'react';
import Link from 'next/link';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  ExternalLink,
} from 'lucide-react';
import {
  Badge,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@aries/ui';
import { Button } from '@/components/customUI/customButton';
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
          <Badge
            variant="outline"
            className="h-auto gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-500/15 text-emerald-300 border-emerald-400/30 shadow-2xs"
          >
            <CheckCircle2 className="size-3.5! text-emerald-400" />
            Completed
          </Badge>
        );
      case 'PROCESSING':
        return (
          <Badge
            variant="outline"
            className="h-auto gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full bg-cyan-500/15 text-cyan-300 border-cyan-400/30 shadow-2xs"
          >
            <Clock className="size-3.5! text-cyan-400" />
            Processing
          </Badge>
        );
      case 'PENDING':
        return (
          <Badge
            variant="outline"
            className="h-auto gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full bg-amber-500/15 text-amber-300 border-amber-400/30 shadow-2xs"
          >
            <AlertCircle className="size-3.5! text-amber-400" />
            Pending
          </Badge>
        );
      case 'CANCELLED':
        return (
          <Badge
            variant="outline"
            className="h-auto gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full bg-rose-500/15 text-rose-300 border-rose-400/30 shadow-2xs"
          >
            <XCircle className="size-3.5! text-rose-400" />
            Cancelled
          </Badge>
        );
    }
  };

  return (
    <Card className="p-6 gap-5 rounded-2xl bg-slate-900/70 border border-indigo-500/20 backdrop-blur-md shadow-xl ring-0 text-white">
      <CardHeader className="p-0 items-center">
        <CardTitle className="text-base font-extrabold text-white tracking-tight">
          Recent Orders
        </CardTitle>
        <CardDescription className="text-xs text-indigo-200/70">
          Latest sales and fulfillment activity
        </CardDescription>
        <CardAction>
          <Button
            render={<Link href="/dashboard/orders" />}
            nativeButton={false}
            variant="surface"
            size="sm"
            className="h-auto px-3 py-1.5 rounded-xl bg-violet-500/15 border-violet-400/30 text-xs font-bold text-violet-300 hover:bg-violet-500/25 hover:text-white"
          >
            <span>View All</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="p-0">
        <Table className="text-left text-sm">
          <TableHeader className="[&_tr]:border-indigo-500/20">
            <TableRow className="border-indigo-500/20 hover:bg-transparent">
              <TableHead className="h-auto pb-3.5 px-2 text-xs font-bold uppercase text-indigo-300/70 tracking-wider">
                Order ID
              </TableHead>
              <TableHead className="h-auto pb-3.5 px-2 text-xs font-bold uppercase text-indigo-300/70 tracking-wider">
                Customer
              </TableHead>
              <TableHead className="h-auto pb-3.5 px-2 text-xs font-bold uppercase text-indigo-300/70 tracking-wider">
                Items
              </TableHead>
              <TableHead className="h-auto pb-3.5 px-2 text-xs font-bold uppercase text-indigo-300/70 tracking-wider">
                Total
              </TableHead>
              <TableHead className="h-auto pb-3.5 px-2 text-xs font-bold uppercase text-indigo-300/70 tracking-wider">
                Status
              </TableHead>
              <TableHead className="h-auto pb-3.5 px-2 text-right text-xs font-bold uppercase text-indigo-300/70 tracking-wider">
                Time
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-indigo-500/10">
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order) => (
                <TableRow
                  key={order.id}
                  className="border-indigo-500/10 hover:bg-indigo-500/10 transition-colors group"
                >
                  <TableCell className="py-3.5 px-2 font-bold text-cyan-300 group-hover:text-cyan-200 transition-colors">
                    {order.orderNumber}
                  </TableCell>
                  <TableCell className="py-3.5 px-2">
                    <div className="flex flex-col">
                      <span className="text-white font-semibold">
                        {order.customerName}
                      </span>
                      <span className="text-xs text-slate-400">
                        {order.customerEmail}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 px-2 text-slate-300">
                    {order.itemsCount} {order.itemsCount > 1 ? 'items' : 'item'}
                  </TableCell>
                  <TableCell className="py-3.5 px-2 font-extrabold text-white">
                    ${order.amount.toFixed(2)}
                  </TableCell>
                  <TableCell className="py-3.5 px-2">
                    {getStatusBadge(order.status)}
                  </TableCell>
                  <TableCell className="py-3.5 px-2 text-right text-xs text-slate-400">
                    {order.date}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-slate-400 whitespace-normal"
                >
                  No orders match the search query &ldquo;{searchQuery}&rdquo;.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default RecentOrdersTable;
