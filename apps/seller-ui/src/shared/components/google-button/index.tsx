import React from 'react';
import Image from 'next/image';
import GoogleIcon from '@/app/assets/svg/GoogleIcon.svg';

const GoogleButton = () => {
  return (
    <div className="w-full flex justify-center my-2">
      <div className="cursor-pointer">
        <Image
          src={GoogleIcon}
          alt="Sign in with Google"
          width={180}
          height={40}
        />
      </div>
    </div>
  );
};

export default GoogleButton;
