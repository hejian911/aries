'use client';
import React, { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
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

      {/* password */}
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
        {(field) => (
          <div>
            <label className="block text-gray-700 mb-1">Password</label>
            <div className="relative">
              <input
                type={passwordVisible ? 'text' : 'password'}
                placeholder="Password"
                className="w-full px-3 py-3 border border-gray-300 outline-0 rounded-lg mb-1"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <Button
                type="button"
                onClick={() => setPasswordVisible(!passwordVisible)}
                className="absolute right-2 top-2 bg-transparent hover:bg-transparent text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                {passwordVisible ? (
                  <Eye size={20} className="size-5 text-gray-500 hover:text-gray-700" />
                ) : (
                  <EyeOff size={20} className="size-5 text-gray-500 hover:text-gray-700" />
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
      </form.Field>

      <div className="flex items-center justify-between my-4">
        <label className="flex items-center text-gray-600">
          <input
            type="checkbox"
            id="rememberMe"
            name="rememberMe"
            className="w-4 h-4 mr-2"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          Remember me
        </label>
        <Link href="/forgotPassword" className="ml-2 text-blue-500 text-sm">
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        disabled={loginMutation.isPending}
        className="w-full text-md cursor-pointer py-2 rounded-lg"
      >
        {loginMutation.isPending ? 'Logging in...' : 'Login'}
      </Button>
      {serverError && <p className="text-red-500 text-sm">{serverError}</p>}
    </form>
  );
};

export default LoginForm;
