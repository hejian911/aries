'use client';

import React, { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Store, Tag, FileText, MapPin, Clock, Globe, ArrowRight } from 'lucide-react';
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
import {
  useCreateShopMutation,
  type CreateShopFormData,
} from '@/services/tanstackService';
import { getApiErrorMessage } from '@/shared/utils/apiError';

export const SHOP_CATEGORIES = [
  'Electronics & Gadgets',
  'Fashion & Apparel',
  'Health & Beauty',
  'Home & Living',
  'Sports & Fitness',
  'Food & Groceries',
  'Books & Stationery',
  'Handmade & Crafts',
  'Jewelry & Accessories',
  'Services & Digital Goods',
  'Other',
];

export interface CreateShopFormProps {
  sellerId?: string;
  onSuccess?: (shop: any) => void;
  onSkip?: () => void;
  onBack?: () => void;
}

const CreateShopForm = ({
  sellerId,
  onSuccess,
  onSkip,
  onBack,
}: CreateShopFormProps) => {
  const [serverError, setServerError] = useState<string | null>(null);
  const createShopMutation = useCreateShopMutation();

  const form = useForm({
    defaultValues: {
      name: '',
      bio: '',
      category: 'Electronics & Gadgets',
      address: '',
      opening_hours: '',
      website: '',
    } as CreateShopFormData,
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        const payload: CreateShopFormData = {
          ...value,
          name: value.name.trim(),
          bio: value.bio?.trim() || undefined,
          category: value.category?.trim() || undefined,
          address: value.address?.trim() || undefined,
          opening_hours: value.opening_hours?.trim() || undefined,
          website: value.website?.trim() || undefined,
          sellerId,
        };

        const result = await createShopMutation.mutateAsync(payload);
        onSuccess?.(result?.shop ?? result);
      } catch (error) {
        setServerError(
          getApiErrorMessage(
            error,
            'Failed to create shop. Please check your inputs and try again.',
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
        {/* Shop Name */}
        <form.Field
          name="name"
          validators={{
            onChange: ({ value }) =>
              !value?.trim()
                ? 'Shop name is required'
                : value.trim().length < 2
                  ? 'Shop name must be at least 2 characters'
                  : undefined,
          }}
        >
          {(field) => {
            const isInvalid =
              (field.state.meta.isTouched ||
                form.state.submissionAttempts > 0) &&
              field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5">
                  <Store className="size-3.5 text-muted-foreground" />
                  Shop Name <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="text"
                  placeholder="e.g. Nexus Electronics Store"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  autoComplete="organization"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        {/* Category */}
        <form.Field name="category">
          {(field) => (
            <Field>
              <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5">
                <Tag className="size-3.5 text-muted-foreground" />
                Category
              </FieldLabel>
              <Select
                value={field.state.value}
                onValueChange={(val) => field.handleChange(val as string)}
              >
                <SelectTrigger id={field.name} className="w-full">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {SHOP_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          )}
        </form.Field>

        {/* Bio / Description */}
        <form.Field name="bio">
          {(field) => (
            <Field>
              <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5">
                <FileText className="size-3.5 text-muted-foreground" />
                Description / Bio
              </FieldLabel>
              <Input
                id={field.name}
                name={field.name}
                type="text"
                placeholder="Briefly describe what your shop sells..."
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            </Field>
          )}
        </form.Field>

        {/* Address */}
        <form.Field name="address">
          {(field) => (
            <Field>
              <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5">
                <MapPin className="size-3.5 text-muted-foreground" />
                Business Address (Optional)
              </FieldLabel>
              <Input
                id={field.name}
                name={field.name}
                type="text"
                placeholder="e.g. 120 Market St, Sydney NSW 2000"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                autoComplete="street-address"
              />
            </Field>
          )}
        </form.Field>

        {/* Opening Hours & Website grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <form.Field name="opening_hours">
            {(field) => (
              <Field>
                <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5">
                  <Clock className="size-3.5 text-muted-foreground" />
                  Opening Hours
                </FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="text"
                  placeholder="e.g. Mon-Fri 9AM - 5PM"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="website">
            {(field) => (
              <Field>
                <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5">
                  <Globe className="size-3.5 text-muted-foreground" />
                  Website
                </FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="url"
                  placeholder="https://example.com"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
              </Field>
            )}
          </form.Field>
        </div>

        {/* Server Error Alert */}
        {serverError && (
          <div
            role="alert"
            className="p-3 text-xs rounded-xl bg-destructive/10 text-destructive border border-destructive/20 font-medium"
          >
            {serverError}
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <Button
            type="submit"
            className="w-full sm:flex-1 cursor-pointer"
            disabled={createShopMutation.isPending}
          >
            {createShopMutation.isPending ? (
              'Creating Shop...'
            ) : (
              <span className="flex items-center justify-center gap-2">
                Continue to Payment
                <ArrowRight className="size-4" />
              </span>
            )}
          </Button>

          {onSkip && (
            <Button
              type="button"
              variant="outline"
              onClick={onSkip}
              className="w-full sm:w-auto cursor-pointer"
              disabled={createShopMutation.isPending}
            >
              Skip for now
            </Button>
          )}
        </div>

        {onBack && (
          <div className="text-center pt-2">
            <Button
              type="button"
              variant="link"
              size="auto"
              onClick={onBack}
              className="text-xs text-muted-foreground hover:text-foreground font-medium underline underline-offset-4"
            >
              ← Back to previous step
            </Button>
          </div>
        )}
      </FieldGroup>
    </form>
  );
};

export default CreateShopForm;
