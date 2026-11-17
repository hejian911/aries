'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import GoogleButton from '@/shared/components/google-button';
import SignupForm, { SignupFormData } from '@/components/form/signupForm';
import OtpVerificationForm from '@/components/form/otpVerification';

const Signup = () => {
  const [showOtp, setShowOtp] = useState(false);
  const [userData, setUserData] = useState<SignupFormData | null>(null);

  return (
    <div className="w-full min-h-[calc(100vh-160px)] py-12 px-4 sm:px-6 flex flex-col items-center justify-center bg-radial-[at_top] from-primary/5 via-background to-muted/30">
      {/* Breadcrumb */}
      <nav
        className="flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground mb-6"
        aria-label="Breadcrumb"
      >
        <Link href="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <span className="text-muted-foreground/40">/</span>
        <span className="text-foreground font-semibold">Signup</span>
      </nav>

      {/* Auth Card */}
      <div className="w-full max-w-md bg-card rounded-2xl border border-border/80 shadow-xl shadow-slate-900/5 p-6 sm:p-8 backdrop-blur-xs">
        <div className="text-center space-y-1.5 mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-poppins">
            {showOtp ? 'Two-Step Verification' : 'Create an account'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {showOtp
              ? 'Enter the 6-digit code sent to your email to complete registration'
              : 'Enter your details below to create your account'}
          </p>
        </div>

        {!showOtp && (
          <>
            <GoogleButton text="Sign up with Google" />

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-3 text-muted-foreground font-medium tracking-wider">
                  Or register with email
                </span>
              </div>
            </div>
          </>
        )}

        {!showOtp ? (
          <>
            <SignupForm
              onSuccess={(data) => {
                setUserData(data);
                setShowOtp(true);
              }}
            />

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-semibold text-primary hover:underline hover:text-primary/90 transition-colors"
              >
                Sign in
              </Link>
            </p>
          </>
        ) : (
          <div className="space-y-4">
            <OtpVerificationForm userData={userData} />

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setShowOtp(false)}
                className="text-xs text-muted-foreground hover:text-foreground font-medium underline underline-offset-4 cursor-pointer"
              >
                ← Back to signup
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Signup;
