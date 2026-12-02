'use client';

import React, { useState } from 'react';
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
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Skeleton,
} from '@aries/ui';
import { Button } from '@/components/customUI/customButton';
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

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="size-12.5 rounded-full" />
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-10 rounded" />
          <Skeleton className="h-4 w-16 rounded" />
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
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="auto"
            className="gap-2 text-left group hover:bg-transparent"
          />
        }
      >
        <Avatar className="size-12.5 border-2 border-[#3489FF] bg-blue-50 group-hover:shadow-md transition-shadow after:hidden">
          {user.avatar?.url && (
            <AvatarImage src={user.avatar.url} alt={displayName} />
          )}
          <AvatarFallback className="bg-blue-50 text-[#3489FF] font-semibold text-lg">
            {initial}
          </AvatarFallback>
        </Avatar>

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
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-64 rounded-xl bg-white border border-gray-100 shadow-xl p-1.5"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 py-2.5 bg-gray-50/70 rounded-lg mb-1">
            <p className="font-semibold text-gray-900 text-sm truncate">
              {user.name || 'User'}
            </p>
            <p className="text-xs font-normal text-gray-500 truncate mt-0.5">
              {user.email}
            </p>
          </DropdownMenuLabel>

          <DropdownMenuItem
            render={<Link href="/profile" />}
            className="gap-3 px-3 py-2 rounded-lg text-gray-700 focus:bg-blue-50 focus:text-blue-600 cursor-pointer"
          >
            <User className="size-4 text-gray-500" />
            <span>My Profile</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<Link href="/orders" />}
            className="gap-3 px-3 py-2 rounded-lg text-gray-700 focus:bg-blue-50 focus:text-blue-600 cursor-pointer"
          >
            <Package className="size-4 text-gray-500" />
            <span>My Orders</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<Link href="/wishlist" />}
            className="gap-3 px-3 py-2 rounded-lg text-gray-700 focus:bg-blue-50 focus:text-blue-600 cursor-pointer"
          >
            <Heart className="size-4 text-gray-500" />
            <span>Wishlist</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<Link href="/settings" />}
            className="gap-3 px-3 py-2 rounded-lg text-gray-700 focus:bg-blue-50 focus:text-blue-600 cursor-pointer"
          >
            <Settings className="size-4 text-gray-500" />
            <span>Settings</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-1.5 bg-gray-100" />

        <DropdownMenuItem
          variant="destructive"
          disabled={isLoggingOut}
          onClick={() => onLogout?.()}
          className="gap-3 px-3 py-2 rounded-lg text-red-600 focus:bg-red-50 focus:text-red-600 cursor-pointer"
        >
          <LogOut className="size-4 text-red-500" />
          <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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
