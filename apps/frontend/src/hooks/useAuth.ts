'use client';

import {
  CurrentUserData,
  useCurrentUser,
  useLogoutMutation,
} from '@/services/tanstackService';
import { Role } from '@aries/contracts';

export type AuthUser = CurrentUserData;

export interface UseAuthReturn {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  logout: () => void;
  isLoggingOut: boolean;
  error: unknown;
  role: Role | string | null;
  isSeller: boolean;
  isAdmin: boolean;
}

export const useAuth = (): UseAuthReturn => {
  const { data: user, isLoading, error } = useCurrentUser();
  const logoutMutation = useLogoutMutation();

  const role = (user?.role as Role | string) ?? null;
  const isSeller = role === Role.Seller || role === Role.SELLER;
  const isAdmin = role === Role.Admin || role === Role.ADMIN;

  return {
    user: user ?? null,
    isAuthenticated: Boolean(user),
    isLoading,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
    error,
    role,
    isSeller,
    isAdmin,
  };
};

export default useAuth;
