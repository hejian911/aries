'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from '@tanstack/react-form';
import { Button } from '@/components/customUI/customButton';
import { Input } from '@/components/customUI/customInput';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/customUI/customField';
import type { SignupFormData } from '@/components/form/signupForm';
import {
  useSignupMutation,
  useVerifyOtpMutation,
} from '@/services/tanstackService';
import { getApiErrorMessage } from '@/shared/utils/apiError';

type OtpVerificationFormProps = {
  userData?: SignupFormData | null;
  email?: string;
  onVerifyOtp?: (otp: string) => Promise<void> | void;
  onResendOtp?: () => Promise<void> | void;
  onSuccess?: (result: any) => void;
};

type OtpFormValues = {
  otp: string[];
};

const OtpVerificationForm = ({
  userData,
  email,
  onVerifyOtp,
  onResendOtp,
  onSuccess,
}: OtpVerificationFormProps) => {
  const router = useRouter();
  const [canResend, setCanResend] = useState(false);
  const [timer, setTimer] = useState(60);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const verifyOtpMutation = useVerifyOtpMutation();
  const resendOtpMutation = useSignupMutation();
  const targetEmail = email ?? userData?.email;

  useEffect(() => {
    if (timer <= 0) {
      setCanResend(true);
      return;
    }
    const interval = setTimeout(() => setTimer((prev) => prev - 1), 1000);
    return () => clearTimeout(interval);
  }, [timer]);

  const form = useForm({
    defaultValues: {
      otp: ['', '', '', '', '', ''],
    } as OtpFormValues,
    onSubmit: async ({ value }) => {
      const otpCode = value.otp.join('');
      setServerError(null);

      if (onVerifyOtp) {
        setIsVerifying(true);
        try {
          await onVerifyOtp(otpCode);
        } catch (error) {
          setServerError(
            getApiErrorMessage(error, 'Invalid or expired verification code.'),
          );
        } finally {
          setIsVerifying(false);
        }
        return;
      }

      if (!userData) return;
      try {
        const result = await verifyOtpMutation.mutateAsync({
          ...userData,
          otp: otpCode,
        });
        if (onSuccess) {
          onSuccess(result);
        } else {
          router.push('/login');
        }
      } catch (error) {
        setServerError(
          getApiErrorMessage(error, 'Invalid or expired verification code.'),
        );
      }
    },
  });

  const resendOtp = async () => {
    setServerError(null);
    if (onResendOtp) {
      setIsResending(true);
      try {
        await onResendOtp();
        setCanResend(false);
        setTimer(60);
      } catch (error) {
        setServerError(
          getApiErrorMessage(error, 'Failed to resend verification code.'),
        );
      } finally {
        setIsResending(false);
      }
      return;
    }

    if (!userData) return;
    try {
      await resendOtpMutation.mutateAsync(userData);
      setCanResend(false);
      setTimer(60);
    } catch (error) {
      setServerError(
        getApiErrorMessage(error, 'Failed to resend verification code.'),
      );
    }
  };

  const isPending =
    verifyOtpMutation.isPending ||
    isVerifying ||
    resendOtpMutation.isPending ||
    isResending;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-6"
      noValidate
    >
      <div className="text-center space-y-1 mb-2">
        <h3 className="text-lg font-semibold text-foreground">
          Enter verification code:
        </h3>
        {targetEmail && (
          <p className="text-sm text-muted-foreground">
            {`We sent a code to ${targetEmail}`}
          </p>
        )}
      </div>

      <FieldGroup>
        <form.Field
          name="otp"
          validators={{
            onChange: ({ value }) => {
              if (value.some((digit) => !digit)) {
                return 'Please enter the complete 6-digit verification code';
              }
              return undefined;
            },
          }}
        >
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched ||
                form.state.submissionAttempts > 0) &&
              field.state.meta.errors.length > 0;

            const handleDigitChange = (index: number, digitValue: string) => {
              // Only allow numbers
              if (!/^[0-9]?$/.test(digitValue)) return;

              const next = [...field.state.value];
              next[index] = digitValue;
              field.handleChange(next);

              // Focus next box when digit entered
              if (digitValue && index < 5) {
                inputRefs.current[index + 1]?.focus();
              }
            };

            const handleKeyDown = (
              index: number,
              e: React.KeyboardEvent<HTMLInputElement>,
            ) => {
              if (e.key === 'Backspace') {
                if (!field.state.value[index] && index > 0) {
                  const next = [...field.state.value];
                  next[index - 1] = '';
                  field.handleChange(next);
                  inputRefs.current[index - 1]?.focus();
                } else {
                  const next = [...field.state.value];
                  next[index] = '';
                  field.handleChange(next);
                }
              } else if (e.key === 'ArrowLeft' && index > 0) {
                inputRefs.current[index - 1]?.focus();
              } else if (e.key === 'ArrowRight' && index < 5) {
                inputRefs.current[index + 1]?.focus();
              }
            };

            const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
              e.preventDefault();
              const pastedData = e.clipboardData
                .getData('text/plain')
                .trim()
                .replace(/\D/g, '')
                .slice(0, 6);

              if (!pastedData) return;

              const next = [...field.state.value];
              for (let i = 0; i < 6; i++) {
                next[i] = pastedData[i] || '';
              }
              field.handleChange(next);

              const lastIndex = Math.min(pastedData.length, 5);
              inputRefs.current[lastIndex]?.focus();
            };

            return (
              <Field data-invalid={isInvalid} className="items-center">
                <FieldLabel className="sr-only">Verification Code</FieldLabel>
                <div
                  className="flex justify-center gap-2 sm:gap-4"
                  onPaste={handlePaste}
                >
                  {field.state.value.map((digit, index) => (
                    <Input
                      key={index}
                      ref={(el) => {
                        inputRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      autoComplete={index === 0 ? 'one-time-code' : 'off'}
                      aria-label={`Digit ${index + 1} of 6`}
                      aria-invalid={isInvalid}
                      className="size-11 sm:size-12 text-center text-xl font-semibold rounded-xl border border-input bg-background/80 shadow-2xs focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 transition-all p-0"
                      value={digit}
                      onBlur={field.handleBlur}
                      onChange={(e) => handleDigitChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                    />
                  ))}
                </div>
                {isInvalid && (
                  <FieldError
                    errors={field.state.meta.errors}
                    className="text-center"
                  />
                )}
              </Field>
            );
          }}
        </form.Field>
      </FieldGroup>

      {/* Form Submit Subscription */}
      <form.Subscribe
        selector={(state) => [state.values.otp, state.isSubmitting] as const}
      >
        {([otpValues, isSubmitting]) => {
          const isComplete = otpValues.every((digit: string) => digit !== '');
          const submitting = Boolean(isSubmitting || isPending);

          return (
            <Button
              type="submit"
              disabled={!isComplete || submitting}
              className="w-full h-11 text-sm font-semibold rounded-xl bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:shadow transition-all cursor-pointer"
            >
              {submitting ? 'Verifying code...' : 'Verify code'}
            </Button>
          );
        }}
      </form.Subscribe>

      <div className="text-center text-sm text-muted-foreground">
        Didn&apos;t receive a code?{' '}
        {canResend ? (
          <Button
            type="button"
            variant="link"
            size="sm"
            disabled={isPending}
            className="p-0 h-auto font-semibold text-primary hover:underline hover:text-primary/90 cursor-pointer"
            onClick={resendOtp}
          >
            {isResending ? 'Sending...' : 'Resend code'}
          </Button>
        ) : (
          <span className="text-muted-foreground/80 font-medium">
            Resend in {timer}s
          </span>
        )}
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive text-center font-medium"
        >
          {serverError}
        </div>
      )}
    </form>
  );
};

export default OtpVerificationForm;
