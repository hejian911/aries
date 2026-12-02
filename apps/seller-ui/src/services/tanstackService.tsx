import type { LoginFormData } from '@/components/form/loginForm';
import type { SignupFormData } from '@/components/form/signupForm';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AUTH_HTTP_ROUTES, Role } from '@aries/contracts';
import { toast } from '@aries/ui';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { apiClient } from './apiClient';

export type CurrentUserData = {
  id: string;
  name: string | null;
  email: string;
  role?: Role | string;
  avatar?: {
    id?: string;
    url: string;
    file_id: string;
  } | null;
  following?: string[];
  createdAt?: string;
  updatedAt?: string;
};

export type CurrentSellerShop = {
  id: string;
  name: string;
  bio?: string | null;
  category?: string | null;
  address?: string | null;
  opening_hours?: string | null;
  website?: string | null;
  avatar?: {
    file_id: string;
    url: string;
  } | null;
  coverBanner?: {
    file_id: string;
    url: string;
  } | null;
};

export type CurrentSellerData = {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone_number?: string;
  stripeId?: string | null;
  isVerified?: boolean;
  shop?: CurrentSellerShop[];
  avatar?: {
    file_id: string;
    url: string;
  } | null;
};

export const useCurrentUser = () => {
  return useQuery<CurrentUserData | null>({
    queryKey: ['currentUser'],
    queryFn: async () => {
      try {
        const response = await apiClient.get('/api/current-user');
        return response.data?.user ?? null;
      } catch (error: any) {
        if (error?.response?.status === 401) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCurrentSeller = () => {
  return useQuery<CurrentSellerData | null>({
    queryKey: ['currentSeller'],
    queryFn: async () => {
      try {
        const response = await apiClient.get('/api/current-seller');
        return response.data?.seller ?? null;
      } catch (error: any) {
        if (
          error?.response?.status === 401 ||
          error?.response?.status === 403
        ) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
};

export const useSignupMutation = () => {
  return useMutation({
    mutationFn: async (data: SignupFormData) => {
      const response = await apiClient.post('/api/register', data);
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(
        data?.message || 'Verification code sent to your email.',
      );
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to register seller account.'));
    },
  });
};

export const useVerifyOtpMutation = () => {
  return useMutation({
    mutationFn: async (data: SignupFormData & { otp: string }) => {
      const response = await apiClient.post('/api/create-seller', data);
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data?.message || 'Seller account verified!');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'OTP verification failed.'));
    },
  });
};

export type VerifyLoginOtpData = {
  email: string;
  otp: string;
  role?: Role | string;
};

export const useLoginMutation = () => {
  return useMutation({
    mutationFn: async (data: LoginFormData) => {
      const response = await apiClient.post('/api/login-seller', data);
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(
        data?.message || 'Verification code sent to your email.',
      );
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Invalid email or password.'));
    },
  });
};

export const useVerifyLoginOtpMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: VerifyLoginOtpData) => {
      const response = await apiClient.post('/api/verify-login-otp', {
        ...data,
        role: data.role ?? Role.Seller,
      });
      return response.data;
    },
    onSuccess: (data) => {
      if (data?.user) {
        queryClient.setQueryData(['currentUser'], data.user);
      }
      if (data?.seller) {
        queryClient.setQueryData(['currentSeller'], data.seller);
      }
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      queryClient.invalidateQueries({ queryKey: ['currentSeller'] });
      toast.success(data?.message || 'Signed in to Merchant Studio!');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Invalid verification code.'));
    },
  });
};

export const useLogoutMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.post('/api/logout');
      return response.data;
    },
    onSuccess: () => {
      queryClient.setQueryData(['currentUser'], null);
      queryClient.setQueryData(['currentSeller'], null);
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      queryClient.invalidateQueries({ queryKey: ['currentSeller'] });
      toast.success('Signed out successfully.');
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        try {
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
        } catch {
          // Ignore in environments like jsdom without full navigation
        }
      }
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, 'Failed to sign out. Please try again.'),
      );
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
      toast.success(
        data?.message || 'Password reset code sent to your email.',
      );
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to send reset code.'));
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
      toast.success(data?.message || 'Password reset successfully!');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to reset password.'));
    },
  });
};

export type CreateShopFormData = {
  name: string;
  bio?: string;
  category?: string;
  address?: string;
  opening_hours?: string;
  website?: string;
  sellerId?: string;
};

export const useCreateShopMutation = () => {
  return useMutation({
    mutationFn: async (data: CreateShopFormData) => {
      const response = await apiClient.post('/api/create-shop', data);
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data?.message || 'Shop created successfully!');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to create shop.'));
    },
  });
};

export type CreateStripeConnectAccountLinkData = {
  sellerId?: string;
  userId?: string;
  email?: string;
  country?: string;
  refreshUrl?: string;
  returnUrl?: string;
};

export type CreateStripeConnectAccountLinkResponse = {
  message: string;
  url: string;
  stripeAccountId: string;
  expiresAt?: number;
};

export const useCreateStripeConnectAccountLinkMutation = () => {
  return useMutation({
    mutationFn: async (
      data: CreateStripeConnectAccountLinkData,
    ): Promise<CreateStripeConnectAccountLinkResponse> => {
      const response = await apiClient.post(
        AUTH_HTTP_ROUTES.CREATE_STRIPE_CONNECT_ACCOUNT_LINK,
        data,
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(
        data?.message || 'Redirecting to Stripe Connect onboarding...',
      );
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, 'Failed to connect Stripe account.'),
      );
    },
  });
};
