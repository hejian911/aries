import axios from 'axios';

const handleLogout = () => {
  if (typeof window !== 'undefined') {
    // Remove token from localStorage
    localStorage.removeItem('token');

    // Only redirect if not already on an auth onboarding page
    const authPages = ['/login', '/signup', '/forgot-password', '/reset-password'];
    const isAuthPage = authPages.some((path) =>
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

    // Prevent retry if not 401, already retried, or if the failed request was the refresh-token endpoint
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest.retry &&
      !originalRequest.url?.includes('/api/refresh-token')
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
        if (!originalRequest.url?.includes('/api/current-user')) {
          handleLogout();
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;