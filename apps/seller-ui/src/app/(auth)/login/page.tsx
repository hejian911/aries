'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import GoogleButton from '@/shared/components/google-button';
import LoginForm, { LoginFormData } from '@/components/form/loginForm';
import OtpVerificationForm from '@/components/form/otpVerificationForm';

import {
  useLoginMutation,
  useVerifyLoginOtpMutation,
} from '@/services/tanstackService';

const Login = () => {
  const router = useRouter();
  const [showOtp, setShowOtp] = useState(false);
  const [loginData, setLoginData] = useState<LoginFormData | null>(null);
  const loginMutation = useLoginMutation();
  const verifyLoginOtpMutation = useVerifyLoginOtpMutation();

  const handleVerifyOtp = async (otp: string) => {
    if (!loginData) return;
    await verifyLoginOtpMutation.mutateAsync({
      email: loginData.email,
      otp,
    });
    router.push('/');
  };

  const handleResendOtp = async () => {
    if (!loginData) return;
    await loginMutation.mutateAsync(loginData);
  };

  return (
    <div className="w-full py-10 min-h-screen bg-[#f1f1f1] items-center justify-center">
      <h1 className="text-4xl font-poppins font-semibold text-black text-center">
        Login
      </h1>
      <p className="text-center text-lg font-medium py-3 text-[#00000099]">
        Home . Login
      </p>

      <div className="w-full flex justify-center">
        <div className="md:w-120 p-8 bg-white shadow rounded-lg">
          <h3 className="text-3xl font-semibold text-center mb-2">
            Login Here
          </h3>
          <p className="text-center text-lg font-medium py-3 text-gray-500 mb-4">
            Welcome back, please enter your credentials to access your account.
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-blue-500">
              Signup here
            </Link>
          </p>

          <GoogleButton />
          <div className="flex items-center my-5 text-gray-400 text-sm">
            <div className="flex-1 border-t border-gray-300" />
            <span className="mx-2">Or Sign in with Email</span>
            <div className="flex-1 border-t border-gray-300" />
          </div>

          {!showOtp ? (
            <LoginForm
              onSuccess={(data) => {
                setLoginData(data);
                setShowOtp(true);
              }}
            />
          ) : (
            <OtpVerificationForm
              email={loginData?.email}
              onVerifyOtp={handleVerifyOtp}
              onResendOtp={handleResendOtp}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
