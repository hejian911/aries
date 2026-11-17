'use client';

import * as React from 'react';
import { cn } from 'cn';
import {
  Field as BaseField,
  FieldLabel as BaseFieldLabel,
  FieldDescription as BaseFieldDescription,
  FieldGroup as BaseFieldGroup,
  FieldLegend as BaseFieldLegend,
  FieldSeparator as BaseFieldSeparator,
  FieldSet as BaseFieldSet,
  FieldContent as BaseFieldContent,
  FieldTitle as BaseFieldTitle,
  FieldError as BaseFieldError,
} from '@/components/ui/field';

export type FieldErrorItem =
  | string
  | { message?: string }
  | unknown
  | undefined
  | null;

export interface FieldErrorProps extends React.ComponentProps<'div'> {
  errors?: Array<FieldErrorItem>;
}

export function CustomFieldError({
  className,
  children,
  errors,
  ...props
}: FieldErrorProps) {
  const content = React.useMemo(() => {
    if (children) {
      return children;
    }

    if (!errors?.length) {
      return null;
    }

    const messages = errors
      .map((error) => {
        if (!error) return null;
        if (typeof error === 'string') return error;
        if (
          typeof error === 'object' &&
          'message' in error &&
          typeof error.message === 'string'
        ) {
          return error.message;
        }
        return null;
      })
      .filter((msg): msg is string => Boolean(msg && msg.trim()));

    const uniqueErrors = Array.from(new Set(messages));

    if (!uniqueErrors.length) {
      return null;
    }

    if (uniqueErrors.length === 1) {
      return uniqueErrors[0];
    }

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map((message, index) => (
          <li key={index}>{message}</li>
        ))}
      </ul>
    );
  }, [children, errors]);

  if (!content) {
    return null;
  }

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn('text-sm font-normal text-destructive', className)}
      {...props}
    >
      {content}
    </div>
  );
}

export function CustomFieldGroup({
  className,
  ...props
}: React.ComponentProps<typeof BaseFieldGroup>) {
  return (
    <BaseFieldGroup
      className={cn(
        "flex w-full flex-col gap-4 sm:gap-5 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-3",
        className
      )}
      {...props}
    />
  );
}

export function CustomFieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof BaseFieldLabel>) {
  return (
    <BaseFieldLabel
      className={cn(
        "flex w-fit items-center gap-1.5 text-sm font-medium text-foreground tracking-tight group-data-[disabled=true]/field:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function CustomField({
  className,
  ...props
}: React.ComponentProps<typeof BaseField>) {
  return (
    <BaseField
      className={cn("gap-2", className)}
      {...props}
    />
  );
}

export {
  CustomField as Field,
  CustomFieldLabel as FieldLabel,
  CustomFieldGroup as FieldGroup,
  CustomFieldError as FieldError,
  BaseFieldDescription as FieldDescription,
  BaseFieldLegend as FieldLegend,
  BaseFieldSeparator as FieldSeparator,
  BaseFieldSet as FieldSet,
  BaseFieldContent as FieldContent,
  BaseFieldTitle as FieldTitle,
  BaseFieldError,
};
