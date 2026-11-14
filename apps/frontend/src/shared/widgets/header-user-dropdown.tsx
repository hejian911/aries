'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  CircleUserRound,
  Heart,
  LogOut,
  Package,
  Settings,
  User,
} from 'lucide-react';
import { useAuth, AuthUser } from '@/hooks/useAuth';

export interface HeaderUserDropdownProps {
  user?: AuthUser | null;
  isLoading?: boolean;
  onLogout?: () => void;
  isLoggingOut?: boolean;
}

/**
 * Presentational component: Pure UI rendering based solely on props.
 * Ideal for unit testing, Storybook, and embedded designs without state dependencies.
 */
export const HeaderUserDropdownView: React.FC<HeaderUserDropdownProps> = ({
  user,
  isLoading = false,
  onLogout,
  isLoggingOut = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 animate-pulse">
        <div className="border-2 w-12.5 h-12.5 flex items-center justify-center rounded-full border-gray-300 bg-gray-100">
          <CircleUserRound className="w-8 h-8 text-gray-300" />
        </div>
        <div className="space-y-1">
          <div className="h-3 w-10 bg-gray-200 rounded" />
          <div className="h-4 w-16 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="border-2 w-12.5 h-12.5 flex items-center justify-center rounded-full border-[#3489FF] hover:bg-blue-50 transition-colors"
        >
          <CircleUserRound color="#3489FF" className="w-9 h-9" />
        </Link>

        <Link href="/login" className="hover:text-blue-600 transition-colors">
          <span className="block font-medium">Hello</span>
          <span className="font-semibold">Sign In</span>
        </Link>
      </div>
    );
  }

  const displayName = user.name || user.email.split('@')[0];
  const initial = (user.name || user.email || 'U')[0].toUpperCase();

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 focus:outline-none cursor-pointer text-left group"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <div className="border-2 w-12.5 h-12.5 flex items-center justify-center rounded-full border-[#3489FF] overflow-hidden bg-blue-50 group-hover:shadow-md transition-shadow">
          {user.avatar?.url ? (
            <img
              src={user.avatar.url}
              alt={displayName}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-[#3489FF] font-semibold text-lg">
              {initial}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <div className="max-w-30">
            <span className="block font-medium text-xs text-gray-500">
              Hello,
            </span>
            <span className="font-semibold text-sm truncate block text-gray-900 group-hover:text-blue-600 transition-colors">
              {displayName}
            </span>
          </div>
          <ChevronDown
            size={16}
            className={`text-gray-500 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-64 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
          {/* User summary */}
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50 rounded-t-xl">
            <p className="font-semibold text-gray-900 text-sm truncate">
              {user.name || 'User'}
            </p>
            <p className="text-xs text-gray-500 truncate mt-0.5">
              {user.email}
            </p>
          </div>

          {/* Navigation items */}
          <div className="py-1">
            <Link
              href="/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              <User size={16} className="text-gray-500" />
              <span>My Profile</span>
            </Link>
            <Link
              href="/orders"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              <Package size={16} className="text-gray-500" />
              <span>My Orders</span>
            </Link>
            <Link
              href="/wishlist"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              <Heart size={16} className="text-gray-500" />
              <span>Wishlist</span>
            </Link>
            <Link
              href="/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              <Settings size={16} className="text-gray-500" />
              <span>Settings</span>
            </Link>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-100 my-1" />

          {/* Logout */}
          <div className="px-2 py-1">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onLogout?.();
              }}
              disabled={isLoggingOut}
              className="flex items-center gap-3 w-full px-3 py-2 text-sm text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
            >
              <LogOut size={16} className="text-red-500" />
              <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Connected Container Component:
 * Consumes the domain `useAuth()` hook and passes props down to `HeaderUserDropdownView`.
 * Eliminates prop-drilling in Header widgets while decoupling UI presentation from service layers.
 */
const HeaderUserDropdown: React.FC = () => {
  const { user, isLoading, logout, isLoggingOut } = useAuth();

  return (
    <HeaderUserDropdownView
      user={user}
      isLoading={isLoading}
      onLogout={logout}
      isLoggingOut={isLoggingOut}
    />
  );
};

export default HeaderUserDropdown;
