'use client';
import { navItems } from '@/configs/constants';
import {
  AlignLeft,
  ChevronDown,
  CircleUserRound,
  HeartIcon,
  ShoppingCart,
} from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';

const HeaderBottom = () => {
  const [show, setShow] = useState(false);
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
      <div
        className={`w-[80%] relative m-auto flex items-center justify-between py-0`}
      >
        <div
          className={`w-65 cursor-pointer flex items-center justify-between px-5 h-10 bg-[#3489ff]`}
          onClick={() => setShow(!show)}
        >
          <div className="flex items-center gap-2">
            <AlignLeft color="white" size={20} />
            <span className="text-white font-semibold">All Categories</span>
          </div>
          <ChevronDown color="white"></ChevronDown>
        </div>
        {show && (
          <div
            className={`absolute left-0 top-full flex-col w-65 h-10 bg-[#f5f5f5]`}
          ></div>
        )}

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
            <div className="flex item-center gap-8 p-2">
              <div className="flex items-certer gap-2">
                <Link
                  href={'/login'}
                  className="border-2 w-12.5 h-12.5 flex items-center justify-center rounded-full border-[#3489FF]"
                >
                  <CircleUserRound color="#3489FF" className="w-9 h-9" />
                </Link>

                <Link href={'/login'}>
                  <span className="block font-mdium">Hello</span>
                  <span className="font-semibold">Sign In</span>'
                </Link>
              </div>
              <div className="flex items-center gap-5">
                <Link href={'/wishlist'} className="relative">
                  <HeartIcon className="h-9 w-9" color="#3489FF" />
                  <div className="w-5 h-5 border-2 border-white bg-red-500 rounded-full items-center justify-center flex absolute -top-1 -right-1.5">
                    <span className="text-white font-medium text-sm">1</span>
                  </div>
                </Link>
                <Link href={'/cart'} className="relative">
                  <ShoppingCart className="h-9 w-9" color="#3489FF" />
                  <div className="w-5 h-5 border-2 border-white bg-red-500 rounded-full items-center justify-center flex absolute -top-1 -right-1.5">
                    <span className="text-white font-medium text-sm">1</span>
                  </div>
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
