import React from 'react';
import { render } from '@testing-library/react';
import Page from '../src/app/(auth)/dashboard/page';
import Providers from '../src/services/providers';

jest.mock('../src/services/apiClient', () => ({
  apiClient: {
    post: jest.fn(),
    get: jest.fn().mockResolvedValue({ data: { user: null } }),
  },
}));

describe('Page', () => {
  it('should render successfully', () => {
    const { baseElement } = render(
      <Providers>
        <Page />
      </Providers>,
    );
    expect(baseElement).toBeTruthy();
  });
});
