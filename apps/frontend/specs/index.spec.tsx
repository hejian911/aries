import React from 'react';
import { render } from '@testing-library/react';
import Page from '../src/app/(pages)/(auth)/login/page';
import Providers from '../src/app/services/providers';

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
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
