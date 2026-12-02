'use client';
import { navItems } from '@/configs/constants';
import {
  AlignLeft,
  ChevronDown,
  HeartIcon,
  ShoppingCart,
} from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import {
  Badge,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@aries/ui';
import { Button } from '@/components/customUI/customButton';
import HeaderUserDropdown from './header-user-dropdown';

const CATEGORY_LINKS = [
  { label: 'Electronics', href: '/products?category=electronics' },
  { label: 'Fashion', href: '/products?category=fashion' },
  { label: 'Home & Kitchen', href: '/products?category=home' },
  { label: 'Sports & Outdoors', href: '/products?category=sports' },
];

const HeaderBottom = () => {
  const [isSticky, setIsSticky] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      className={`w-full transition-all duration-300 ${isSticky ? 'fixed top-0 left-0 z-50 bg-white shadow-lg' : 'relative'}`}
    >
      <div className="w-[80%] relative m-auto flex items-center justify-between py-0">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                size="auto"
                className="w-65 justify-between px-5 h-10 rounded-none bg-[#3489ff] hover:bg-[#2a78e6] text-white font-semibold shadow-none"
              />
            }
          >
            <div className="flex items-center gap-2">
              <AlignLeft className="size-5" />
              <span>All Categories</span>
            </div>
            <ChevronDown className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-65 rounded-xl">
            {CATEGORY_LINKS.map((cat) => (
              <DropdownMenuItem
                key={cat.href}
                render={<Link href={cat.href} />}
                className="cursor-pointer rounded-lg"
              >
                {cat.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center">
          {navItems.map((i: NavItemsTypes, index: number) => (
            <Link
              className="px-5 font-medium text-lg"
              href={i.href}
              key={index}
            >
              {i.title}
            </Link>
          ))}
        </div>
        <div>
          {isSticky && (
            <div className="flex items-center gap-8 p-2">
              <HeaderUserDropdown />
              <div className="flex items-center gap-5">
                <Link href={'/wishlist'} className="relative">
                  <HeartIcon className="h-9 w-9" color="#3489FF" />
                  <Badge
                    variant="destructive"
                    className="size-5 p-0 border-2 border-white bg-red-500 text-white font-medium text-xs absolute -top-1 -right-1.5"
                  >
                    1
                  </Badge>
                </Link>
                <Link href={'/cart'} className="relative">
                  <ShoppingCart className="h-9 w-9" color="#3489FF" />
                  <Badge
                    variant="destructive"
                    className="size-5 p-0 border-2 border-white bg-red-500 text-white font-medium text-xs absolute -top-1 -right-1.5"
                  >
                    1
                  </Badge>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HeaderBottom;
