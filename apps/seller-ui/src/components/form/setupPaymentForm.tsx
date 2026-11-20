'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CreditCard,
  Building2,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/customUI/customButton';
import { Input } from '@/components/customUI/customInput';
import {
  Field,
  FieldGroup,
  FieldLabel,
} from '@/components/customUI/customField';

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
  const router = useRouter();
  const [selectedMethod, setSelectedMethod] = useState<'stripe' | 'bank'>(
    'stripe',
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bankDetails, setBankDetails] = useState({
    accountName: sellerData?.name || '',
    routingNumber: '',
    accountNumber: '',
  });

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
      if (onComplete) {
        onComplete();
      } else {
        router.push('/login');
      }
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
        <button
          type="button"
          onClick={() => setSelectedMethod('stripe')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-2 ${
            selectedMethod === 'stripe'
              ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
              : 'border-input bg-card/60 hover:border-muted-foreground/30'
          }`}
        >
          <div className="flex items-center justify-between">
            <CreditCard className="size-5 text-primary" />
            {selectedMethod === 'stripe' && (
              <CheckCircle2 className="size-4 text-primary fill-primary/20" />
            )}
          </div>
          <div>
            <div className="text-xs font-semibold text-foreground">
              Stripe Connect
            </div>
            <div className="text-[11px] text-muted-foreground">
              Instant setup, global cards
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedMethod('bank')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-2 ${
            selectedMethod === 'bank'
              ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
              : 'border-input bg-card/60 hover:border-muted-foreground/30'
          }`}
        >
          <div className="flex items-center justify-between">
            <Building2 className="size-5 text-primary" />
            {selectedMethod === 'bank' && (
              <CheckCircle2 className="size-4 text-primary fill-primary/20" />
            )}
          </div>
          <div>
            <div className="text-xs font-semibold text-foreground">
              Bank Transfer
            </div>
            <div className="text-[11px] text-muted-foreground">
              Direct deposit into account
            </div>
          </div>
        </button>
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

          <Button
            type="button"
            className="w-full cursor-pointer flex items-center justify-center gap-2"
            onClick={handleFinish}
            disabled={isSubmitting}
          >
            <span>Connect with Stripe</span>
            <ExternalLink className="size-3.5" />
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
        <button
          type="button"
          onClick={handleFinish}
          className="text-xs text-muted-foreground hover:text-foreground font-medium underline underline-offset-4 cursor-pointer"
        >
          Skip for now & go to login
        </button>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="text-xs text-muted-foreground/70 hover:text-muted-foreground font-medium cursor-pointer"
          >
            ← Back to shop setup
          </button>
        )}
      </div>
    </div>
  );
};

export default SetupPaymentForm;
