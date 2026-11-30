'use client';

import React, { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button } from '@/components/customUI/customButton';
import { Input } from '@/components/customUI/customInput';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/customUI/customField';
import {
  useForgotPasswordMutation,
  type ForgotPasswordFormData,
} from '@/services/tanstackService';
import { getApiErrorMessage } from '@/shared/utils/apiError';

export interface EmailFormProps {
  onSuccess?: (email: string) => void;
}

const EmailForm = ({ onSuccess }: EmailFormProps) => {
  const [serverError, setServerError] = useState<string | null>(null);
  const forgotPasswordMutation = useForgotPasswordMutation();

  const form = useForm({
    defaultValues: {
      email: '',
    } as ForgotPasswordFormData,
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        await forgotPasswordMutation.mutateAsync({ email: value.email });
        onSuccess?.(value.email);
      } catch (error) {
        setServerError(
          getApiErrorMessage(error, 'Failed to send OTP. Please try again.'),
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
          name="email"
          validators={{
            onChange: ({ value }) => {
              if (!value?.trim()) return 'Email is required';
              if (
                !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)
              ) {
                return 'Please enter a valid email address';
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
                <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="email"
                  placeholder="name@example.com"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  autoComplete="email"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
      </FieldGroup>

      {/* Form Submit Subscription */}
      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isSubmitting] as const}
      >
        {([canSubmit, isSubmitting]) => {
          const isPending = forgotPasswordMutation.isPending || isSubmitting;
          return (
            <Button
              type="submit"
              disabled={!canSubmit || isPending}
              className="w-full h-11 text-sm font-semibold rounded-xl bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:shadow transition-all cursor-pointer"
            >
              {isPending ? 'Sending code...' : 'Send Verification Code'}
            </Button>
          );
        }}
      </form.Subscribe>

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

export default EmailForm;
