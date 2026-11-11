import type { LoginFormData } from '@/components/form/login-form';
import type { SignupFormData } from '@/components/form/signup-form';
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
