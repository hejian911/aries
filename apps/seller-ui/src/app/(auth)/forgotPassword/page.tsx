'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import EmailForm from '@/components/form/emailForm';
import OtpVerificationForm from '@/components/form/otpVerificationForm';
import ResetPasswordForm from '@/components/form/resetPasswordForm';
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
import { Button } from '@/components/customUI/customButton';
import { useForgotPasswordMutation } from '@/services/tanstackService';

export type ForgotPasswordStep = 'email' | 'otp' | 'reset';

export const ForgotPasswordPage = () => {
  const router = useRouter();
  const [step, setStep] = useState<ForgotPasswordStep>('email');
  const [userEmail, setUserEmail] = useState<string>('');
  const [verifiedOtp, setVerifiedOtp] = useState<string>('');

  const forgotPasswordMutation = useForgotPasswordMutation();

  const handleVerifyOtp = (otp: string) => {
    setVerifiedOtp(otp);
    setStep('reset');
  };

  const handleResendOtp = async () => {
    if (!userEmail) return;
    await forgotPasswordMutation.mutateAsync({ email: userEmail });
  };

  return (
    <div className="w-full min-h-screen py-12 px-4 sm:px-6 flex flex-col items-center justify-center bg-radial-[at_top] from-primary/5 via-background to-muted/30">
      {/* Breadcrumb */}
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Forgot Password</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page-Level Auth Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            {step === 'email' && 'Forgot Password'}
            {step === 'otp' && 'Two-Step Verification'}
            {step === 'reset' && 'Reset Password'}
          </CardTitle>
          <CardDescription>
            {step === 'email' &&
              "Enter your seller email address and we'll send you a verification code to reset your password."}
            {step === 'otp' &&
              `Enter the 6-digit verification code sent to ${userEmail}`}
            {step === 'reset' && 'Please enter your new password below.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {step === 'email' && (
            <EmailForm
              onSuccess={(email) => {
                setUserEmail(email);
                setStep('otp');
              }}
            />
          )}

          {step === 'otp' && (
            <div className="space-y-4">
              <OtpVerificationForm
                email={userEmail}
                onVerifyOtp={handleVerifyOtp}
                onResendOtp={handleResendOtp}
              />

              <div className="text-center pt-2">
                <Button
                  type="button"
                  variant="link"
                  size="auto"
                  onClick={() => setStep('email')}
                  className="text-xs text-muted-foreground hover:text-foreground font-medium underline underline-offset-4"
                >
                  ← Back to email entry
                </Button>
              </div>
            </div>
          )}

          {step === 'reset' && (
            <ResetPasswordForm
              email={userEmail}
              otp={verifiedOtp}
              onSuccess={() => router.push('/login')}
              onBackToOtp={() => setStep('otp')}
            />
          )}
        </CardContent>

        {step === 'email' && (
          <CardFooter>
            <p className="text-center text-sm text-muted-foreground">
              Remember your password?{' '}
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

export default ForgotPasswordPage;
