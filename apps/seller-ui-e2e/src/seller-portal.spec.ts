import {
  test,
  expect,
  type Locator,
  type Page,
  type Route,
} from '@playwright/test';

async function fulfillCorsJson(route: Route, status: number, body: unknown) {
  const origin =
    route.request().headers()['origin'] || 'http://localhost:4200';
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

async function waitForFormHydrated(page: Page) {
  const form = page.locator('form').last();
  await expect(form).toBeVisible();
  await expect
    .poll(
      () =>
        form.evaluate((el) =>
          Object.keys(el).some((key) => key.startsWith('__reactProps$')),
        ),
      { timeout: 15_000 },
    )
    .toBe(true);
}

async function fillHydrated(locator: Locator, value: string) {
  await expect(async () => {
    await locator.fill(value);
    await expect(locator).toHaveValue(value);
  }).toPass();
}

async function mockAuthenticatedSeller(page: Page) {
  await page.route('**/api/current-seller', (route) =>
    fulfillCorsJson(route, 200, {
      seller: {
        id: 'seller-e2e-1',
        name: 'Jane Seller',
        email: 'seller@example.com',
        shop: [{ id: 'shop-e2e-1', name: 'Aries Studio' }],
      },
    }),
  );
  await page.route('**/api/current-user', (route) =>
    fulfillCorsJson(route, 200, {
      user: {
        id: 'user-e2e-1',
        name: 'Jane Seller',
        email: 'seller@example.com',
      },
    }),
  );
  await page.route('**/api/refresh-token', (route) =>
    fulfillCorsJson(route, 401, { message: 'Unauthorized' }),
  );
}

test.describe('Seller Portal E2E', () => {
  test('renders seller login page and transitions to OTP step on submit', async ({
    page,
  }) => {
    await page.route('**/api/current-seller', (route) =>
      fulfillCorsJson(route, 401, { message: 'Authentication required' }),
    );
    await page.route('**/api/login-seller', (route) =>
      fulfillCorsJson(route, 200, {
        message: 'OTP sent to your email. Please verify your login.',
        requiresOtp: true,
        email: 'seller@example.com',
      }),
    );

    await page.goto('/login');
    await waitForFormHydrated(page);

    await expect(
      page.getByText('Seller Login', { exact: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Sign up', exact: true }),
    ).toHaveAttribute('href', '/signup');
    await expect(
      page.getByRole('link', { name: 'Forgot password?' }),
    ).toHaveAttribute('href', '/forgotPassword');

    await fillHydrated(page.getByLabel('Email'), 'seller@example.com');
    await fillHydrated(
      page.getByLabel('Password', { exact: true }),
      'password123',
    );
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();

    await expect(page.getByText('Two-Step Verification')).toBeVisible();
  });

  test('renders seller onboarding stepper on signup page', async ({ page }) => {
    await page.goto('/signup');
    await waitForFormHydrated(page);

    await expect(page.getByText('Create Account')).toBeVisible();
    await expect(page.getByText('Setup Shop')).toBeVisible();
    await expect(page.getByText('Setup Payment')).toBeVisible();
    await expect(page.getByText('Setup Your Shop')).toBeVisible();
  });

  test('renders seller forgot password page and advances to OTP step', async ({
    page,
  }) => {
    await page.route('**/api/forgot-password', (route) =>
      fulfillCorsJson(route, 200, {
        message: 'OTP sent to your email. Please verify your account.',
      }),
    );

    await page.goto('/forgotPassword');
    await waitForFormHydrated(page);

    await expect(
      page.getByText('Forgot Password', { exact: true }).first(),
    ).toBeVisible();
    await fillHydrated(page.getByLabel('Email'), 'seller@example.com');
    await page.getByRole('button', { name: 'Send Verification Code' }).click();

    await expect(page.getByText('Two-Step Verification')).toBeVisible();
  });

  test('renders seller dashboard and navigates to create product page', async ({
    page,
  }) => {
    await mockAuthenticatedSeller(page);

    await page.goto('/dashboard');

    await expect(
      page.getByRole('heading', { level: 1, name: /Welcome back, Jane Seller!/i }),
    ).toBeVisible();

    const newProductLink = page.getByRole('link', { name: 'New Product' });
    await expect(newProductLink).toHaveAttribute(
      'href',
      '/dashboard/products/new',
    );

    await newProductLink.click();
    await expect(page).toHaveURL(/\/dashboard\/products\/new$/);
    await expect(
      page.getByRole('heading', { level: 1, name: /Create New Product/i }),
    ).toBeVisible();
  });
});
