'use client';

import React, { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/customField';
import EmailForm from '@/components/form/emailForm';
import OtpVerificationForm from '@/components/form/otpVerification';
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
    <div className="w-full py-10 min-h-[85vh] bg-[#f1f1f1] items-center justify-center">
      <h1 className="text-4xl font-poppins font-semibold text-black text-center">
        Forgot Password
      </h1>
      <p className="text-center text-lg font-medium py-3 text-[#00000099]">
        Home . Forgot Password
      </p>

      <div className="w-full flex justify-center">
        <div className="md:w-120 p-8 bg-white shadow rounded-lg">
          {step === 'email' && (
            <>
              <h3 className="text-3xl font-semibold text-center mb-2">
                Forgot Password
              </h3>
              <p className="text-center text-lg font-medium py-3 text-gray-500 mb-4">
                Enter your email address and we&apos;ll send you a verification
                code to reset your password. Remember your password?{' '}
                <Link href="/login" className="text-blue-500">
                  Login here
                </Link>
              </p>

              <EmailForm
                onSuccess={(email) => {
                  setUserEmail(email);
                  setStep('otp');
                }}
              />
            </>
          )}

          {step === 'otp' && (
            <OtpVerificationForm
              email={userEmail}
              onVerifyOtp={handleVerifyOtp}
              onResendOtp={handleResendOtp}
            />
          )}

          {step === 'reset' && (
            <>
              <h3 className="text-3xl font-semibold text-center mb-2">
                Reset Password
              </h3>
              <p className="text-center text-lg font-medium py-3 text-gray-500 mb-4">
                Please enter your new password below.
              </p>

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
                              placeholder="••••••••"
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
                        className="w-full text-base font-medium py-2 rounded-lg cursor-pointer"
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
                      className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive text-center"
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
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
