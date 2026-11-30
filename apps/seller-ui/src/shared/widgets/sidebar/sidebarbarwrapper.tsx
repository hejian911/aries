'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, User, ExternalLink } from 'lucide-react';
import { useDashboardStore } from '@/store/dashboardStore';
import { useCurrentSeller, useCurrentUser } from '@/services/tanstackService';
import SidebarMenu from './sidebar.menu';
import { SidebarItem } from './sidebar.items';
import {
  MAIN_NAV_ITEMS,
  MANAGEMENT_NAV_ITEMS,
} from '@/shared/utils/mainNavItems';

export const SidebarBarWrapper: React.FC = () => {
  const { isSidebarCollapsed, toggleSidebar } = useDashboardStore();
  const { data: seller } = useCurrentSeller();
  const { data: user } = useCurrentUser();

  const activeShop = seller?.shop?.[0];
  const sellerName =
    seller?.name || activeShop?.name || user?.name || 'Aries Seller';
  const sellerEmail = seller?.email || user?.email || 'seller@aries.com';
  const sellerSubtitle =
    activeShop?.name && activeShop.name !== sellerName
      ? activeShop.name
      : activeShop?.address || 'Merchant Studio';
  const avatarUrl =
    activeShop?.avatar?.url || seller?.avatar?.url || user?.avatar?.url || null;
  const sellerInitial = sellerName.trim()
    ? sellerName.trim()[0].toUpperCase()
    : null;

  return (
    <aside
      className={`relative z-20 flex flex-col h-screen min-h-screen border-r border-indigo-500/15 bg-[#0a0d1d]/90 backdrop-blur-xl transition-all duration-300 ease-in-out select-none ${
        isSidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Seller Header (Avatar + Seller Name) */}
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
          {/* Seller Avatar */}
          <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-violet-600 via-indigo-500 to-cyan-400 p-0.5 flex items-center justify-center shadow-lg shadow-violet-500/30 shrink-0 group-hover:scale-105 transition-transform overflow-hidden">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={sellerName}
                className="w-full h-full rounded-[10px] object-cover"
              />
            ) : (
              <div className="w-full h-full rounded-[10px] bg-slate-950/90 flex items-center justify-center text-cyan-300 font-extrabold text-sm">
                {sellerInitial ?? <User className="w-5 h-5 text-white" />}
              </div>
            )}
          </div>

          {!isSidebarCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-base tracking-tight bg-linear-to-r from-white via-indigo-100 to-cyan-300 bg-clip-text text-transparent truncate">
                {sellerName}
              </span>
              <span className="text-[11px] font-medium text-indigo-300/70 -mt-0.5 truncate">
                {sellerSubtitle}
              </span>
            </div>
          )}
        </Link>

        {/* Toggle Collapse Button */}
        <button
          type="button"
          suppressHydrationWarning
          onClick={toggleSidebar}
          aria-label={
            isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
          }
          className={`p-1.5 rounded-lg border border-indigo-500/20 bg-slate-900/95 text-slate-400 hover:text-cyan-300 hover:border-cyan-500/40 hover:bg-slate-800/90 transition-all shadow-xs shrink-0 cursor-pointer ${
            isSidebarCollapsed
              ? 'absolute -right-3 top-1/2 -translate-y-1/2 z-30 rounded-full shadow-md shadow-black/50'
              : ''
          }`}
        >
          {isSidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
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
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-semibold text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Live
            </span>
          </div>
          <p className="text-xs text-indigo-300/70 truncate mb-2.5">
            {activeShop?.website || 'https://aries.shop/seller'}
          </p>
          <a
            href={activeShop?.website || '/'}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1.5 w-full py-2 px-3 text-xs font-semibold text-white bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-cyan-500 rounded-xl shadow-md shadow-violet-600/25 transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Visit Storefront
          </a>
        </div>
      )}

      {/* Footer Seller Profile */}
      <div className="p-3 border-t border-indigo-500/15 bg-[#080b18]/90">
        <div
          className={`flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/70 border border-indigo-500/15 hover:border-indigo-500/30 transition-colors ${
            isSidebarCollapsed ? 'justify-center' : ''
          }`}
        >
          <div className="w-9 h-9 rounded-full bg-linear-to-tr from-violet-500 to-cyan-400 p-0.5 shrink-0 shadow-md shadow-violet-500/20 overflow-hidden">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={sellerName}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-cyan-300 font-bold text-sm">
                {sellerInitial ?? <User className="w-4 h-4" />}
              </div>
            )}
          </div>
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
      </div>
    </aside>
  );
};

export default SidebarBarWrapper;
