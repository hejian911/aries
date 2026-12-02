import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import axios from 'axios';
import { toast } from '@aries/ui';
import Header from '../src/shared/widgets/header';
import Providers from '../src/services/providers';
import { HeaderUserDropdownView } from '../src/shared/widgets/header-user-dropdown';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('Header & HeaderUserDropdown', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders sign in link when user is not logged in', async () => {
    mockedAxios.get.mockRejectedValueOnce({
      response: { status: 401, data: { message: 'Unauthorized' } },
    });

    render(
      <Providers>
        <Header />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getByText('Sign In')).toBeTruthy();
      expect(screen.getByText('Hello')).toBeTruthy();
    });
  });

  it('renders user details and toggles dropdown menu when logged in', async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        message: 'Current user fetched successfully',
        user: {
          id: 'user-123',
          name: 'Jane Doe',
          email: 'jane@example.com',
          avatar: null,
        },
      },
    });

    render(
      <Providers>
        <Header />
      </Providers>,
    );

    // Wait for user details to load
    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith(
        expect.stringContaining('/api/current-user'),
      );
      expect(screen.getByText('Jane Doe')).toBeTruthy();
    });

    // Dropdown options should not be visible before clicking
    expect(screen.queryByText('My Profile')).toBeNull();

    // Click to open dropdown
    fireEvent.click(screen.getByText('Jane Doe'));

    // Verify dropdown contents
    expect(screen.getByText('My Profile')).toBeTruthy();
    expect(screen.getByText('My Orders')).toBeTruthy();
    expect(screen.getByText('Wishlist')).toBeTruthy();
    expect(screen.getByText('Settings')).toBeTruthy();
    expect(screen.getByText('Sign Out')).toBeTruthy();
    expect(screen.getByText('jane@example.com')).toBeTruthy();

    // Test logout button
    mockedAxios.post.mockResolvedValueOnce({
      data: { message: 'Logged out successfully' },
    });

    fireEvent.click(screen.getByText('Sign Out'));

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/logout'),
      );
    });
  });

  it('shows an error toast and keeps user session when logout fails', async () => {
    const errorSpy = jest.spyOn(toast, 'error').mockImplementation(() => '');
    const successSpy = jest
      .spyOn(toast, 'success')
      .mockImplementation(() => '');

    mockedAxios.get.mockResolvedValueOnce({
      data: {
        message: 'Current user fetched successfully',
        user: {
          id: 'user-123',
          name: 'Jane Doe',
          email: 'jane@example.com',
          avatar: null,
        },
      },
    });
    mockedAxios.post.mockRejectedValueOnce(new Error('Gateway unavailable'));

    render(
      <Providers>
        <Header />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getByText('Jane Doe')).toBeTruthy();
    });

    fireEvent.click(screen.getByText('Jane Doe'));
    fireEvent.click(screen.getByText('Sign Out'));

    await waitFor(() => {
      expect(errorSpy).toHaveBeenCalledWith('Gateway unavailable');
    });
    expect(successSpy).not.toHaveBeenCalled();
    expect(screen.getByText('Jane Doe')).toBeTruthy();

    errorSpy.mockRestore();
    successSpy.mockRestore();
  });

  describe('HeaderUserDropdownView (Presentational Component)', () => {
    it('renders purely from props without requiring Providers or network mocks', () => {
      const mockLogout = jest.fn();
      const mockUser = {
        id: 'user-456',
        name: 'Alice Wonder',
        email: 'alice@example.com',
      };

      render(
        <HeaderUserDropdownView
          user={mockUser}
          isLoading={false}
          onLogout={mockLogout}
        />,
      );

      expect(screen.getByText('Alice Wonder')).toBeTruthy();
      expect(screen.queryByText('Sign Out')).toBeNull();

      fireEvent.click(screen.getByText('Alice Wonder'));
      expect(screen.getByText('Sign Out')).toBeTruthy();

      fireEvent.click(screen.getByText('Sign Out'));
      expect(mockLogout).toHaveBeenCalledTimes(1);
    });

    it('renders loading state when isLoading is true', () => {
      const { container } = render(
        <HeaderUserDropdownView isLoading={true} />,
      );
      expect(container.querySelector('.animate-pulse')).toBeTruthy();
    });
  });
});
