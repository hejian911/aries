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
import { useLoginMutation } from '@/services/tanstackService';
import { getApiErrorMessage } from '@/shared/utils/apiError';

export type LoginFormData = {
  email: string;
  password: string;
};

type LoginFormProps = {
  onSuccess?: (data: LoginFormData) => void;
};

const LoginForm = ({ onSuccess }: LoginFormProps) => {
  const router = useRouter();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const loginMutation = useLoginMutation();

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    } as LoginFormData,
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        await loginMutation.mutateAsync(value);
        if (onSuccess) {
          onSuccess(value);
        } else {
          router.push('/');
        }
      } catch (error) {
        setServerError(getApiErrorMessage(error, 'Invalid email or password.'));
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
        {/* Email Field */}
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
              (field.state.meta.isTouched || form.state.submissionAttempts > 0) &&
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

        {/* Password Field */}
        <form.Field
          name="password"
          validators={{
            onChange: ({ value }) => {
              if (!value) return 'Password is required';
              if (value.length < 8) {
                return 'Password must be at least 8 characters long';
              }
              return undefined;
            },
          }}
        >
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched || form.state.submissionAttempts > 0) &&
              field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                <div className="relative">
                  <Input
                    id={field.name}
                    name={field.name}
                    type={passwordVisible ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    autoComplete="current-password"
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
      </FieldGroup>

      {/* Remember me & Forgot Password */}
      <div className="flex items-center justify-between text-sm">
        <label
          htmlFor="rememberMe"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground cursor-pointer select-none"
        >
          <input
            type="checkbox"
            id="rememberMe"
            name="rememberMe"
            className="size-4 rounded-md border-border accent-primary focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          <span>Remember me</span>
        </label>
        <Link
          href="/forgotPassword"
          className="text-sm font-medium text-primary hover:underline underline-offset-4 transition-colors"
        >
          Forgot password?
        </Link>
      </div>

      {/* Form Submit Subscription */}
      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isSubmitting] as const}
      >
        {([canSubmit, isSubmitting]) => {
          const isPending = loginMutation.isPending || isSubmitting;
          return (
            <Button
              type="submit"
              disabled={!canSubmit || isPending}
              className="w-full h-11 text-sm font-semibold rounded-xl bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:shadow transition-all cursor-pointer"
            >
              {isPending ? 'Logging in...' : 'Sign in'}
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

export default LoginForm;
