import { cn } from './utils';

describe('cn utility', () => {
  it('should merge class names correctly', () => {
    expect(cn('px-2 py-1', 'bg-blue-500')).toBe('px-2 py-1 bg-blue-500');
  });

  it('should handle conditional and conflicting Tailwind classes', () => {
    const isActive = false as boolean;
    expect(cn('p-4', isActive && 'text-red-500', 'p-2')).toBe('p-2');
  });
});
