import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import axios from 'axios';
import Header from '../src/shared/widgets/header';
import Providers from '../src/app/services/providers';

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
});
