import axios from 'axios';

describe('Gateway API Service E2E', () => {
  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const res = await axios.get('/api/health');

      expect(res.status).toBe(200);
      expect(res.data).toEqual({
        message: 'Gateway API Service is up and running!',
      });
    });
  });

  describe('GET /api/api-docs/', () => {
    it('should serve Swagger UI documentation', async () => {
      const res = await axios.get('/api/api-docs/');

      expect(res.status).toBe(200);
      expect(typeof res.data).toBe('string');
      expect(res.data).toContain('Swagger UI');
    });
  });

  describe('Authentication guard on protected routes', () => {
    it('should reject unauthenticated GET /api/current-user with 401', async () => {
      const res = await axios.get('/api/current-user', {
        validateStatus: () => true,
      });

      expect(res.status).toBe(401);
      expect(res.data).toMatchObject({
        statusCode: 401,
        message: 'Authentication required',
      });
    });

    it('should reject unauthenticated GET /api/current-seller with 401', async () => {
      const res = await axios.get('/api/current-seller', {
        validateStatus: () => true,
      });

      expect(res.status).toBe(401);
      expect(res.data).toMatchObject({
        statusCode: 401,
        message: 'Authentication required',
      });
    });

    it('should reject invalid Bearer token with 401', async () => {
      const res = await axios.get('/api/current-user', {
        headers: { Authorization: 'Bearer invalid.jwt.token' },
        validateStatus: () => true,
      });

      expect(res.status).toBe(401);
      expect(res.data).toMatchObject({
        statusCode: 401,
        message: 'Invalid or expired access token',
      });
    });
  });

  describe('POST /api/logout', () => {
    it('should return logout confirmation and expire all canonical and legacy auth cookies', async () => {
      const res = await axios.post('/api/logout');

      expect(res.status).toBe(201);
      expect(res.data).toEqual({
        message: 'User logged out successfully',
      });

      const setCookies = (res.headers['set-cookie'] ?? []) as string[];
      const expectedClearedCookies = [
        'user-access-token',
        'seller-access-token',
        'access_token',
        'user-refresh-token',
        'seller-refresh-token',
        'refresh_token',
        'access-token',
        'refresh-token',
        'seller_refresh_token',
        'user_refresh_token',
      ];

      for (const cookieName of expectedClearedCookies) {
        const header = setCookies.find((c) => c.startsWith(`${cookieName}=`));
        expect(header).toBeDefined();
        expect(header).toContain('Expires=Thu, 01 Jan 1970 00:00:00 GMT');
      }
    });
  });
});
