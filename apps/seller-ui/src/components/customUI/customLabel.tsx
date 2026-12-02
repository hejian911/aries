'use client';

import * as React from 'react';
import { Label as BaseLabel } from '@aries/ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';

const customLabelVariants = cva(
  'flex w-fit items-center gap-2 leading-none select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'text-sm font-medium text-foreground tracking-tight',
        muted:
          'text-sm font-normal text-muted-foreground hover:text-foreground cursor-pointer transition-colors',
        dashboard:
          'gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-200/90',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type CustomLabelProps = React.ComponentProps<typeof BaseLabel> &
  VariantProps<typeof customLabelVariants>;

const CustomLabel = React.forwardRef<HTMLLabelElement, CustomLabelProps>(
  ({ className, variant, ...props }, ref) => {
    return (
      <BaseLabel
        ref={ref}
        className={cn(customLabelVariants({ variant }), className)}
        {...props}
      />
    );
  },
);
CustomLabel.displayName = 'CustomLabel';

export {
  CustomLabel,
  customLabelVariants,
  CustomLabel as Label,
  customLabelVariants as labelVariants,
};
