import Stripe from 'stripe';
import { ValidationError } from '@aries/error-handler';

let stripeClient: Stripe | null = null;

/**
 * Lazily retrieves or creates the Stripe client instance.
 * Ensures the microservice does not crash on startup if STRIPE_SECRET_KEY is not yet configured,
 * and provides clear guidance pointing to Stripe's development environment documentation.
 *
 * @see https://docs.stripe.com/get-started/development-environment
 */
export const getStripeClient = (): Stripe => {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new ValidationError(
      'STRIPE_SECRET_KEY is not configured in the environment. Please configure your Stripe Secret Key (refer to https://docs.stripe.com/get-started/development-environment).',
    );
  }

  if (!stripeClient) {
    stripeClient = new Stripe(secretKey, {
      typescript: true,
    });
  }
  return stripeClient;
};

/**
 * Exported stripe proxy to allow direct calls such as `stripe.accounts.create()`
 * and easy mocking in unit and integration test suites.
 */
export const stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    const client = getStripeClient();
    const value = (client as any)[prop];
    if (typeof value === 'function') {
      return value.bind(client);
    }
    return value;
  },
});
