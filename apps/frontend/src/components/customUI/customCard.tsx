import * as React from 'react';
import {
  Card as BaseCard,
  CardHeader as BaseCardHeader,
  CardTitle as BaseCardTitle,
  CardDescription as BaseCardDescription,
  CardContent as BaseCardContent,
  CardFooter as BaseCardFooter,
} from '@aries/ui';
import { cn } from 'cn';

function CustomCard({
  className,
  ...props
}: React.ComponentProps<typeof BaseCard>) {
  return (
    <BaseCard
      className={cn(
        'w-full max-w-md rounded-2xl border border-border/80 bg-card/95 shadow-xl shadow-slate-900/5 backdrop-blur-xs',
        className,
      )}
      {...props}
    />
  );
}

function CustomCardHeader({
  className,
  ...props
}: React.ComponentProps<typeof BaseCardHeader>) {
  return (
    <BaseCardHeader
      className={cn('text-center space-y-1.5 pb-2', className)}
      {...props}
    />
  );
}

function CustomCardTitle({
  className,
  ...props
}: React.ComponentProps<typeof BaseCardTitle>) {
  return (
    <BaseCardTitle
      role="heading"
      aria-level={3}
      className={cn(
        'text-2xl font-bold tracking-tight text-foreground font-poppins',
        className,
      )}
      {...props}
    />
  );
}

function CustomCardDescription({
  className,
  ...props
}: React.ComponentProps<typeof BaseCardDescription>) {
  return (
    <BaseCardDescription
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}

function CustomCardContent({
  className,
  ...props
}: React.ComponentProps<typeof BaseCardContent>) {
  return (
    <BaseCardContent className={cn('px-6 sm:px-8', className)} {...props} />
  );
}

function CustomCardFooter({
  className,
  ...props
}: React.ComponentProps<typeof BaseCardFooter>) {
  return (
    <BaseCardFooter
      className={cn('flex justify-center pt-2 px-6 sm:px-8', className)}
      {...props}
    />
  );
}

export {
  CustomCard,
  CustomCardHeader,
  CustomCardTitle,
  CustomCardDescription,
  CustomCardContent,
  CustomCardFooter,
  CustomCard as Card,
  CustomCardHeader as CardHeader,
  CustomCardTitle as CardTitle,
  CustomCardDescription as CardDescription,
  CustomCardContent as CardContent,
  CustomCardFooter as CardFooter,
};
