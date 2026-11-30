'use client';

import React, { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/customUI/customButton';
import { Input } from '@/components/customUI/customInput';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/customUI/customField';
import { useResetPasswordMutation } from '@/services/tanstackService';
import { getApiErrorMessage } from '@/shared/utils/apiError';

export interface ResetPasswordFormProps {
  email: string;
  otp: string;
  onSuccess?: () => void;
  onBackToOtp?: () => void;
}

const ResetPasswordForm = ({
  email,
  otp,
  onSuccess,
  onBackToOtp,
}: ResetPasswordFormProps) => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const resetPasswordMutation = useResetPasswordMutation();

  const form = useForm({
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      if (value.newPassword !== value.confirmPassword) {
        setServerError('Passwords do not match');
        return;
      }
      try {
        await resetPasswordMutation.mutateAsync({
          email,
          otp,
          newPassword: value.newPassword,
        });
        onSuccess?.();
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
      <FieldGroup>
        <form.Field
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
                form.state.submissionAttempts > 0) &&
              field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>New Password</FieldLabel>
                <div className="relative">
                  <Input
                    id={field.name}
                    name={field.name}
                    type={passwordVisible ? 'text' : 'password'}
                    placeholder="Enter new password"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    autoComplete="new-password"
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setPasswordVisible((prev) => !prev)}
                    className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label={
                      passwordVisible ? 'Hide password' : 'Show password'
                    }
                  >
                    {passwordVisible ? (
                      <Eye className="size-4" />
                    ) : (
                      <EyeOff className="size-4" />
                    )}
                  </Button>
                </div>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        {/* Confirm Password Field */}
        <form.Field
          name="confirmPassword"
          validators={{
            onChangeListenTo: ['newPassword'],
            onChange: ({ value, fieldApi }) => {
              if (!value) return 'Please confirm your password';
              if (value !== fieldApi.form.getFieldValue('newPassword')) {
                return 'Passwords do not match';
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

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Confirm Password</FieldLabel>
                <div className="relative">
                  <Input
                    id={field.name}
                    name={field.name}
                    type={confirmPasswordVisible ? 'text' : 'password'}
                    placeholder="Confirm new password"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    autoComplete="new-password"
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setConfirmPasswordVisible((prev) => !prev)}
                    className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label={
                      confirmPasswordVisible
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                  >
                    {confirmPasswordVisible ? (
                      <Eye className="size-4" />
                    ) : (
                      <EyeOff className="size-4" />
                    )}
                  </Button>
                </div>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
      </FieldGroup>

      {/* Submit button subscription */}
      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isSubmitting] as const}
      >
        {([canSubmit, isSubmitting]) => {
          const isPending = resetPasswordMutation.isPending || isSubmitting;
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
      </form.Subscribe>

      {serverError && (
        <div className="text-center space-y-2">
          <div
            role="alert"
            className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive text-center font-medium"
          >
            {serverError}
          </div>
          {onBackToOtp && (
            <Button
              type="button"
              variant="link"
              onClick={() => {
                setServerError(null);
                onBackToOtp();
              }}
              className="text-primary hover:underline text-sm p-0 h-auto cursor-pointer"
            >
              Re-enter or resend verification code
            </Button>
          )}
        </div>
      )}
    </form>
  );
};

export default ResetPasswordForm;
