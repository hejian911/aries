import * as React from 'react';
import {
  Breadcrumb as BaseBreadcrumb,
  BreadcrumbList as BaseBreadcrumbList,
  BreadcrumbItem as BaseBreadcrumbItem,
  BreadcrumbLink as BaseBreadcrumbLink,
  BreadcrumbPage as BaseBreadcrumbPage,
  BreadcrumbSeparator as BaseBreadcrumbSeparator,
  BreadcrumbEllipsis as BaseBreadcrumbEllipsis,
} from '@aries/ui';
import { cn } from 'cn';

function CustomBreadcrumb({
  className,
  ...props
}: React.ComponentProps<typeof BaseBreadcrumb>) {
  return (
    <BaseBreadcrumb
      className={cn(
        'inline-flex items-center rounded-full border border-border/60 bg-background/60 px-3.5 py-1.5 shadow-2xs backdrop-blur-xs',
        className,
      )}
      {...props}
    />
  );
}

function CustomBreadcrumbList({
  className,
  ...props
}: React.ComponentProps<typeof BaseBreadcrumbList>) {
  return (
    <BaseBreadcrumbList
      className={cn(
        'flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground sm:gap-2',
        className,
      )}
      {...props}
    />
  );
}

function CustomBreadcrumbItem({
  className,
  ...props
}: React.ComponentProps<typeof BaseBreadcrumbItem>) {
  return (
    <BaseBreadcrumbItem
      className={cn('inline-flex items-center gap-1.5', className)}
      {...props}
    />
  );
}

function CustomBreadcrumbLink({
  className,
  ...props
}: React.ComponentProps<typeof BaseBreadcrumbLink>) {
  return (
    <BaseBreadcrumbLink
      className={cn(
        'transition-colors duration-150 hover:text-primary cursor-pointer',
        className,
      )}
      {...props}
    />
  );
}

function CustomBreadcrumbPage({
  className,
  ...props
}: React.ComponentProps<typeof BaseBreadcrumbPage>) {
  return (
    <BaseBreadcrumbPage
      className={cn('font-semibold text-foreground', className)}
      {...props}
    />
  );
}

function CustomBreadcrumbSeparator({
  className,
  ...props
}: React.ComponentProps<typeof BaseBreadcrumbSeparator>) {
  return (
    <BaseBreadcrumbSeparator
      className={cn('text-muted-foreground/40 [&>svg]:size-3', className)}
      {...props}
    />
  );
}

function CustomBreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<typeof BaseBreadcrumbEllipsis>) {
  return (
    <BaseBreadcrumbEllipsis
      className={cn(className)}
      {...props}
    />
  );
}

export {
  CustomBreadcrumb,
  CustomBreadcrumbList,
  CustomBreadcrumbItem,
  CustomBreadcrumbLink,
  CustomBreadcrumbPage,
  CustomBreadcrumbSeparator,
  CustomBreadcrumbEllipsis,
  // Aliases for drop-in usage
  CustomBreadcrumb as Breadcrumb,
  CustomBreadcrumbList as BreadcrumbList,
  CustomBreadcrumbItem as BreadcrumbItem,
  CustomBreadcrumbLink as BreadcrumbLink,
  CustomBreadcrumbPage as BreadcrumbPage,
  CustomBreadcrumbSeparator as BreadcrumbSeparator,
  CustomBreadcrumbEllipsis as BreadcrumbEllipsis,
};
