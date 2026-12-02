import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Providers from '../src/services/providers';
import { DashboardPage } from '../src/app/(auth)/dashboard/page';
import { CreateProductForm } from '../src/components/form/createProductForm';
import { SidebarBarWrapper } from '../src/shared/widgets/sidebar/sidebarbarwrapper';
import { useDashboardStore } from '../src/store/dashboardStore';
import { apiClient } from '../src/services/apiClient';

jest.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));

jest.mock('../src/services/apiClient', () => ({
  apiClient: {
    post: jest.fn(),
    get: jest.fn(),
  },
}));

describe('Seller Dashboard & CreateProductForm', () => {
  const originalImage = global.Image;

  beforeAll(() => {
    // JSDOM does not load external images; simulate immediate load so Base UI AvatarImage renders
    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private _src = '';

      get src() {
        return this._src;
      }

      set src(value: string) {
        this._src = value;
        queueMicrotask(() => {
          this.onload?.();
        });
      }
    }
    global.Image = MockImage as unknown as typeof Image;
  });

  afterAll(() => {
    global.Image = originalImage;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (apiClient.get as jest.Mock).mockImplementation((url: string) => {
      if (url === '/api/current-seller') {
        return Promise.resolve({
          data: {
            seller: {
              id: 'seller-1',
              userId: 'user-1',
              name: 'Alex Rivera',
              email: 'alex@aries.shop',
              shop: [
                {
                  id: 'shop-1',
                  name: 'Rivera Tech Studio',
                  avatar: {
                    file_id: 'avatar-1',
                    url: 'https://cdn.aries.shop/avatars/seller-1.png',
                  },
                },
              ],
            },
          },
        });
      }
      return Promise.resolve({
        data: {
          user: {
            id: 'user-1',
            name: 'Alex Rivera',
            email: 'alex@aries.shop',
            avatar: {
              file_id: 'user-avatar-1',
              url: 'https://cdn.aries.shop/avatars/user-1.png',
            },
          },
        },
      });
    });

    useDashboardStore.setState({
      isSidebarCollapsed: false,
      selectedTimeRange: '30d',
      searchQuery: '',
      unreadNotificationsCount: 3,
    });
  });

  it('should display active shop in top header, seller account in footer, and keep avatars uncropped when collapsed', async () => {
    render(
      <Providers>
        <SidebarBarWrapper />
      </Providers>,
    );

    await waitFor(() => {
      // Top header: Active shop name & shop logo
      expect(screen.getByText('Rivera Tech Studio')).toBeTruthy();
      const shopAvatar = screen.getByAltText('Rivera Tech Studio');
      expect(shopAvatar.getAttribute('src')).toBe(
        'https://cdn.aries.shop/avatars/seller-1.png',
      );

      // Footer: Signed-in seller account & seller avatar
      expect(screen.getByText('Alex Rivera')).toBeTruthy();
      expect(screen.getByText('alex@aries.shop')).toBeTruthy();
      const sellerAvatar = screen.getByAltText('Alex Rivera');
      expect(sellerAvatar.getAttribute('src')).toBe(
        'https://cdn.aries.shop/avatars/user-1.png',
      );
    });

    // Collapse the sidebar
    const collapseBtn = screen.getByRole('button', {
      name: /Collapse sidebar/i,
    });
    fireEvent.click(collapseBtn);

    // Top shop avatar and footer seller avatar remain rendered without clipping
    const collapsedShopAvatar = screen.getByAltText('Rivera Tech Studio');
    const collapsedSellerAvatar = screen.getByAltText('Alex Rivera');
    expect(collapsedShopAvatar).toBeTruthy();
    expect(collapsedSellerAvatar).toBeTruthy();
    const headerLink = collapsedShopAvatar.closest('a');
    expect(headerLink?.className).toContain('shrink-0');
    expect(headerLink?.className).not.toContain('overflow-hidden');

    // Expand the sidebar again
    const expandBtn = screen.getByRole('button', { name: /Expand sidebar/i });
    fireEvent.click(expandBtn);

    expect(screen.getByText('Rivera Tech Studio')).toBeTruthy();
    expect(screen.getByText('Alex Rivera')).toBeTruthy();
  });

  it('should render logout button in sidebar footer and trigger /api/logout on click', async () => {
    (apiClient.post as jest.Mock).mockResolvedValueOnce({
      data: { message: 'User logged out successfully' },
    });

    render(
      <Providers>
        <SidebarBarWrapper />
      </Providers>,
    );

    const logoutBtn = screen.getByRole('button', { name: /Log out/i });
    expect(logoutBtn).toBeTruthy();

    fireEvent.click(logoutBtn);

    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith('/api/logout');
    });
  });

  it('should render DashboardPage with KPI metric cards, recent orders, and top products', async () => {
    render(
      <Providers>
        <DashboardPage />
      </Providers>,
    );

    expect(screen.getByText(/Aries Merchant Studio/i)).toBeTruthy();
    expect(screen.getByText(/Total Gross Revenue/i)).toBeTruthy();
    expect(screen.getByText(/Recent Orders/i)).toBeTruthy();
    expect(screen.getByText(/Top Selling Products/i)).toBeTruthy();
  });

  it('should filter recent orders when Zustand searchQuery changes', () => {
    useDashboardStore.setState({ searchQuery: 'Sarah Jenkins' });

    render(
      <Providers>
        <DashboardPage />
      </Providers>,
    );

    expect(screen.getByText('Sarah Jenkins')).toBeTruthy();
    expect(screen.queryByText('Michael Chang')).toBeNull();
  });

  it('should render CreateProductForm and validate required fields on publish', async () => {
    render(
      <Providers>
        <CreateProductForm />
      </Providers>,
    );

    expect(screen.getByText('Create New Product')).toBeTruthy();
    expect(screen.getByText('Live Storefront Card Preview')).toBeTruthy();

    const publishBtn = screen.getByRole('button', { name: /Publish Product/i });
    fireEvent.click(publishBtn);

    await waitFor(() => {
      expect(screen.getByText(/Product title is required/i)).toBeTruthy();
      expect(screen.getByText(/Short summary is required/i)).toBeTruthy();
    });
  });

  it('should update live preview and publish product when valid inputs are provided', async () => {
    render(
      <Providers>
        <CreateProductForm />
      </Providers>,
    );

    const titleInput = screen.getByLabelText(/Product Title/i);
    const summaryInput = screen.getByLabelText(/Short Summary/i);

    fireEvent.change(titleInput, {
      target: { value: 'Aries Studio Monitor Pro' },
    });
    fireEvent.change(summaryInput, {
      target: { value: 'Studio reference monitor with 4K OLED clarity' },
    });

    // Live preview updates immediately
    expect(
      screen.getAllByText('Aries Studio Monitor Pro').length,
    ).toBeGreaterThanOrEqual(1);

    const draftBtn = screen.getByRole('button', { name: /Save as Draft/i });
    fireEvent.click(draftBtn);

    await waitFor(() => {
      expect(
        screen.getByText(/Draft saved for "Aries Studio Monitor Pro"/i),
      ).toBeTruthy();
    });
  });
});
