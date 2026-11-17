'use client';

import React, { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/customUI/customButton';
import { Input } from '@/components/customUI/customInput';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/customUI/customField';
import EmailForm from '@/components/form/emailForm';
import OtpVerificationForm from '@/components/form/otpVerification';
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
import {
  useForgotPasswordMutation,
  useResetPasswordMutation,
} from '@/services/tanstackService';
import { getApiErrorMessage } from '@/shared/utils/apiError';

type ForgotPasswordStep = 'email' | 'otp' | 'reset';

const ForgotPassword = () => {
  const router = useRouter();
  const [step, setStep] = useState<ForgotPasswordStep>('email');
  const [userEmail, setUserEmail] = useState<string>('');
  const [verifiedOtp, setVerifiedOtp] = useState<string>('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const forgotPasswordMutation = useForgotPasswordMutation();
  const resetPasswordMutation = useResetPasswordMutation();

  const resetPasswordForm = useForm({
    defaultValues: {
      newPassword: '',
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        await resetPasswordMutation.mutateAsync({
          email: userEmail,
          otp: verifiedOtp,
          newPassword: value.newPassword,
        });
        router.push('/login');
      } catch (error) {
        setServerError(
          getApiErrorMessage(
            error,
            'Failed to reset password. Please try again.',
          ),
        );
      }
    },
  });

  const handleVerifyOtp = (otp: string) => {
    setServerError(null);
    setVerifiedOtp(otp);
    setStep('reset');
  };

  const handleResendOtp = async () => {
    if (!userEmail) return;
    await forgotPasswordMutation.mutateAsync({ email: userEmail });
  };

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
              "Enter your email address and we'll send you a verification code to reset your password."}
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
              <button
                type="button"
                onClick={() => setStep('email')}
                className="text-xs text-muted-foreground hover:text-foreground font-medium underline underline-offset-4 cursor-pointer"
              >
                ← Back to email entry
              </button>
            </div>
          </div>
        )}

        {step === 'reset' && (
          <form
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                resetPasswordForm.handleSubmit();
              }}
              className="space-y-6"
              noValidate
            >
              <FieldGroup>
                <resetPasswordForm.Field
                  name="newPassword"
                  validators={{
                    onChange: ({ value }) => {
                      if (!value) return 'New password is required';
                      if (value.length < 8) {
                        return 'Password must be at least 8 characters long';
                      }
                      return undefined;
                    },
                  }}
                >
                  {(field) => {
                    const isInvalid =
                      (field.state.meta.isTouched ||
                        resetPasswordForm.state.submissionAttempts > 0) &&
                      field.state.meta.errors.length > 0;

                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>
                          New Password
                        </FieldLabel>
                        <div className="relative">
                          <Input
                            id={field.name}
                            name={field.name}
                            type={passwordVisible ? 'text' : 'password'}
                            placeholder="Enter new password"
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) =>
                              field.handleChange(e.target.value)
                            }
                            aria-invalid={isInvalid}
                            autoComplete="new-password"
                            className="pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() =>
                              setPasswordVisible((prev) => !prev)
                            }
                            className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                            aria-label={
                              passwordVisible
                                ? 'Hide password'
                                : 'Show password'
                            }
                          >
                            {passwordVisible ? (
                              <Eye className="size-4" />
                            ) : (
                              <EyeOff className="size-4" />
                            )}
                          </Button>
                        </div>
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    );
                  }}
                </resetPasswordForm.Field>
              </FieldGroup>

              {/* Submit button subscription */}
              <resetPasswordForm.Subscribe
                selector={
                  (state) => [state.canSubmit, state.isSubmitting] as const
                }
              >
                {([canSubmit, isSubmitting]) => {
                  const isPending =
                    resetPasswordMutation.isPending || isSubmitting;
                  return (
                    <Button
                      type="submit"
                      disabled={!canSubmit || isPending}
                      className="w-full h-11 text-sm font-semibold rounded-xl bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:shadow transition-all cursor-pointer"
                    >
                      {isPending ? 'Resetting Password...' : 'Reset Password'}
                    </Button>
                  );
                }}
              </resetPasswordForm.Subscribe>

              {serverError && (
                <div className="text-center space-y-2">
                  <div
                    role="alert"
                    className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive text-center font-medium"
                  >
                    {serverError}
                  </div>
                  <Button
                    type="button"
                    variant="link"
                    onClick={() => {
                      setServerError(null);
                      setStep('otp');
                    }}
                    className="text-primary hover:underline text-sm p-0 h-auto cursor-pointer"
                  >
                    Re-enter or resend verification code
                  </Button>
                </div>
              )}
            </form>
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

export default ForgotPassword;
