import React from 'react';
import { render, screen } from '@testing-library/react';
import Page from '../src/app/(auth)/dashboard/page';

jest.mock('../src/services/tanstackService', () => ({
  useCurrentUser: () => ({ data: { name: 'Jane' } }),
}));

describe('Dashboard page', () => {
  it('should render successfully', () => {
    render(<Page />);
    expect(screen.getByText('Jane')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'New Product' }).getAttribute('href'),
    ).toBe('/dashboard/products/new');
  });
});
