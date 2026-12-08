import { test, expect, type Page, type Route } from '@playwright/test';

async function fulfillCorsJson(route: Route, status: number, body: unknown) {
  const origin = route.request().headers()['origin'] || 'http://127.0.0.1:3000';
  const corsHeaders = {
    'access-control-allow-origin': origin,
    'access-control-allow-credentials': 'true',
    'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'access-control-allow-headers': 'Content-Type, Authorization, Accept',
  };

  if (route.request().method() === 'OPTIONS') {
    await route.fulfill({ status: 204, headers: corsHeaders });
    return;
  }

  await route.fulfill({
    status,
    contentType: 'application/json',
    headers: corsHeaders,
    body: JSON.stringify(body),
  });
}

async function mockUnauthenticatedSession(page: Page) {
  await page.route('**/api/current-user', (route) =>
    fulfillCorsJson(route, 401, { message: 'Authentication required' }),
  );
  await page.route('**/api/refresh-token', (route) =>
    fulfillCorsJson(route, 401, { message: 'Unauthorized' }),
  );
}

test.describe('Frontend Auth Flows E2E', () => {
  test.beforeEach(async ({ page }) => {
    await mockUnauthenticatedSession(page);
  });

  test('renders login page with validation and navigation links', async ({
    page,
  }) => {
    await page.goto('/login');

    await expect(page.getByText('Welcome back')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign up' })).toHaveAttribute(
      'href',
      '/signup',
    );
    await expect(
      page.getByRole('link', { name: 'Forgot password?' }),
    ).toHaveAttribute('href', '/forgotPassword');

    await page.getByLabel('Email').fill('invalid-email');
    await page.getByLabel('Email').blur();
    await expect(
      page.getByText('Please enter a valid email address'),
    ).toBeVisible();
  });

  test('transitions from login form to OTP verification step on valid submission', async ({
    page,
  }) => {
    await page.route('**/api/login', (route) =>
      fulfillCorsJson(route, 200, {
        message: 'OTP sent to your email. Please verify your login.',
        requiresOtp: true,
        email: 'customer@example.com',
      }),
    );

    await page.goto('/login');

    await page.getByLabel('Email').fill('customer@example.com');
    await page.getByLabel('Password', { exact: true }).fill('password123');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Two-Step Verification')).toBeVisible();
    await expect(
      page.getByText('Enter the 6-digit code sent to your email to continue'),
    ).toBeVisible();
  });

  test('renders signup page and advances to OTP verification on submission', async ({
    page,
  }) => {
    await page.route('**/api/register', (route) =>
      fulfillCorsJson(route, 201, {
        message: 'OTP sent to email. Please verify your account.',
      }),
    );

    await page.goto('/signup');

    await expect(
      page.getByText('Create an account', { exact: true }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/login',
    );

    await page.getByLabel('Name').fill('Jane Customer');
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password', { exact: true }).fill('password123');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.getByText('Two-Step Verification')).toBeVisible();
  });

  test('renders forgot password flow and advances to OTP step', async ({
    page,
  }) => {
    await page.route('**/api/forgot-password', (route) =>
      fulfillCorsJson(route, 200, {
        message: 'OTP sent to your email. Please verify your account.',
      }),
    );

    await page.goto('/forgotPassword');

    await expect(
      page.getByText('Forgot Password', { exact: true }).first(),
    ).toBeVisible();
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByRole('button', { name: 'Submit' }).click();

    await expect(page.getByText('Two-Step Verification')).toBeVisible();
    await expect(
      page.getByText(
        'Enter the 6-digit verification code sent to jane@example.com',
      ),
    ).toBeVisible();
  });
});
