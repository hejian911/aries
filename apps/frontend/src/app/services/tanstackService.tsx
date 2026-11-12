import type { LoginFormData } from '@/components/form/loginForm';
import type { SignupFormData } from '@/components/form/signupForm';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

const SERVER_URI =
  process.env.NEXT_PUBLIC_SERVER_URI || 'http://localhost:8080';

export const useSignupMutation = () => {
  return useMutation({
    mutationFn: async (data: SignupFormData) => {
      const response = await axios.post(`${SERVER_URI}/api/register`, data);
      return response.data;
    },
    onSuccess: (data) => {
      console.log(data);
    },
    onError: (error) => {
      console.log(error);
    },
  });
};

export const useVerifyOtpMutation = () => {
  return useMutation({
    mutationFn: async (data: SignupFormData & { otp: string }) => {
      const response = await axios.post(`${SERVER_URI}/api/create-user`, data);
      return response.data;
    },
    onSuccess: (data) => {
      console.log(data);
    },
    onError: (error) => {
      console.log(error);
    },
  });
};

export type VerifyLoginOtpData = {
  email: string;
  otp: string;
};

export const useLoginMutation = () => {
  return useMutation({
    mutationFn: async (data: LoginFormData) => {
      const response = await axios.post(`${SERVER_URI}/api/login`, data, {
        withCredentials: true,
      });
      return response.data;
    },
    onSuccess: (data) => {
      console.log(data);
    },
    onError: (error) => {
      console.log(error);
    },
  });
};

export const useVerifyLoginOtpMutation = () => {
  return useMutation({
    mutationFn: async (data: VerifyLoginOtpData) => {
      const response = await axios.post(
        `${SERVER_URI}/api/verify-login-otp`,
        data,
        {
          withCredentials: true,
        },
      );
      return response.data;
    },
    onSuccess: (data) => {
      console.log(data);
    },
    onError: (error) => {
      console.log(error);
    },
  });
};

export type ForgotPasswordFormData = {
  email: string;
};

export type ResetPasswordFormData = {
  email: string;
  otp: string;
  newPassword: string;
};
export const useForgotPasswordMutation = () => {
  return useMutation({
    mutationFn: async (data: ForgotPasswordFormData) => {
      const response = await axios.post(
        `${SERVER_URI}/api/forgot-password`,
        data,
      );
      return response.data;
    },
    onSuccess: (data) => {
      console.log(data);
    },
    onError: (error) => {
      console.log(error);
    },
  });
};

export const useResetPasswordMutation = () => {
  return useMutation({
    mutationFn: async (data: ResetPasswordFormData) => {
      const response = await axios.post(
        `${SERVER_URI}/api/reset-password`,
        data,
      );
      return response.data;
    },
    onSuccess: (data) => {
      console.log(data);
    },
    onError: (error) => {
      console.log(error);
    },
  });
};
