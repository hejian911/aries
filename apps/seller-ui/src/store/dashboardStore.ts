import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface DashboardMetrics {
  totalRevenue: number;
  revenueGrowth: number;
  totalOrders: number;
  ordersGrowth: number;
  activeProducts: number;
  productsLowStock: number;
  customerSatisfaction: number;
  ratingScore: number;
}

export interface RecentOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  date: string;
  amount: number;
  status: 'COMPLETED' | 'PROCESSING' | 'PENDING' | 'CANCELLED';
  itemsCount: number;
}

export interface TopProduct {
  id: string;
  name: string;
  category: string;
  salesCount: number;
  revenue: number;
  stock: number;
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
}

export type TimeRange = '7d' | '30d' | '90d' | '1y';

interface DashboardState {
  // Sidebar State
  isSidebarCollapsed: boolean;
  activeMenuKey: string;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setActiveMenuKey: (key: string) => void;

  // Time filter state
  selectedTimeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;

  // Selected shop context
  selectedShopId: string | null;
  setSelectedShopId: (shopId: string | null) => void;

  // Search filter
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Notification badge & quick alerts
  unreadNotificationsCount: number;
  clearNotifications: () => void;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set) => ({
      // Sidebar initial states
      isSidebarCollapsed: false,
      activeMenuKey: '/dashboard',
      toggleSidebar: () =>
        set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
      setSidebarCollapsed: (collapsed) =>
        set({ isSidebarCollapsed: collapsed }),
      setActiveMenuKey: (key) => set({ activeMenuKey: key }),

      // Time range filter
      selectedTimeRange: '30d',
      setTimeRange: (range) => set({ selectedTimeRange: range }),

      // Shop
      selectedShopId: null,
      setSelectedShopId: (shopId) => set({ selectedShopId: shopId }),

      // Search
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),

      // Notifications
      unreadNotificationsCount: 3,
      clearNotifications: () => set({ unreadNotificationsCount: 0 }),
    }),
    {
      name: 'seller-dashboard-storage',
      storage: createJSONStorage(() => localStorage),
      // Prevent automatic hydration during SSR/first client render to avoid
      // React hydration attribute mismatch when localStorage differs from defaults
      skipHydration: true,
      partialize: (state) => ({
        isSidebarCollapsed: state.isSidebarCollapsed,
        selectedTimeRange: state.selectedTimeRange,
        selectedShopId: state.selectedShopId,
      }),
    },
  ),
);
