import { renderHook } from '@testing-library/react';
import { useCurrentUser, useLogoutMutation } from '@/services/tanstackService';
import { useAuth } from './useAuth';

jest.mock('@/services/tanstackService', () => ({
  useCurrentUser: jest.fn(),
  useLogoutMutation: jest.fn(),
}));

describe('useAuth', () => {
  beforeEach(() => {
    (useLogoutMutation as jest.Mock).mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });
  });

  it.each([
    ['seller', true, false],
    ['SELLER', true, false],
    ['admin', false, true],
    ['ADMIN', false, true],
    ['user', false, false],
    [null, false, false],
  ])('recognizes role %s', (role, isSeller, isAdmin) => {
    (useCurrentUser as jest.Mock).mockReturnValue({
      data: role === null ? null : { role },
      isLoading: false,
      error: null,
    });

    const { result } = renderHook(() => useAuth());

    expect(result.current.role).toBe(role);
    expect(result.current.isSeller).toBe(isSeller);
    expect(result.current.isAdmin).toBe(isAdmin);
  });
});
