import { cn } from './utils.js';

describe('cn', () => {
  it('should merge class names', () => {
    expect(cn('a', 'b')).toEqual('a b');
  });
});
