'use client';
import React, { useState } from 'react';
import axios from 'axios';
import { useForm } from '@tanstack/react-form';
import { Button } from '@/components/ui/button';
import {
  useForgotPasswordMutation,
  type ForgotPasswordFormData,
} from '@/app/services/tanstackService';

interface EmailFormProps {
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
        if (axios.isAxiosError(error)) {
          setServerError(
            error.response?.data?.message ||
              error.message ||
              'Failed to send OTP. Please try again.',
          );
        } else {
          setServerError('An unexpected error occurred.');
        }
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
      className="space-y-5"
    >
      <form.Field
        name="email"
        validators={{
          onChange: ({ value }) => {
            if (!value) return 'Email is required';
            if (
              !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)
            ) {
              return 'Email is invalid';
            }
            return undefined;
          },
        }}
      >
        {(field) => (
          <div>
            <label className="block text-gray-700 mb-1">Email</label>
            <input
              type="email"
              placeholder="Email"
              className="w-full px-3 py-3 border border-gray-300 outline-0 rounded-lg mb-1"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {field.state.meta.errors.length > 0 && (
              <p className="text-red-500 text-sm">
                {field.state.meta.errors.join(', ')}
              </p>
            )}
          </div>
        )}
      </form.Field>

      <Button
        type="submit"
        disabled={forgotPasswordMutation.isPending}
        className="w-full text-md cursor-pointer py-2 rounded-lg"
      >
        {forgotPasswordMutation.isPending ? 'Sending OTP...' : 'Submit'}
      </Button>
      {serverError && (
        <p className="text-red-500 text-sm text-center">{serverError}</p>
      )}
    </form>
  );
};

export default EmailForm;

