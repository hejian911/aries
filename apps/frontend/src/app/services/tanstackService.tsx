import type { LoginFormData } from '@/components/form/loginForm';
import type { SignupFormData } from '@/components/form/signupForm';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from './apiClient';

export const useSignupMutation = () => {
  return useMutation({
    mutationFn: async (data: SignupFormData) => {
      const response = await apiClient.post('/api/register', data);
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
      const response = await apiClient.post('/api/create-user', data);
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
      const response = await apiClient.post('/api/login', data);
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
      const response = await apiClient.post('/api/verify-login-otp', data);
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
      const response = await apiClient.post('/api/forgot-password', data);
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
      const response = await apiClient.post('/api/reset-password', data);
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
