'use client';
import React, { useEffect, useState } from 'react';

const HeaderBottom = () => {
  const [show, setShow] = useState(false);
  const [isSticky, setIsSticky] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 80) {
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
      className={`w-full transition-all duration-300 ${isSticky ? 'fixed top-0 z-50 bg-white shadow-lg' : 'relative'}`}
    >
      <div
        className={`w-[80%] relative m-auto flex items-center justify-between ${isSticky ? 'pt-3' : 'py-0'}`}
      >
        <div
          className={`w-65 ${isSticky && '-mb-2'} cursor-pointer flex items-center justify-between px-5 h-12.5 bg-[#3489ff]`}
        ></div>
      </div>
    </div>
  );
};

export default HeaderBottom;
