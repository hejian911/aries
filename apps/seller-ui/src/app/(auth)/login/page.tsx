'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import GoogleButton from '@/shared/components/google-button';
import LoginForm, { LoginFormData } from '@/components/form/loginForm';
import OtpVerificationForm from '@/components/form/otpVerificationForm';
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
import { Separator } from '@aries/ui';
import { Button } from '@/components/customUI/customButton';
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
    router.push('/dashboard');
  };

  const handleResendOtp = async () => {
    if (!loginData) return;
    await loginMutation.mutateAsync(loginData);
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
            <BreadcrumbPage>Seller Login</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page-Level Auth Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            {showOtp ? 'Two-Step Verification' : 'Seller Login'}
          </CardTitle>
          <CardDescription>
            {showOtp
              ? 'Enter the 6-digit code sent to your email to continue'
              : 'Welcome back, enter your credentials to manage your store'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {!showOtp ? (
            <>
              <GoogleButton text="Sign in with Google" />

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <Separator />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-3 text-muted-foreground font-medium tracking-wider">
                    Or sign in with email
                  </span>
                </div>
              </div>

              <LoginForm
                onSuccess={(data) => {
                  setLoginData(data);
                  setShowOtp(true);
                }}
              />
            </>
          ) : (
            <div className="space-y-4">
              <OtpVerificationForm
                email={loginData?.email}
                onVerifyOtp={handleVerifyOtp}
                onResendOtp={handleResendOtp}
              />

              <div className="text-center pt-2">
                <Button
                  type="button"
                  variant="link"
                  size="auto"
                  onClick={() => setShowOtp(false)}
                  className="text-xs text-muted-foreground hover:text-foreground font-medium underline underline-offset-4"
                >
                  ← Back to login
                </Button>
              </div>
            </div>
          )}
        </CardContent>

        {!showOtp && (
          <CardFooter>
            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have a seller account?{' '}
              <Link
                href="/signup"
                className="font-semibold text-primary hover:underline hover:text-primary/90 transition-colors"
              >
                Sign up
              </Link>
            </p>
          </CardFooter>
        )}
      </Card>
    </div>
  );
};

export default Login;
