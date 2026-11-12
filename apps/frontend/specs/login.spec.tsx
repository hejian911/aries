import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import axios from 'axios';
import Login from '../src/app/(pages)/(auth)/login/page';
import Providers from '../src/app/services/providers';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('Login OTP Verification Flow', () => {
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

  it('should show OTP verification step after email & password login and redirect on OTP verification', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        message: 'OTP sent to your email. Please verify your login.',
        requiresOtp: true,
        email: 'test@example.com',
      },
    });

    render(
      <Providers>
        <Login />
      </Providers>,
    );

    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Password');

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'StrongPassword123!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/login'),
        { email: 'test@example.com', password: 'StrongPassword123!' },
        { withCredentials: true },
      );
      expect(screen.getByText('Enter verification code:')).toBeTruthy();
      expect(
        screen.getByText('We sent a code to test@example.com'),
      ).toBeTruthy();
    });

    expect(mockPush).not.toHaveBeenCalled();

    mockedAxios.post.mockResolvedValueOnce({
      data: {
        message: 'User logged in successfully',
        user: {
          id: '1',
          name: 'Test User',
          email: 'test@example.com',
        },
      },
    });

    const otpInputs = screen.getAllByRole('textbox');
    expect(otpInputs).toHaveLength(6);
    '123456'.split('').forEach((digit, index) => {
      fireEvent.change(otpInputs[index], { target: { value: digit } });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Verify code' }));

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/verify-login-otp'),
        { email: 'test@example.com', otp: '123456' },
        { withCredentials: true },
      );
      expect(mockPush).toHaveBeenCalledWith('/');
    });
  });

  it('should display error message when OTP verification fails', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        message: 'OTP sent to your email. Please verify your login.',
        requiresOtp: true,
        email: 'test@example.com',
      },
    });

    render(
      <Providers>
        <Login />
      </Providers>,
    );

    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Password'), {
      target: { value: 'StrongPassword123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(screen.getByText('Enter verification code:')).toBeTruthy();
    });

    mockedAxios.post.mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        data: {
          message: 'Invalid OTP! 2 attempts left.',
        },
      },
    });

    const otpInputs = screen.getAllByRole('textbox');
    '123456'.split('').forEach((digit, index) => {
      fireEvent.change(otpInputs[index], { target: { value: digit } });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Verify code' }));

    await waitFor(() => {
      expect(screen.getByText('Invalid OTP! 2 attempts left.')).toBeTruthy();
    });
    expect(mockPush).not.toHaveBeenCalled();
  });
});

