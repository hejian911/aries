import Link from 'next/link';
import React from 'react';
import { 
  CircleUserRound, 
  HeartIcon, 
  Search, 
  ShoppingCart, 
  UserRound } 
from 'lucide-react';
import HeaderBottom from './herder-bottom';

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
          <input
            type="text"
            placeholder="Search for products, brands and more..."
            className="w-full h-10 px-4 pr-10 font-Poppins font-medium border-[2.5px] border-blue-500 rounded-lg outline-none"
          />
          <div className="w-15 h-10 cursor-pointer flex items-center justify-center bg-[#3489FF] absolute top-0 right-0 rounded-r-lg">
            <Search color="#fff" />
          </div>
        </div>
        <div className="flex item-center gap-8">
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
      </div>
      <div className="border-b border-b-[#99999938]">
        <HeaderBottom />
      </div>
    </div>
  );
};

export default Header;
