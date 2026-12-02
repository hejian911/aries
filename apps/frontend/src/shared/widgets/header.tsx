'use client';
import Link from 'next/link';
import React from 'react';
import { HeartIcon, Search, ShoppingCart } from 'lucide-react';
import { Badge, Separator } from '@aries/ui';
import { Button } from '@/components/customUI/customButton';
import { Input } from '@/components/customUI/customInput';
import HeaderBottom from './header-bottom';
import HeaderUserDropdown from './header-user-dropdown';

const Header = () => {
  return (
    <div className="w-full bg-white">
      <div className="w-[80%] py-5 m-auto flex justify-between items-center">
        <div>
          <Link href={'/'}>
            <span className="text-3xl font-semibold">Dreircle</span>
          </Link>
        </div>
        <div className="w-[50%] relative">
          <Input
            type="text"
            placeholder="Search for products, brands and more..."
            className="w-full h-10 px-4 pr-16 font-Poppins font-medium border-[2.5px] border-blue-500 rounded-lg bg-white focus-visible:border-blue-600 focus-visible:ring-blue-500/20"
          />
          <Button
            type="button"
            size="auto"
            aria-label="Search"
            className="w-15 h-10 bg-[#3489FF] hover:bg-[#2a78e6] text-white absolute top-0 right-0 rounded-l-none rounded-r-lg shadow-none"
          >
            <Search className="size-5" />
          </Button>
        </div>
        <div className="flex items-center gap-8">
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
      </div>
      <Separator className="bg-[#99999938]" />
      <HeaderBottom />
    </div>
  );
};

export default Header;
