import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NavItemConfig } from '@/shared/utils/mainNavItems';

interface SidebarItemProps {
  item: NavItemConfig;
  isCollapsed: boolean;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({
  item,
  isCollapsed,
}) => {
  const pathname = usePathname();
  const isActive = pathname === item.href;
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      title={isCollapsed ? item.title : undefined}
      className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 relative ${
        isActive
          ? 'bg-linear-to-r from-violet-600/25 via-indigo-600/20 to-cyan-500/10 text-white font-semibold border border-violet-500/30 shadow-md shadow-violet-500/10'
          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
      }`}
    >
      <div
        className={`flex items-center justify-center rounded-lg p-1.5 transition-all duration-200 ${
          isActive
            ? 'bg-linear-to-br from-violet-500 to-cyan-400 text-white shadow-sm shadow-violet-500/30'
            : 'text-slate-400 group-hover:text-violet-300 group-hover:bg-slate-800'
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" />
      </div>

      {!isCollapsed && (
        <span className="truncate flex-1 tracking-tight">{item.title}</span>
      )}

      {!isCollapsed && item.badge && (
        <span className="ml-auto inline-flex items-center justify-center px-2 py-0.5 text-[11px] font-bold rounded-full bg-linear-to-r from-fuchsia-500/25 to-violet-500/25 text-fuchsia-300 border border-fuchsia-400/30 shadow-2xs">
          {item.badge}
        </span>
      )}

      {isActive && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-linear-to-b from-violet-400 to-cyan-400 rounded-r-full shadow-sm shadow-cyan-400/50" />
      )}
    </Link>
  );
};

export default SidebarItem;
