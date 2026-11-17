'use client';

import * as React from 'react';
import { cn } from 'cn';
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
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

/**
 * Enhanced FieldError that reliably supports:
 * - String errors from TanStack Form validators
 * - Error objects with `message` (e.g. Zod / Standard Schema)
 * - Fallback string conversion
 * - Automatic message deduplication and list formatting
 */
export function FieldError({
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

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
  BaseFieldError,
};
