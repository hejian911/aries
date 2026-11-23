export interface ICreateStripeAccountLink {
  body?: {
    sellerId?: string;
    userId?: string;
    email?: string;
    country?: string;
    refreshUrl?: string;
    returnUrl?: string;
    [key: string]: unknown;
  };
  sellerId?: string;
  userId?: string;
  email?: string;
  country?: string;
  refreshUrl?: string;
  returnUrl?: string;
  user?: {
    id?: string;
    email?: string;
    role?: string;
    [key: string]: unknown;
  };
  cookies?: Record<string, string>;
  [key: string]: unknown;
}
