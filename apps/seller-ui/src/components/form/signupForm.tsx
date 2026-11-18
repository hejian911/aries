'use client';

import React, { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/customUI/customButton';
import { Input } from '@/components/customUI/customInput';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/customUI/customField';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectGroup,
} from '@/components/customUI/customSelect';
import { useSignupMutation } from '@/services/tanstackService';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { countries } from '@/shared/utils/countries';

export type SignupFormData = {
  name: string;
  email: string;
  country: string;
  country_code?: string;
  phone_number: string;
  password: string;
};

interface SignupFormProps {
  onSuccess?: (data: SignupFormData) => void;
}

const SignupForm = ({ onSuccess }: SignupFormProps) => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const signupMutation = useSignupMutation();

  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      country: 'Australia',
      country_code: 'AU',
      phone_number: '',
      password: '',
    } as SignupFormData,
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        const selectedCountry =
          countries.find((c) => c.code === value.country_code) ?? countries[0];
        const cleanPhone = value.phone_number.trim();
        const fullPhoneNumber = cleanPhone.startsWith('+')
          ? cleanPhone
          : `${selectedCountry.dialCode}${cleanPhone.replace(/^0+/, '').replace(/\s+/g, '')}`;

        const payload: SignupFormData = {
          ...value,
          phone_number: fullPhoneNumber,
          country: value.country || selectedCountry.name,
        };

        await signupMutation.mutateAsync(payload);
        onSuccess?.(payload);
      } catch (error) {
        setServerError(
          getApiErrorMessage(
            error,
            'Something went wrong during signup. Please try again.',
          ),
        );
      }
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-6"
      noValidate
    >
      <FieldGroup>
        {/* Name Field */}
        <form.Field
          name="name"
          validators={{
            onChange: ({ value }) =>
              !value?.trim() ? 'Name is required' : undefined,
          }}
        >
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched ||
                form.state.submissionAttempts > 0) &&
              field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="text"
                  placeholder="User Name"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  autoComplete="name"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
        {/* Email Field */}
        <form.Field
          name="email"
          validators={{
            onChange: ({ value }) => {
              if (!value?.trim()) return 'Email is required';
              if (
                !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)
              ) {
                return 'Please enter a valid email address';
              }
              return undefined;
            },
          }}
        >
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched ||
                form.state.submissionAttempts > 0) &&
              field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="email"
                  placeholder="name@company.com"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  autoComplete="email"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
        {/* Country Field */}
        <form.Field
          name="country"
          validators={{
            onChange: ({ value }) =>
              !value?.trim() ? 'Country is required' : undefined,
          }}
        >
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched ||
                form.state.submissionAttempts > 0) &&
              field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor="country">Country</FieldLabel>
                <Select
                  value={field.state.value ?? ''}
                  onValueChange={(val) => {
                    if (val) {
                      field.handleChange(val);
                      // Auto-sync country code prefix for phone number
                      const matched = countries.find((c) => c.name === val);
                      if (matched) {
                        form.setFieldValue('country_code', matched.code);
                      }
                    }
                  }}
                >
                  <SelectTrigger id="country" aria-label="Country">
                    <SelectValue placeholder="Select your country">
                      {(val) => {
                        const selected = countries.find((c) => c.name === val);
                        return selected ? (
                          <span className="flex items-center gap-2 truncate">
                            <span className="text-base">{selected.flag}</span>
                            <span className="truncate">{selected.name}</span>
                          </span>
                        ) : (
                          'Select your country'
                        );
                      }}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent
                    align="start"
                    alignItemWithTrigger={false}
                    className="w-(--anchor-width) min-w-72 max-h-64"
                  >
                    <SelectGroup>
                      {countries.map((c) => (
                        <SelectItem key={c.code} value={c.name}>
                          <span className="flex items-center gap-2 w-full">
                            <span className="text-base">{c.flag}</span>
                            <span className="truncate flex-1 text-left">
                              {c.name}
                            </span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
        {/* Country Code & Mobile Number Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3">
          {/* Country Code Field */}
          <form.Field name="country_code">
            {(field) => (
              <Field>
                <FieldLabel htmlFor="country_code">Country Code</FieldLabel>
                <Select
                  value={field.state.value ?? ''}
                  onValueChange={(val) => {
                    if (val) field.handleChange(val);
                  }}
                >
                  <SelectTrigger id="country_code" aria-label="Country Code">
                    <SelectValue placeholder="Country Code">
                      {(val) => {
                        const selected = countries.find((c) => c.code === val);
                        return selected ? (
                          <span className="flex items-center gap-1.5 truncate">
                            <span>{selected.flag}</span>
                            <span className="font-medium">
                              {selected.dialCode}
                            </span>
                          </span>
                        ) : (
                          'Country'
                        );
                      }}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent
                    align="start"
                    alignItemWithTrigger={false}
                    className="w-72 max-h-64"
                  >
                    <SelectGroup>
                      {countries.map((c) => (
                        <SelectItem key={c.code} value={c.code}>
                          <span className="flex items-center gap-2 w-full">
                            <span className="text-base">{c.flag}</span>
                            <span className="truncate flex-1 text-left">
                              {c.name}
                            </span>
                            <span className="text-muted-foreground text-xs font-mono">
                              {c.dialCode}
                            </span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            )}
          </form.Field>

          {/* Actual Phone Number Field */}
          <form.Field
            name="phone_number"
            validators={{
              onChange: ({ value }) => {
                if (!value?.trim()) return 'Mobile number is required';
                const cleanNumber = value.trim();
                if (!/^\+?[\d\s\-()]+$/.test(cleanNumber)) {
                  return 'Please enter a valid mobile number';
                }
                const digits = cleanNumber.replace(/\D/g, '');
                if (digits.length < 6 || digits.length > 15) {
                  return 'Please enter a valid mobile number';
                }
                return undefined;
              },
            }}
          >
            {(field) => {
              const isInvalid =
                (field.state.meta.isTouched ||
                  form.state.submissionAttempts > 0) &&
                field.state.meta.errors.length > 0;

              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Mobile Number</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="tel"
                    placeholder="412 345 678"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    autoComplete="tel-national"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        </div>
        {/* Password Field */}
        <form.Field
          name="password"
          validators={{
            onChange: ({ value }) => {
              if (!value) return 'Password is required';
              if (value.length < 8) {
                return 'Password must be at least 8 characters long';
              }
              return undefined;
            },
          }}
        >
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched ||
                form.state.submissionAttempts > 0) &&
              field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                <div className="relative">
                  <Input
                    id={field.name}
                    name={field.name}
                    type={passwordVisible ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    autoComplete="new-password"
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setPasswordVisible((prev) => !prev)}
                    className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label={
                      passwordVisible ? 'Hide password' : 'Show password'
                    }
                  >
                    {passwordVisible ? (
                      <Eye className="size-4" />
                    ) : (
                      <EyeOff className="size-4" />
                    )}
                  </Button>
                </div>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
      </FieldGroup>

      {/* Form Submit Subscription */}
      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isSubmitting] as const}
      >
        {([canSubmit, isSubmitting]) => {
          const isPending = signupMutation.isPending || isSubmitting;
          return (
            <Button
              type="submit"
              disabled={!canSubmit || isPending}
              className="w-full h-11 text-sm font-semibold rounded-xl bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:shadow transition-all cursor-pointer"
            >
              {isPending ? 'Signing up...' : 'Create account'}
            </Button>
          );
        }}
      </form.Subscribe>

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive text-center font-medium"
        >
          {serverError}
        </div>
      )}
    </form>
  );
};

export default SignupForm;
