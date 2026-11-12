'use client';
import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import type { SignupFormData } from '@/components/form/signupForm';
import {
  useSignupMutation,
  useVerifyOtpMutation,
} from '@/app/services/tanstackService';

type OtpVerificationFormProps = {
  userData?: SignupFormData | null;
  email?: string;
  onVerifyOtp?: (otp: string) => Promise<void> | void;
  onResendOtp?: () => Promise<void> | void;
};

const OtpVerificationForm = ({
  userData,
  email,
  onVerifyOtp,
  onResendOtp,
}: OtpVerificationFormProps) => {
  const router = useRouter();
  const [canResend, setCanResend] = useState(false);
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const [timer, setTimer] = useState(60);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const verifyOtpMutation = useVerifyOtpMutation();
  const resendOtpMutation = useSignupMutation();
  const targetEmail = email ?? userData?.email;

  useEffect(() => {
    if (timer <= 0) {
      setCanResend(true);
      return;
    }
    const interval = setTimeout(() => setTimer((prev) => prev - 1), 1000);
    return () => clearTimeout(interval);
  }, [timer]);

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

  const handleVerifyOtp = async () => {
    const otpCode = otp.join('');
    setServerError(null);
    if (onVerifyOtp) {
      setIsVerifying(true);
      try {
        await onVerifyOtp(otpCode);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          setServerError(
            error.response?.data?.message ||
              error.message ||
              'Invalid or expired verification code.',
          );
        } else if (error instanceof Error) {
          setServerError(error.message);
        } else {
          setServerError('An unexpected error occurred.');
        }
      } finally {
        setIsVerifying(false);
      }
      return;
    }

    if (!userData) return;
    try {
      await verifyOtpMutation.mutateAsync({
        ...userData,
        otp: otpCode,
      });
      router.push('/login');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setServerError(
          error.response?.data?.message ||
            error.message ||
            'Invalid or expired verification code.',
        );
      } else {
        setServerError('An unexpected error occurred.');
      }
    }
  };

  const resendOtp = async () => {
    setServerError(null);
    if (onResendOtp) {
      setIsResending(true);
      try {
        await onResendOtp();
        setCanResend(false);
        setTimer(60);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          setServerError(
            error.response?.data?.message ||
              error.message ||
              'Failed to resend verification code.',
          );
        } else if (error instanceof Error) {
          setServerError(error.message);
        } else {
          setServerError('An unexpected error occurred.');
        }
      } finally {
        setIsResending(false);
      }
      return;
    }

    if (!userData) return;
    try {
      await resendOtpMutation.mutateAsync(userData);
      setCanResend(false);
      setTimer(60);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setServerError(
          error.response?.data?.message ||
            error.message ||
            'Failed to resend verification code.',
        );
      } else {
        setServerError('An unexpected error occurred.');
      }
    }
  };

  const verifyPending = verifyOtpMutation.isPending || isVerifying;
  const resendPending = resendOtpMutation.isPending || isResending;

  return (
    <div>
      <h3 className="text-xl font-semibold text-center mb-4">
        Enter verification code:
      </h3>
      {targetEmail && (
        <p className="text-center mb-4 text-sm text-gray-500">
          We sent a code to {targetEmail}
        </p>
      )}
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
        type="button"
        disabled={verifyPending || otp.some((d) => !d)}
        onClick={handleVerifyOtp}
        className="w-full mt-4 text-md cursor-pointer bg-blue-500 text-white hover:bg-blue-600 rounded-lg hover:text-white"
      >
        {verifyPending ? 'Verifying...' : 'Verify code'}
      </Button>
      <p className="text-center mt-4 text-sm text-gray-500">
        Didnt receive a code?{' '}
        {canResend ? (
          <Button
            type="button"
            disabled={resendPending}
            className="text-blue-500 bg-transparent cursor-pointer hover:underline hover:bg-transparent"
            onClick={resendOtp}
          >
            {resendPending ? 'Sending...' : 'Resend verification code'}
          </Button>
        ) : (
          `Resend verification code in ${timer}s`
        )}
      </p>
      {serverError && (
        <p className="text-red-500 text-sm text-center mt-2">{serverError}</p>
      )}
    </div>
  );
};

export default OtpVerificationForm;
