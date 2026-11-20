export interface ICreateShop {
  body?: {
    name: string;
    bio?: string;
    category?: string;
    address?: string;
    opening_hours?: string;
    website?: string;
    socialLinks?: any[];
    avatar?: { file_id: string; url: string };
    coverBanner?: { file_id: string; url: string };
    sellerId?: string;
    userId?: string;
    [key: string]: unknown;
  };
  sellerId?: string;
  userId?: string;
  user?: {
    id?: string;
    email?: string;
    role?: string;
    [key: string]: unknown;
  };
  cookies?: Record<string, string>;
  [key: string]: unknown;
}
