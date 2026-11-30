'use client';
import { BarChart3, CreditCard, HelpCircle, LayoutDashboard, Package, Settings, ShoppingBag, Store, Tag, Users } from "lucide-react";

export interface NavItemConfig {
    title: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
}
export const MAIN_NAV_ITEMS: NavItemConfig[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
    },
    {
        title: 'Orders',
        href: '/dashboard/orders',
        icon: ShoppingBag,
        badge: 5,
    },
    {
        title: 'Products',
        href: '/dashboard/products',
        icon: Package,
    },
    {
        title: 'Categories & Tags',
        href: '/dashboard/categories',
        icon: Tag,
    },
    {
        title: 'Customers',
        href: '/dashboard/customers',
        icon: Users,
    },
    {
        title: 'Analytics & Reports',
        href: '/dashboard/analytics',
        icon: BarChart3,
    },
];

export const MANAGEMENT_NAV_ITEMS: NavItemConfig[] = [
    {
        title: 'Shop Settings',
        href: '/dashboard/shop',
        icon: Store,
    },
    {
        title: 'Payouts & Billing',
        href: '/dashboard/payouts',
        icon: CreditCard,
    },
    {
        title: 'Settings',
        href: '/dashboard/settings',
        icon: Settings,
    },
    {
        title: 'Help & Support',
        href: '/dashboard/support',
        icon: HelpCircle,
    },
];