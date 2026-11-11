'use client';
import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

const OtpVerificationForm = () => {
  const [canResend, setCanResend] = useState(false);
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const [timer, setTimer] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleOtpChange = (index: number, value: string) => {
    if (!/^[0-9]?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (
      e.key === 'Delete' ||
      (e.key === 'Backspace' && !otp[index] && index > 0)
    ) {
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);
      if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const resendOtp = () => {};

  return (
    <div>
      <h3 className="text-xl font-semibold text-center mb-4">
        Enter verification code:
      </h3>
      <div className="flex justify-center gap-6">
        {otp?.map((digit, index) => (
          <input
            key={index}
            type="text"
            ref={(el) => {
              if (el) inputRefs.current[index] = el;
            }}
            maxLength={1}
            className="w-12 h-12 text-center text-xl border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            value={digit}
            onChange={(e) => handleOtpChange(index, e.target.value)}
            onKeyDown={(e) => handleOtpKeyDown(index, e)}
          />
        ))}
      </div>
      <Button
        className={
          'w-full mt-4 text-md cursor-pointer bg-blue-500 texte hover:bg-blue-600 rounded-lg hover:text-white'
        }
      >
        Verify code
      </Button>
      <p className="text-center mt-4 text-sm text-gray-500">
        Didnt receive a code?{' '}
        {canResend ? (
          <Button
            className="text-blue-500 bg-transparent cursor-pointer hover:underline hover:bg-transparent"
            onClick={resendOtp}
          >
            Resend verification code
          </Button>
        ) : (
          `Resend verification code in ${timer}s`
        )}
      </p>
    </div>
  );
};

export default OtpVerificationForm;
