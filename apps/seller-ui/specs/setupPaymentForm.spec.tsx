import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SetupPaymentForm from '../src/components/form/setupPaymentForm';
import Providers from '../src/services/providers';
import { apiClient } from '../src/services/apiClient';

jest.mock('../src/services/apiClient', () => ({
  apiClient: {
    post: jest.fn(),
    get: jest.fn(),
  },
}));

describe('SetupPaymentForm - Stripe Connect Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (apiClient.get as jest.Mock).mockResolvedValue({ data: { user: null } });
  });

  const renderWithProviders = (props = {}) => {
    return render(
      <Providers>
        <SetupPaymentForm
          sellerData={{
            id: 'seller-123',
            userId: 'user-456',
            email: 'seller@example.com',
            name: 'Jane Doe',
            country: 'AU',
          }}
          shopData={{ name: 'Awesome Boutique' }}
          {...props}
        />
      </Providers>,
    );
  };

  it('should render Stripe Connect as the default payout method', () => {
    renderWithProviders();

    expect(screen.getByText('Stripe Connect')).toBeTruthy();
    expect(screen.getByText('Secured by Stripe')).toBeTruthy();
    expect(screen.getByText('Connect with Stripe')).toBeTruthy();
  });

  it('should call /api/create-stripe-connect-account-link on clicking connect button', async () => {
    (apiClient.post as jest.Mock).mockResolvedValueOnce({
      data: {
        message: 'Stripe connect account link created successfully',
        url: 'https://connect.stripe.com/setup/s/mock_session_123',
        stripeAccountId: 'acct_123',
      },
    });

    renderWithProviders();

    const connectButton = screen.getByRole('button', {
      name: /Connect with Stripe/i,
    });
    fireEvent.click(connectButton);

    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith(
        '/api/create-stripe-connect-account-link',
        expect.objectContaining({
          sellerId: 'seller-123',
          userId: 'user-456',
          email: 'seller@example.com',
          country: 'AU',
        }),
      );
    });
  });

  it('should display error message when creating stripe connect account link fails', async () => {
    (apiClient.post as jest.Mock).mockRejectedValueOnce({
      response: {
        data: {
          message:
            'Seller account not found! Only registered sellers can connect a Stripe account.',
        },
      },
    });

    renderWithProviders();

    const connectButton = screen.getByRole('button', {
      name: /Connect with Stripe/i,
    });
    fireEvent.click(connectButton);

    await waitFor(() => {
      expect(
        screen.getByText(
          'Seller account not found! Only registered sellers can connect a Stripe account.',
        ),
      ).toBeTruthy();
    });
  });

  it('should allow switching to bank transfer method and save bank details', async () => {
    const mockOnComplete = jest.fn();
    renderWithProviders({ onComplete: mockOnComplete });

    const bankTab = screen.getByRole('button', { name: /Bank Transfer/i });
    fireEvent.click(bankTab);

    expect(screen.getByLabelText(/Account Holder Name/i)).toBeTruthy();
    expect(screen.getByLabelText(/BSB \/ Routing Code/i)).toBeTruthy();
    expect(screen.getByLabelText(/Account Number/i)).toBeTruthy();

    const saveButton = screen.getByRole('button', {
      name: /Save Bank Details & Finish/i,
    });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockOnComplete).toHaveBeenCalled();
    });
  });
});
