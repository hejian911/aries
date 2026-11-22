import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import axios from 'axios';
import ForgotPassword from '../src/app/(pages)/(auth)/forgotPassword/page';
import Providers from '../src/services/providers';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('ForgotPassword Feature', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxios.isAxiosError.mockImplementation(
      (payload: unknown): payload is any =>
        Boolean(
          payload &&
            typeof payload === 'object' &&
            'isAxiosError' in payload &&
            (payload as { isAxiosError?: boolean }).isAxiosError,
        ),
    );
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should render the initial email step and validate email input', async () => {
    render(
      <Providers>
        <ForgotPassword />
      </Providers>,
    );

    expect(
      screen.getByRole('heading', { name: 'Forgot Password', level: 3 }),
    ).toBeTruthy();

    const emailInput = screen.getByPlaceholderText('Email');
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });

    await waitFor(() => {
      expect(screen.getByText('Email is invalid')).toBeTruthy();
    });
  });

  it('should display server error when /api/forgot-password fails', async () => {
    mockedAxios.post.mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        data: {
          message: 'user not found!',
        },
      },
    });

    render(
      <Providers>
        <ForgotPassword />
      </Providers>,
    );

    const emailInput = screen.getByPlaceholderText('Email');
    fireEvent.change(emailInput, { target: { value: 'missing@example.com' } });

    const submitButton = screen.getByRole('button', { name: 'Submit' });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('user not found!')).toBeTruthy();
    });
  });

  it('should complete the 3-step forgot password flow (Email -> OTP -> Reset Password) and redirect to /login', async () => {
    // 1. Mock /api/forgot-password success
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        message: 'OTP sent to your email. Please verify your account.',
      },
    });

    render(
      <Providers>
        <ForgotPassword />
      </Providers>,
    );

    // Step 1: Enter email and submit
    const emailInput = screen.getByPlaceholderText('Email');
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/forgot-password'),
        { email: 'test@example.com' },
      );
      expect(screen.getByText('Enter verification code:')).toBeTruthy();
      expect(
        screen.getByText('We sent a code to test@example.com'),
      ).toBeTruthy();
    });

    // Step 2: Enter 6-digit OTP and verify
    const otpInputs = screen.getAllByRole('textbox');
    expect(otpInputs).toHaveLength(6);
    '123456'.split('').forEach((digit, index) => {
      fireEvent.change(otpInputs[index], { target: { value: digit } });
    });

    const verifyButton = screen.getByRole('button', { name: 'Verify code' });
    fireEvent.click(verifyButton);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Reset Password', level: 3 }),
      ).toBeTruthy();
    });

    // Step 3: Enter new password and submit
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        message: 'Password reset successfully!',
      },
    });

    const passwordInput = screen.getByPlaceholderText('Enter new password');
    fireEvent.change(passwordInput, { target: { value: 'short' } });

    await waitFor(() => {
      expect(
        screen.getByText('Password must be at least 8 characters long'),
      ).toBeTruthy();
    });

    fireEvent.change(passwordInput, {
      target: { value: 'NewStrongPassword123!' },
    });

    const confirmPasswordInput = screen.getByPlaceholderText('Confirm new password');
    fireEvent.change(confirmPasswordInput, {
      target: { value: 'DifferentPassword123!' },
    });

    await waitFor(() => {
      expect(screen.getByText('Passwords do not match')).toBeTruthy();
    });

    fireEvent.change(confirmPasswordInput, {
      target: { value: 'NewStrongPassword123!' },
    });

    const resetButton = screen.getByRole('button', { name: 'Reset Password' });
    fireEvent.click(resetButton);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/reset-password'),
        {
          email: 'test@example.com',
          otp: '123456',
          newPassword: 'NewStrongPassword123!',
        },
      );
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });

  it('should allow returning to OTP step if /api/reset-password fails and support resending OTP', async () => {
    jest.useFakeTimers();

    mockedAxios.post.mockResolvedValueOnce({
      data: {
        message: 'OTP sent to your email. Please verify your account.',
      },
    });

    render(
      <Providers>
        <ForgotPassword />
      </Providers>,
    );

    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(screen.getByText('Enter verification code:')).toBeTruthy();
    });

    // Advance 60s countdown timer to enable Resend OTP
    for (let i = 0; i < 60; i++) {
      act(() => {
        jest.advanceTimersByTime(1000);
      });
    }

    mockedAxios.post.mockResolvedValueOnce({
      data: {
        message: 'OTP sent to your email. Please verify your account.',
      },
    });

    const resendButton = screen.getByRole('button', {
      name: 'Resend verification code',
    });
    fireEvent.click(resendButton);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledTimes(2);
    });

    // Enter OTP and move to Reset Password step
    const otpInputs = screen.getAllByRole('textbox');
    '999999'.split('').forEach((digit, index) => {
      fireEvent.change(otpInputs[index], { target: { value: digit } });
    });
    fireEvent.click(screen.getByRole('button', { name: 'Verify code' }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Reset Password', level: 3 }),
      ).toBeTruthy();
    });

    // Mock /api/reset-password failure (e.g. Invalid OTP)
    mockedAxios.post.mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        data: {
          message: 'Invalid OTP! 2 attempts left.',
        },
      },
    });

    fireEvent.change(screen.getByPlaceholderText('Enter new password'), {
      target: { value: 'NewStrongPassword123!' },
    });
    fireEvent.change(screen.getByPlaceholderText('Confirm new password'), {
      target: { value: 'NewStrongPassword123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reset Password' }));

    await waitFor(() => {
      expect(screen.getByText('Invalid OTP! 2 attempts left.')).toBeTruthy();
    });

    // Click fallback button to go back to OTP verification
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Re-enter or resend verification code',
      }),
    );

    await waitFor(() => {
      expect(screen.getByText('Enter verification code:')).toBeTruthy();
    });
  });
});

