'use client';

import * as React from 'react';
import {
  Select as BaseSelect,
  SelectContent as BaseSelectContent,
  SelectGroup as BaseSelectGroup,
  SelectItem as BaseSelectItem,
  SelectLabel as BaseSelectLabel,
  SelectScrollDownButton as BaseSelectScrollDownButton,
  SelectScrollUpButton as BaseSelectScrollUpButton,
  SelectSeparator as BaseSelectSeparator,
  SelectTrigger as BaseSelectTrigger,
  SelectValue as BaseSelectValue,
} from '@aries/ui';
import { cn } from 'cn';

function CustomSelect<Value, Multiple extends boolean | undefined = false>({
  value,
  ...props
}: React.ComponentProps<typeof BaseSelect<Value, Multiple>>) {
  return (
    <BaseSelect
      value={value ?? ('value' in props ? (null as any) : undefined)}
      {...props}
    />
  );
}

function CustomSelectTrigger({
  className,
  ...props
}: React.ComponentProps<typeof BaseSelectTrigger>) {
  return (
    <BaseSelectTrigger
      className={cn(
        'h-10 w-full min-w-0 rounded-xl border border-input bg-background/80 px-3 py-2 text-sm text-foreground shadow-2xs transition-all outline-none hover:border-muted-foreground/30 focus-visible:border-primary focus-visible:bg-background focus-visible:ring-3 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 cursor-pointer',
        className,
      )}
      {...props}
    />
  );
}

function CustomSelectContent({
  className,
  ...props
}: React.ComponentProps<typeof BaseSelectContent>) {
  return (
    <BaseSelectContent
      className={cn('rounded-xl border border-border/80 bg-popover shadow-lg', className)}
      {...props}
    />
  );
}

function CustomSelectItem({
  className,
  ...props
}: React.ComponentProps<typeof BaseSelectItem>) {
  return (
    <BaseSelectItem
      className={cn(
        'cursor-pointer rounded-lg px-2.5 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground',
        className,
      )}
      {...props}
    />
  );
}

function CustomSelectValue({
  className,
  ...props
}: React.ComponentProps<typeof BaseSelectValue>) {
  return <BaseSelectValue className={cn('text-sm truncate', className)} {...props} />;
}

export {
  CustomSelect,
  CustomSelectTrigger,
  CustomSelectContent,
  CustomSelectItem,
  CustomSelectValue,
  BaseSelectGroup as CustomSelectGroup,
  BaseSelectLabel as CustomSelectLabel,
  BaseSelectScrollDownButton as CustomSelectScrollDownButton,
  BaseSelectScrollUpButton as CustomSelectScrollUpButton,
  BaseSelectSeparator as CustomSelectSeparator,
  // Standard UI aliases
  CustomSelect as Select,
  CustomSelectTrigger as SelectTrigger,
  CustomSelectContent as SelectContent,
  CustomSelectItem as SelectItem,
  CustomSelectValue as SelectValue,
  BaseSelectGroup as SelectGroup,
  BaseSelectLabel as SelectLabel,
  BaseSelectScrollDownButton as SelectScrollDownButton,
  BaseSelectScrollUpButton as SelectScrollUpButton,
  BaseSelectSeparator as SelectSeparator,
};
