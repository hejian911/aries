'use client';
import React, { useState } from 'react';
import axios from 'axios';
import { useForm } from '@tanstack/react-form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import EmailForm from '@/components/form/emailForm';
import OtpVerificationForm from '@/components/form/otpVerification';
import {
  useForgotPasswordMutation,
  useResetPasswordMutation,
} from '@/app/services/tanstackService';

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
        if (axios.isAxiosError(error)) {
          setServerError(
            error.response?.data?.message ||
              error.message ||
              'Failed to reset password. Please try again.',
          );
        } else {
          setServerError('An unexpected error occurred.');
        }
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
                className="space-y-5"
              >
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
                  {(field) => (
                    <div>
                      <label className="block text-gray-700 mb-1">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={passwordVisible ? 'text' : 'password'}
                          placeholder="Enter new password"
                          className="w-full px-3 py-3 border border-gray-300 outline-0 rounded-lg mb-1"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                        />
                        <Button
                          type="button"
                          onClick={() => setPasswordVisible(!passwordVisible)}
                          className="absolute right-2 top-2 bg-fill-inherit hover:fill-inherit"
                        >
                          {passwordVisible ? (
                            <Eye size={20} />
                          ) : (
                            <EyeOff size={20} />
                          )}
                        </Button>
                        {field.state.meta.errors.length > 0 && (
                          <p className="text-red-500 text-sm">
                            {field.state.meta.errors.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </resetPasswordForm.Field>

                <Button
                  type="submit"
                  disabled={resetPasswordMutation.isPending}
                  className="w-full text-md cursor-pointer py-2 rounded-lg"
                >
                  {resetPasswordMutation.isPending
                    ? 'Resetting Password...'
                    : 'Reset Password'}
                </Button>

                {serverError && (
                  <div className="text-center space-y-2">
                    <p className="text-red-500 text-sm">{serverError}</p>
                    <Button
                      type="button"
                      onClick={() => {
                        setServerError(null);
                        setStep('otp');
                      }}
                      className="text-blue-500 bg-transparent cursor-pointer hover:underline hover:bg-transparent text-sm"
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
