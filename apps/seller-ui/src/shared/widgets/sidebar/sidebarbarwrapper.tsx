'use client';

import React from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  User,
  Store,
  ExternalLink,
  LogOut,
} from 'lucide-react';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
} from '@aries/ui';
import { Button } from '@/components/customUI/customButton';
import { useDashboardStore } from '@/store/dashboardStore';
import {
  useCurrentSeller,
  useCurrentUser,
  useLogoutMutation,
} from '@/services/tanstackService';
import SidebarMenu from './sidebar.menu';
import { SidebarItem } from './sidebar.items';
import {
  MAIN_NAV_ITEMS,
  MANAGEMENT_NAV_ITEMS,
} from '@/shared/utils/mainNavItems';

export const SidebarBarWrapper: React.FC = () => {
  const { isSidebarCollapsed, toggleSidebar, selectedShopId } =
    useDashboardStore();
  const { data: seller } = useCurrentSeller();
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogoutMutation();

  // Top Header: Active Shop / Workspace context
  const activeShop =
    seller?.shop?.find((s) => s.id === selectedShopId) ?? seller?.shop?.[0];
  const shopName = activeShop?.name || 'Aries Seller';
  const shopSubtitle =
    activeShop?.category || activeShop?.address || 'Merchant Studio';
  const shopAvatarUrl = activeShop?.avatar?.url || null;

  // Bottom Footer: Signed-in Seller Account context
  const sellerName = seller?.name || user?.name || 'Seller Account';
  const sellerEmail = seller?.email || user?.email || 'seller@aries.com';
  const sellerAvatarUrl = seller?.avatar?.url || user?.avatar?.url || null;
  const sellerInitial = sellerName.trim()
    ? sellerName.trim()[0].toUpperCase()
    : null;

  return (
    <aside
      className={`relative z-20 flex flex-col h-screen min-h-screen border-r border-indigo-500/15 bg-[#0a0d1d]/90 backdrop-blur-xl transition-all duration-300 ease-in-out select-none ${
        isSidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Workspace Header (Active Shop Logo + Name) */}
      <div
        className={`relative flex items-center h-16 border-b border-indigo-500/15 ${
          isSidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link
          href="/dashboard"
          className={`flex items-center gap-3 group ${
            isSidebarCollapsed
              ? 'justify-center shrink-0'
              : 'overflow-hidden min-w-0'
          }`}
        >
          {/* Shop Logo / Workspace Icon */}
          <Avatar className="size-10 rounded-xl bg-linear-to-tr from-violet-600 via-indigo-500 to-cyan-400 p-0.5 shadow-lg shadow-violet-500/30 shrink-0 group-hover:scale-105 transition-transform overflow-hidden after:hidden">
            {shopAvatarUrl && (
              <AvatarImage
                src={shopAvatarUrl}
                alt={shopName}
                className="rounded-[10px]"
              />
            )}
            <AvatarFallback className="rounded-[10px] bg-slate-950/85 text-cyan-300">
              <Store className="w-5 h-5" />
            </AvatarFallback>
          </Avatar>

          {!isSidebarCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-base tracking-tight bg-linear-to-r from-white via-indigo-100 to-cyan-300 bg-clip-text text-transparent truncate">
                {shopName}
              </span>
              <span className="text-[11px] font-medium text-indigo-300/70 -mt-0.5 truncate">
                {shopSubtitle}
              </span>
            </div>
          )}
        </Link>

        {/* Toggle Collapse Button */}
        <Button
          type="button"
          variant="surface"
          size="icon-xs"
          suppressHydrationWarning
          onClick={toggleSidebar}
          aria-label={
            isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
          }
          className={`p-1.5 border-indigo-500/20 bg-slate-900/95 text-slate-400 hover:text-cyan-300 hover:border-cyan-500/40 hover:bg-slate-800/90 shadow-xs shrink-0 ${
            isSidebarCollapsed
              ? 'absolute -right-3 top-1/2 -translate-y-1/2 z-30 rounded-full shadow-md shadow-black/50'
              : 'rounded-lg'
          }`}
        >
          {isSidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Navigation Menus with Scroll */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        <SidebarMenu title="Core Navigation" isCollapsed={isSidebarCollapsed}>
          {MAIN_NAV_ITEMS.map((item) => (
            <SidebarItem
              key={item.href}
              item={item}
              isCollapsed={isSidebarCollapsed}
            />
          ))}
        </SidebarMenu>

        <SidebarMenu title="Management" isCollapsed={isSidebarCollapsed}>
          {MANAGEMENT_NAV_ITEMS.map((item) => (
            <SidebarItem
              key={item.href}
              item={item}
              isCollapsed={isSidebarCollapsed}
            />
          ))}
        </SidebarMenu>
      </div>

      {/* Quick Live Store Preview Box */}
      {!isSidebarCollapsed && (
        <div className="mx-3 mb-3 p-3.5 rounded-2xl bg-linear-to-br from-violet-950/60 via-slate-900/90 to-cyan-950/40 border border-violet-500/25 shadow-lg shadow-violet-950/30">
          <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
            <span className="font-semibold">Store Status</span>
            <Badge
              variant="outline"
              className="h-auto gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border-emerald-400/30 text-emerald-300 font-semibold text-[11px]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Live
            </Badge>
          </div>
          <p className="text-xs text-indigo-300/70 truncate mb-2.5">
            {activeShop?.website || 'https://aries.shop/seller'}
          </p>
          <Button
            render={
              <a
                href={activeShop?.website || '/'}
                target="_blank"
                rel="noreferrer"
              />
            }
            nativeButton={false}
            variant="aurora"
            size="sm"
            className="w-full h-auto py-2 px-3 gap-1.5 text-xs font-semibold from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-cyan-500 hover:scale-100"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Visit Storefront
          </Button>
        </div>
      )}

      {/* Footer Signed-in Seller Account & Logout */}
      <div className="p-3 border-t border-indigo-500/15 bg-[#080b18]/90 space-y-2">
        <div
          className={`flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/70 border border-indigo-500/15 hover:border-indigo-500/30 transition-colors ${
            isSidebarCollapsed ? 'justify-center' : ''
          }`}
        >
          <Avatar className="size-9 rounded-full bg-linear-to-tr from-violet-500 to-cyan-400 p-0.5 shrink-0 shadow-md shadow-violet-500/20 overflow-hidden after:hidden">
            {sellerAvatarUrl && (
              <AvatarImage src={sellerAvatarUrl} alt={sellerName} />
            )}
            <AvatarFallback className="bg-slate-950 text-cyan-300 font-bold text-sm">
              {sellerInitial ?? <User className="w-4 h-4" />}
            </AvatarFallback>
          </Avatar>
          {!isSidebarCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {sellerName}
              </p>
              <p className="text-xs text-indigo-300/70 truncate">
                {sellerEmail}
              </p>
            </div>
          )}
        </div>

        <Button
          type="button"
          variant="danger"
          size="auto"
          suppressHydrationWarning
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          aria-label="Log out"
          title={isSidebarCollapsed ? 'Log out' : undefined}
          className={`group w-full rounded-xl text-sm font-semibold ${
            isSidebarCollapsed
              ? 'justify-center p-2.5'
              : 'justify-start gap-3 px-3 py-2.5'
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0 text-rose-400 group-hover:text-rose-300 transition-colors" />
          {!isSidebarCollapsed && (
            <span className="truncate">
              {logoutMutation.isPending ? 'Logging out...' : 'Log out'}
            </span>
          )}
        </Button>
      </div>
    </aside>
  );
};

export default SidebarBarWrapper;
