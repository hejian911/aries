import axios from 'axios';

const AUTH_PAGES = [
  '/login',
  '/signup',
  '/forgotPassword',
  '/forgot-password',
  '/reset-password',
];

const SKIP_REFRESH_ENDPOINTS = [
  '/api/refresh-token',
  '/api/logout',
  '/api/login',
  '/api/login-seller',
  '/api/register',
  '/api/verify-login-otp',
  '/api/forgot-password',
  '/api/reset-password',
];

const SKIP_REDIRECT_ENDPOINTS = [
  '/api/current-user',
  '/api/current-seller',
  '/api/logout',
];

const matchesAnyEndpoint = (url: string | undefined, endpoints: string[]) =>
  Boolean(url && endpoints.some((endpoint) => url.includes(endpoint)));

const getResponseStatus = (error: unknown): number | undefined => {
  if (axios.isAxiosError(error)) {
    return error.response?.status;
  }
  return (error as { response?: { status?: number } })?.response?.status;
};

const handleLogout = () => {
  if (typeof window !== 'undefined') {
    // Remove token from localStorage
    localStorage.removeItem('token');

    // Only redirect if not already on an auth onboarding page
    const isAuthPage = AUTH_PAGES.some((path) =>
      window.location.pathname.startsWith(path),
    );

    if (!isAuthPage) {
      window.location.href = '/login';
    }
  }
};

let isRefreshing = false;
let refreshSubscribers: ((error?: unknown) => void)[] = [];

const subscriberTokenRefresh = (callback: (error?: unknown) => void) => {
  refreshSubscribers.push(callback);
};

const onRefreshSuccess = () => {
  refreshSubscribers.forEach((callback) => callback());
  refreshSubscribers = [];
};

const onRefreshFailure = (error: unknown) => {
  refreshSubscribers.forEach((callback) => callback(error));
  refreshSubscribers = [];
};

export const apiClient =
  (axios.create &&
    axios.create({
      baseURL: process.env.NEXT_PUBLIC_SERVER_URI || 'http://localhost:8080',
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    })) ||
  axios;

// Handle API requests
apiClient.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => Promise.reject(error),
);

// Handle expired tokens and refresh logic
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Prevent retry if not 401, already retried, or if the failed request is an auth/logout endpoint
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest.retry &&
      !matchesAnyEndpoint(originalRequest.url, SKIP_REFRESH_ENDPOINTS)
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          subscriberTokenRefresh((err) => {
            if (err) {
              reject(err);
            } else {
              resolve(apiClient(originalRequest));
            }
          });
        });
      }

      originalRequest.retry = true;
      isRefreshing = true;

      try {
        await apiClient.post('/api/refresh-token', {});
        isRefreshing = false;
        onRefreshSuccess();

        return apiClient(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        onRefreshFailure(refreshError);

        const refreshStatus = getResponseStatus(refreshError);
        const isRefreshAuthFailure =
          refreshStatus === 401 || refreshStatus === 403;

        if (
          isRefreshAuthFailure &&
          !matchesAnyEndpoint(originalRequest.url, SKIP_REDIRECT_ENDPOINTS)
        ) {
          handleLogout();
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;
