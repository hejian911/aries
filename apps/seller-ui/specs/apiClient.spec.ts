import { AxiosError, AxiosHeaders, InternalAxiosRequestConfig } from 'axios';
import { apiClient } from '../src/services/apiClient';

const createAxiosError = (
  status: number,
  url: string,
  message: string,
): AxiosError => {
  const config = {
    url,
    headers: new AxiosHeaders(),
  } as InternalAxiosRequestConfig;

  return new AxiosError(message, String(status), config, null, {
    status,
    statusText: message,
    headers: {},
    config,
    data: { message },
  });
};

describe('seller-ui apiClient interceptor', () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    localStorage.setItem('token', 'active-seller-token');
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
    localStorage.clear();
    jest.restoreAllMocks();
  });

  it('rejects a 401 /api/logout without refreshing or clearing session state', async () => {
    const adapter = jest.fn(async (config: InternalAxiosRequestConfig) => {
      throw createAxiosError(401, config.url || '', 'Unauthorized logout');
    });
    apiClient.defaults.adapter = adapter;

    await expect(apiClient.post('/api/logout')).rejects.toMatchObject({
      response: { status: 401 },
    });

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(adapter.mock.calls[0][0].url).toBe('/api/logout');
    expect(localStorage.getItem('token')).toBe('active-seller-token');
  });

  it('does not force logout or clear token when /api/refresh-token fails with 503', async () => {
    const adapter = jest.fn(async (config: InternalAxiosRequestConfig) => {
      if (config.url === '/api/orders') {
        throw createAxiosError(401, config.url, 'Access token expired');
      }
      if (config.url === '/api/refresh-token') {
        throw createAxiosError(503, config.url, 'Auth service unavailable');
      }
      return {
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    });
    apiClient.defaults.adapter = adapter;

    await expect(apiClient.get('/api/orders')).rejects.toMatchObject({
      response: { status: 503 },
    });

    expect(adapter).toHaveBeenCalledTimes(2);
    expect(adapter.mock.calls[0][0].url).toBe('/api/orders');
    expect(adapter.mock.calls[1][0].url).toBe('/api/refresh-token');
    expect(localStorage.getItem('token')).toBe('active-seller-token');
  });

  it('does not force logout when /api/current-seller fails refresh with 401', async () => {
    const adapter = jest.fn(async (config: InternalAxiosRequestConfig) => {
      if (config.url === '/api/current-seller') {
        throw createAxiosError(401, config.url, 'Unauthorized');
      }
      if (config.url === '/api/refresh-token') {
        throw createAxiosError(401, config.url, 'Refresh token expired');
      }
      return {
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    });
    apiClient.defaults.adapter = adapter;

    await expect(apiClient.get('/api/current-seller')).rejects.toMatchObject({
      response: { status: 401 },
    });

    expect(localStorage.getItem('token')).toBe('active-seller-token');
  });

  it('clears token when /api/refresh-token rejects with 401 for a protected endpoint', async () => {
    const adapter = jest.fn(async (config: InternalAxiosRequestConfig) => {
      if (config.url === '/api/orders') {
        throw createAxiosError(401, config.url, 'Access token expired');
      }
      if (config.url === '/api/refresh-token') {
        throw createAxiosError(401, config.url, 'Refresh token expired');
      }
      return {
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    });
    apiClient.defaults.adapter = adapter;

    await expect(apiClient.get('/api/orders')).rejects.toMatchObject({
      response: { status: 401 },
    });

    expect(localStorage.getItem('token')).toBeNull();
  });
});
