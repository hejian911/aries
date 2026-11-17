'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import SignupForm, { SignupFormData } from '@/components/form/signupForm';
import OtpVerificationForm from '@/components/form/otpVerificationForm';
import { Check } from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

const steps = [
  { id: 1, title: 'Create Account' },
  { id: 2, title: 'Setup Shop' },
  { id: 3, title: 'Setup Payment' },
];

const Signup = () => {
  const [activeStep] = useState(1);
  const [showOtp, setShowOtp] = useState(false);
  const [userData, setUserData] = useState<SignupFormData | null>(null);

  return (
    <div className="w-full min-h-screen py-12 px-4 sm:px-6 flex flex-col items-center justify-center bg-radial-[at_top] from-primary/5 via-background to-muted/30">
      {/* Breadcrumb */}
      <Breadcrumb className="mb-8">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Seller Setup</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Stepper Wizard */}
      <div className="w-full max-w-xl mb-8 px-2">
        <div className="flex items-center justify-between relative">
          {steps.map((step, index) => {
            const isCompleted = step.id < activeStep;
            const isCurrent = step.id === activeStep;

            return (
              <div
                key={step.id}
                className="flex-1 relative flex flex-col items-center"
              >
                {/* Connecting Line */}
                {index < steps.length - 1 && (
                  <div
                    className={`absolute top-5 left-1/2 w-full h-0.5 -translate-y-1/2 z-0 transition-colors duration-300 ${
                      step.id < activeStep ? 'bg-primary' : 'bg-border'
                    }`}
                  />
                )}

                {/* Step Circle */}
                <div
                  className={`size-10 flex items-center justify-center rounded-full text-sm font-semibold relative z-10 transition-all duration-300 ${
                    isCurrent
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25 ring-4 ring-primary/15'
                      : isCompleted
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground border border-border'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="size-4 stroke-3" />
                  ) : (
                    step.id
                  )}
                </div>

                {/* Step Label */}
                <span
                  className={`text-xs mt-2 text-center font-medium transition-colors ${
                    isCurrent
                      ? 'text-foreground font-semibold'
                      : 'text-muted-foreground'
                  }`}
                >
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Auth & Setup Card */}
      <div className="w-full max-w-md bg-card rounded-2xl border border-border/80 shadow-xl shadow-slate-900/5 p-6 sm:p-8 backdrop-blur-xs">
        <div className="text-center space-y-1.5 mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-poppins">
            {showOtp ? 'Two-Step Verification' : 'Become a Seller'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {showOtp
              ? 'Enter the 6-digit code sent to your email to verify your seller account'
              : 'Enter your credentials to start selling on Dreircle'}
          </p>
        </div>

        {activeStep === 1 && (
          <>
            {!showOtp ? (
              <>
                <SignupForm
                  onSuccess={(data) => {
                    setUserData(data);
                    setShowOtp(true);
                  }}
                />

                <p className="mt-6 text-center text-sm text-muted-foreground">
                  Already have a seller account?{' '}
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
          </>
        )}
      </div>
    </div>
  );
};

export default Signup;
