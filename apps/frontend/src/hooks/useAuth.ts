'use client';

import {
  CurrentUserData,
  useCurrentUser,
  useLogoutMutation,
} from '@/app/services/tanstackService';

export type AuthUser = CurrentUserData;

export interface UseAuthReturn {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  logout: () => void;
  isLoggingOut: boolean;
  error: unknown;
}

export const useAuth = (): UseAuthReturn => {
  const { data: user, isLoading, error } = useCurrentUser();
  const logoutMutation = useLogoutMutation();

  return {
    user: user ?? null,
    isAuthenticated: Boolean(user),
    isLoading,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
    error,
  };
};

export default useAuth;
