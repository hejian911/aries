import * as React from 'react';
import { Button as BaseButton } from '@aries/ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';

const customButtonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90 hover:shadow-sm',
        outline:
          'border-border bg-background hover:bg-muted/70 hover:text-foreground shadow-2xs active:bg-muted/90',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'bg-transparent hover:bg-muted hover:text-foreground',
        destructive:
          'bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20',
        link: 'bg-transparent text-primary underline-offset-4 hover:underline',
        aurora:
          'bg-linear-to-r from-violet-600 via-indigo-500 to-cyan-500 text-white font-bold shadow-lg shadow-violet-600/30 hover:from-violet-500 hover:to-cyan-400 hover:scale-[1.02]',
        surface:
          'border-indigo-500/25 bg-slate-900/90 text-indigo-200 hover:bg-slate-800 hover:border-indigo-400/50 hover:text-white',
        danger:
          'border-rose-500/20 bg-rose-500/5 text-rose-300 hover:bg-rose-500/15 hover:border-rose-400/40 hover:text-rose-200',
      },
      size: {
        default: 'h-10 gap-2 px-4 py-2',
        xs: "h-7 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: 'h-8 gap-1.5 px-3 text-xs',
        lg: 'h-11 gap-2 px-5 text-base',
        icon: 'size-10',
        'icon-xs': "size-7 [&_svg:not([class*='size-'])]:size-3",
        'icon-sm': 'size-8',
        'icon-lg': 'size-11',
        auto: 'h-auto p-0 gap-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

type BaseButtonProps = React.ComponentProps<typeof BaseButton>;
type BaseButtonVariant = NonNullable<BaseButtonProps['variant']>;
type BaseButtonSize = NonNullable<BaseButtonProps['size']>;

const BASE_VARIANTS = new Set<string>([
  'default',
  'outline',
  'secondary',
  'ghost',
  'destructive',
  'link',
]);

const BASE_SIZES = new Set<string>([
  'default',
  'xs',
  'sm',
  'lg',
  'icon',
  'icon-xs',
  'icon-sm',
  'icon-lg',
]);

export type CustomButtonProps = Omit<BaseButtonProps, 'variant' | 'size'> &
  VariantProps<typeof customButtonVariants>;

const CustomButton = React.forwardRef<HTMLButtonElement, CustomButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    const baseVariant: BaseButtonVariant =
      variant && BASE_VARIANTS.has(variant)
        ? (variant as BaseButtonVariant)
        : 'default';
    const baseSize: BaseButtonSize =
      size && BASE_SIZES.has(size) ? (size as BaseButtonSize) : 'default';

    return (
      <BaseButton
        ref={ref}
        variant={baseVariant}
        size={baseSize}
        className={cn(customButtonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
CustomButton.displayName = 'CustomButton';

export {
  CustomButton,
  customButtonVariants,
  CustomButton as Button,
  customButtonVariants as buttonVariants,
};
