'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import Link from 'next/link';
import GoogleButton from '@/shared/components/google-button';
import { Eye, EyeOff } from 'lucide-react';

type FormData = {
  email: string;
  password: string;
};

const Login = () => {
  const [passwordVisiable, setPasswordVisible] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  const onSubmit = (data: FormData) => {
    //TODO: Add login logic
    console.log(data);
  };
  return (
    <div className="w-full py-10 min-h-[85vh] bg-[#f1f1f1] items-center justify-center">
      <h1 className="text-4xl font-poppins font-semibold text-black text-center">
        Login
      </h1>
      <p className="text-center text-lg font-medium py-3 text-[#00000099]">
        Home . Login
      </p>

      <div className="w-full flex justify-center">
        <div className="md:w-120 p-8 bg-white shadow rounded-lg">
          <h3 className="text-3xl font-semibold text-center mb-2">
            Login Here
          </h3>
          <p className="text-center text-lg font-medium py-3 text-gray-500 mb-4">
            Welcome back, please enter your credentials to access your account.
            Don't have an account?{' '}
            <Link href="/signup" className="text-blue-500">
              Signup here
            </Link>
          </p>

          <GoogleButton />
          <div className="flex items-center my-5 text-gray-400 text-sm">
            <div className="flex-1 border-t border-gray-300" />
            <span className="mx-2">Or Sign in with Email</span>
            <div className="flex-1 border-t border-gray-300" />
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <label className="block text-gray-700 mb-1">Email</label>
            <input
              type="email"
              placeholder="Email"
              className="w-full px-3 py-3 border border-gray-300 outline-0 rounded-lg mb-1"
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message: 'Email is invalid',
                },
              })}
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
            {/* password */}
            <label className="block text-gray-700 mb-1">Password</label>
            <div className="relative">
              <input
                type={passwordVisiable ? 'text' : 'password'}
                placeholder="Password"
                className="w-full px-3 py-3 border border-gray-300 outline-0 rounded-lg mb-1"
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 8,
                    message: 'Password must be at least 8 characters long',
                  },
                })}
              />
              <button
                type="button"
                onClick={() => setPasswordVisible(!passwordVisiable)}
                className="absolute right-4 top-4"
              >
                {passwordVisiable ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
              {errors.password && (
                <p className="text-red-500 text-sm">
                  {String(errors.password.message)}
                </p>
              )}
            </div>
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
              <Link
                href="/forgot-password"
                className="ml-2 text-blue-500 text-sm"
              >
                Forgot password?
              </Link>
            </div>
            <button
              type="button"
              className="w-full text-lg cursor-pointer bg-black text-white py-2 rounded-lg"
            >
              Login
            </button>
            {serverError && (
              <p className="text-red-500 text-sm">{serverError}</p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
