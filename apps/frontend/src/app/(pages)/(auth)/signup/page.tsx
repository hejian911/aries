'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import GoogleButton from '@/shared/components/google-button';
import SignupForm, { SignupFormData } from '@/components/form/signupForm';
import OtpVerificationForm from '@/components/form/otpVerification';
import { Button } from '@/components/customUI/customButton';
import { Separator } from '@aries/ui';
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

const Signup = () => {
  const [showOtp, setShowOtp] = useState(false);
  const [userData, setUserData] = useState<SignupFormData | null>(null);

  return (
    <div className="w-full min-h-[calc(100vh-160px)] py-12 px-4 sm:px-6 flex flex-col items-center justify-center bg-radial-[at_top] from-primary/5 via-background to-muted/30">
      {/* Breadcrumb */}
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Signup</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page-Level Auth Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            {showOtp ? 'Two-Step Verification' : 'Create an account'}
          </CardTitle>
          <CardDescription>
            {showOtp
              ? 'Enter the 6-digit code sent to your email to complete registration'
              : 'Enter your details below to create your account'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {!showOtp ? (
            <>
              <GoogleButton text="Sign up with Google" />

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <Separator />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-3 text-muted-foreground font-medium tracking-wider">
                    Or register with email
                  </span>
                </div>
              </div>

              <SignupForm
                onSuccess={(data) => {
                  setUserData(data);
                  setShowOtp(true);
                }}
              />
            </>
          ) : (
            <div className="space-y-4">
              <OtpVerificationForm userData={userData} />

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
        </CardContent>

        {!showOtp && (
          <CardFooter>
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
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
