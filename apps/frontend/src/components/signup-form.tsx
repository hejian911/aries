'use client';
import React, { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

export type SignupFormData = {
  name: string;
  email: string;
  password: string;
};

interface SignupFormProps {
  onSuccess?: (data: SignupFormData) => void;
}

const SignupForm = ({ onSuccess }: SignupFormProps) => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [serverError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
    } as SignupFormData,
    onSubmit: async ({ value }) => {
      // TODO [AR-39]: Add signup logic
      console.log(value);
      onSuccess?.(value);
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
        name="name"
        validators={{
          onChange: ({ value }) => (!value ? 'Name is required' : undefined),
        }}
      >
        {(field) => (
          <div>
            <label className="block text-gray-700 mb-1">Name</label>
            <input
              type="text"
              placeholder="User Name"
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
                className="absolute right-2 top-2"
              >
                {passwordVisible ? <Eye size={20} /> : <EyeOff size={20} />}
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

      <Button
        type="submit"
        className="w-full text-md cursor-pointer py-2 rounded-lg"
      >
        Sign Up
      </Button>
      {serverError && <p className="text-red-500 text-sm">{serverError}</p>}
    </form>
  );
};

export default SignupForm;

