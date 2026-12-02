import * as React from 'react';
import { Input as BaseInput } from '@aries/ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';

const customInputVariants = cva(
  'h-10 w-full min-w-0 rounded-xl border px-3.5 py-2 text-sm shadow-2xs transition-all outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'border-input bg-background/80 text-foreground file:text-foreground placeholder:text-muted-foreground/70 hover:border-muted-foreground/30 focus-visible:border-primary focus-visible:bg-background focus-visible:ring-3 focus-visible:ring-primary/20 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
        dashboard:
          'border-indigo-500/25 bg-slate-950/80 text-white placeholder:text-slate-500 hover:border-indigo-400/40 focus-visible:border-cyan-400 focus-visible:ring-2 focus-visible:ring-cyan-500/20 aria-invalid:border-rose-500/70 aria-invalid:ring-2 aria-invalid:ring-rose-500/20',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type CustomInputProps = React.ComponentProps<typeof BaseInput> &
  VariantProps<typeof customInputVariants>;

const CustomInput = React.forwardRef<HTMLInputElement, CustomInputProps>(
  ({ className, type, variant, ...props }, ref) => {
    return (
      <BaseInput
        ref={ref}
        type={type}
        className={cn(customInputVariants({ variant }), className)}
        {...props}
      />
    );
  },
);
CustomInput.displayName = 'CustomInput';

export {
  CustomInput,
  customInputVariants,
  CustomInput as Input,
  customInputVariants as inputVariants,
};
