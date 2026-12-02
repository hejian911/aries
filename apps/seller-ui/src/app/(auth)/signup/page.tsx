'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SignupForm, { SignupFormData } from '@/components/form/signupForm';
import OtpVerificationForm from '@/components/form/otpVerificationForm';
import CreateShopForm from '@/components/form/createShopForm';
import SetupPaymentForm from '@/components/form/setupPaymentForm';
import { Check } from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/customUI/customBreadcrumb';
import { Button } from '@/components/customUI/customButton';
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
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(2);
  const [showOtp, setShowOtp] = useState(false);
  const [userData, setUserData] = useState<SignupFormData | null>(null);
  const [sellerData, setSellerData] = useState<any>(null);
  const [shopData, setShopData] = useState<any>(null);

  const getStepTitle = () => {
    if (activeStep === 1) {
      return showOtp ? 'Two-Step Verification' : 'Become a Seller';
    }
    if (activeStep === 2) {
      return 'Setup Your Shop';
    }
    return 'Setup Payment & Payouts';
  };

  const getStepDescription = () => {
    if (activeStep === 1) {
      return showOtp
        ? 'Enter the 6-digit code sent to your email to verify your seller account'
        : 'Enter your credentials to start selling on Dreircle';
    }
    if (activeStep === 2) {
      return 'Provide your shop name and business information to launch your store';
    }
    return 'Connect your payout method to receive earnings from customer purchases';
  };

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
          <CardTitle>{getStepTitle()}</CardTitle>
          <CardDescription>{getStepDescription()}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* STEP 1: Account & OTP Verification */}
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
                  <OtpVerificationForm
                    userData={userData}
                    onSuccess={(result) => {
                      setSellerData(result?.seller ?? null);
                      setShowOtp(false);
                      setActiveStep(2);
                    }}
                  />

                  <div className="text-center pt-2">
                    <Button
                      type="button"
                      variant="link"
                      size="auto"
                      onClick={() => setShowOtp(false)}
                      className="text-xs text-muted-foreground hover:text-foreground font-medium underline underline-offset-4"
                    >
                      ← Back to signup
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* STEP 2: Setup Shop */}
          {activeStep === 2 && (
            <CreateShopForm
              sellerId={sellerData?.id}
              onSuccess={(createdShop) => {
                setShopData(createdShop);
                setActiveStep(3);
              }}
              onSkip={() => setActiveStep(3)}
              onBack={() => {
                setShowOtp(true);
                setActiveStep(1);
              }}
            />
          )}

          {/* STEP 3: Setup Payment */}
          {activeStep === 3 && (
            <SetupPaymentForm
              sellerData={sellerData}
              shopData={shopData}
              onComplete={() => {
                router.push('/login');
              }}
              onBack={() => setActiveStep(2)}
            />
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
