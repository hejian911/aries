import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Providers from '../src/services/providers';
import { ForgotPasswordPage } from '../src/app/(auth)/forgotPassword/page';
import { apiClient } from '../src/services/apiClient';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  usePathname: () => '/forgotPassword',
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
  }),
}));

jest.mock('../src/services/apiClient', () => ({
  apiClient: {
    post: jest.fn(),
    get: jest.fn(),
  },
}));

describe('ForgotPasswordPage 3-Step Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render email step, send OTP, verify OTP, and reset password', async () => {
    (apiClient.post as jest.Mock).mockImplementation((url: string) => {
      if (url === '/api/forgot-password') {
        return Promise.resolve({
          data: { message: 'OTP sent to your email.' },
        });
      }
      if (url === '/api/reset-password') {
        return Promise.resolve({
          data: { message: 'Password reset successfully!' },
        });
      }
      return Promise.resolve({ data: {} });
    });

    render(
      <Providers>
        <ForgotPasswordPage />
      </Providers>,
    );

    // Step 1: Email entry
    expect(
      screen.getByRole('heading', { name: /Forgot Password/i }),
    ).toBeTruthy();

    const emailInput = screen.getByLabelText(/Email/i);
    fireEvent.change(emailInput, {
      target: { value: 'seller@aries.shop' },
    });

    const submitEmailBtn = screen.getByRole('button', {
      name: /Send Verification Code/i,
    });
    fireEvent.click(submitEmailBtn);

    // Step 2: OTP Verification
    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith('/api/forgot-password', {
        email: 'seller@aries.shop',
      });
      expect(
        screen.getByRole('heading', { name: /Two-Step Verification/i }),
      ).toBeTruthy();
    });

    for (let i = 1; i <= 6; i++) {
      const digitInput = screen.getByLabelText(`Digit ${i} of 6`);
      fireEvent.change(digitInput, { target: { value: String(i) } });
    }

    const verifyOtpBtn = screen.getByRole('button', { name: /Verify code/i });
    fireEvent.click(verifyOtpBtn);

    // Step 3: Reset Password
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Reset Password/i }),
      ).toBeTruthy();
    });

    const newPasswordInput = screen.getByLabelText(/^New Password$/i);
    const confirmPasswordInput = screen.getByLabelText(/^Confirm Password$/i);

    fireEvent.change(newPasswordInput, {
      target: { value: 'NewStrongPass123!' },
    });
    fireEvent.change(confirmPasswordInput, {
      target: { value: 'NewStrongPass123!' },
    });

    const resetBtn = screen.getByRole('button', { name: /Reset Password/i });
    fireEvent.click(resetBtn);

    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith('/api/reset-password', {
        email: 'seller@aries.shop',
        otp: '123456',
        newPassword: 'NewStrongPass123!',
      });
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });
});
