'use client';

import React, { useState } from 'react';
import {
  CreditCard,
  Building2,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/customUI/customButton';
import { Input } from '@/components/customUI/customInput';
import {
  Field,
  FieldGroup,
  FieldLabel,
} from '@/components/customUI/customField';
import {
  useCreateStripeConnectAccountLinkMutation,
  useCurrentUser,
} from '@/services/tanstackService';

export interface SetupPaymentFormProps {
  sellerData?: any;
  shopData?: any;
  onComplete?: () => void;
  onBack?: () => void;
}

const SetupPaymentForm = ({
  sellerData,
  shopData,
  onComplete,
  onBack,
}: SetupPaymentFormProps) => {
  const [selectedMethod, setSelectedMethod] = useState<'stripe' | 'bank'>(
    'stripe',
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stripeError, setStripeError] = useState<string | null>(null);
  const [bankDetails, setBankDetails] = useState({
    accountName: sellerData?.name || '',
    routingNumber: '',
    accountNumber: '',
  });

  const createStripeAccountLinkMutation =
    useCreateStripeConnectAccountLinkMutation();
  const { data: currentUser } = useCurrentUser();

  const handleConnectStripe = async () => {
    setStripeError(null);
    setIsSubmitting(true);
    try {
      const sellerId = sellerData?.id;
      const userId =
        sellerData?.userId || (currentUser?.id as string | undefined);
      const email = sellerData?.email || currentUser?.email;
      const country = sellerData?.country;

      const refreshUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/signup?step=3`
          : undefined;
      const returnUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/dashboard`
          : undefined;

      const response = await createStripeAccountLinkMutation.mutateAsync({
        sellerId,
        userId,
        email,
        country,
        refreshUrl,
        returnUrl,
      });

      if (response?.url) {
        if (typeof window !== 'undefined') {
          try {
            if (typeof window.location.assign === 'function') {
              window.location.assign(response.url);
            } else {
              window.location.href = response.url;
            }
          } catch {
            // Fallback or ignore in non-browser/jsdom environments
          }
        }
      } else {
        throw new Error('No redirect URL was returned by Stripe.');
      }
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to connect with Stripe. Please try again.';
      setStripeError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
      await onComplete?.();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Success Banner from previous steps */}
      {shopData && (
        <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/20 flex items-center gap-3">
          <div className="size-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
            <Sparkles className="size-4 text-primary" />
          </div>
          <div className="text-xs">
            <span className="font-semibold text-foreground">
              {shopData.name || 'Your shop'}
            </span>{' '}
            has been registered! Set up payouts to start receiving sales
            earnings.
          </div>
        </div>
      )}

      {/* Payout Method Selection Tabs */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          type="button"
          variant="ghost"
          size="auto"
          onClick={() => setSelectedMethod('stripe')}
          className={`p-3.5 rounded-xl border text-left transition-all flex flex-col items-stretch justify-start gap-2 whitespace-normal ${
            selectedMethod === 'stripe'
              ? 'border-primary bg-primary/5 hover:bg-primary/10 ring-2 ring-primary/20'
              : 'border-input bg-card/60 hover:bg-card/80 hover:border-muted-foreground/30'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <CreditCard className="size-5 text-primary" />
            {selectedMethod === 'stripe' && (
              <CheckCircle2 className="size-4 text-primary fill-primary/20" />
            )}
          </div>
          <div>
            <div className="text-xs font-semibold text-foreground">
              Stripe Connect
            </div>
            <div className="text-[11px] text-muted-foreground font-normal">
              Instant setup, global cards
            </div>
          </div>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="auto"
          onClick={() => setSelectedMethod('bank')}
          className={`p-3.5 rounded-xl border text-left transition-all flex flex-col items-stretch justify-start gap-2 whitespace-normal ${
            selectedMethod === 'bank'
              ? 'border-primary bg-primary/5 hover:bg-primary/10 ring-2 ring-primary/20'
              : 'border-input bg-card/60 hover:bg-card/80 hover:border-muted-foreground/30'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <Building2 className="size-5 text-primary" />
            {selectedMethod === 'bank' && (
              <CheckCircle2 className="size-4 text-primary fill-primary/20" />
            )}
          </div>
          <div>
            <div className="text-xs font-semibold text-foreground">
              Bank Transfer
            </div>
            <div className="text-[11px] text-muted-foreground font-normal">
              Direct deposit into account
            </div>
          </div>
        </Button>
      </div>

      {/* Method 1: Stripe Connect */}
      {selectedMethod === 'stripe' && (
        <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <ShieldCheck className="size-4 text-emerald-500" />
            Secured by Stripe
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Stripe will securely manage your buyer transactions, automated daily
            payouts, fraud protection, and tax receipts.
          </p>

          {stripeError && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              <span>{stripeError}</span>
            </div>
          )}

          <Button
            type="button"
            className="w-full cursor-pointer flex items-center justify-center gap-2"
            onClick={handleConnectStripe}
            disabled={isSubmitting || createStripeAccountLinkMutation.isPending}
          >
            {isSubmitting || createStripeAccountLinkMutation.isPending ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Connecting to Stripe...</span>
              </>
            ) : (
              <>
                <span>Connect with Stripe</span>
                <ExternalLink className="size-3.5" />
              </>
            )}
          </Button>
        </div>
      )}

      {/* Method 2: Direct Bank Details */}
      {selectedMethod === 'bank' && (
        <FieldGroup className="space-y-4">
          <Field>
            <FieldLabel htmlFor="accountName">Account Holder Name</FieldLabel>
            <Input
              id="accountName"
              placeholder="e.g. Jane Doe or Business Pty Ltd"
              value={bankDetails.accountName}
              onChange={(e) =>
                setBankDetails((prev) => ({
                  ...prev,
                  accountName: e.target.value,
                }))
              }
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="routingNumber">BSB / Routing Code</FieldLabel>
              <Input
                id="routingNumber"
                placeholder="e.g. 062-000"
                value={bankDetails.routingNumber}
                onChange={(e) =>
                  setBankDetails((prev) => ({
                    ...prev,
                    routingNumber: e.target.value,
                  }))
                }
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="accountNumber">Account Number</FieldLabel>
              <Input
                id="accountNumber"
                placeholder="e.g. 1234 5678"
                value={bankDetails.accountNumber}
                onChange={(e) =>
                  setBankDetails((prev) => ({
                    ...prev,
                    accountNumber: e.target.value,
                  }))
                }
              />
            </Field>
          </div>

          <Button
            type="button"
            className="w-full cursor-pointer"
            onClick={handleFinish}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving Payout Settings...' : 'Save Bank Details & Finish'}
          </Button>
        </FieldGroup>
      )}

      {/* Security note & Skip button */}
      <div className="flex flex-col items-center gap-3 pt-2">
        <Button
          type="button"
          variant="link"
          size="auto"
          onClick={handleFinish}
          className="text-xs text-muted-foreground hover:text-foreground font-medium underline underline-offset-4"
        >
          Skip for now
        </Button>

        {onBack && (
          <Button
            type="button"
            variant="link"
            size="auto"
            onClick={onBack}
            className="text-xs text-muted-foreground/70 hover:text-muted-foreground font-medium no-underline hover:no-underline"
          >
            ← Back to shop setup
          </Button>
        )}
      </div>
    </div>
  );
};

export default SetupPaymentForm;
