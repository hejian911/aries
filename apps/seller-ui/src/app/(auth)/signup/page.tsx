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
} from '@/components/customUI/customBreadcrumb';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/customUI/customCard';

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

      {/* Page-Level Auth & Setup Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            {showOtp ? 'Two-Step Verification' : 'Become a Seller'}
          </CardTitle>
          <CardDescription>
            {showOtp
              ? 'Enter the 6-digit code sent to your email to verify your seller account'
              : 'Enter your credentials to start selling on Dreircle'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {activeStep === 1 && (
            <>
              {!showOtp ? (
                <SignupForm
                  onSuccess={(data) => {
                    setUserData(data);
                    setShowOtp(true);
                  }}
                />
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
        </CardContent>

        {activeStep === 1 && !showOtp && (
          <CardFooter>
            <p className="text-center text-sm text-muted-foreground">
              Already have a seller account?{' '}
              <Link
                href="/login"
                className="font-semibold text-primary hover:underline hover:text-primary/90 transition-colors"
              >
                Sign in
              </Link>
            </p>
          </CardFooter>
        )}
      </Card>
    </div>
  );
};

export default Signup;
