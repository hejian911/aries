'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useForm } from '@tanstack/react-form';
import {
  Package,
  Sparkles,
  ImagePlus,
  Trash2,
  Plus,
  X,
  Tag,
  DollarSign,
  Layers,
  CheckCircle2,
  Eye,
  Save,
  Send,
  ArrowLeft,
  Percent,
  ShieldCheck,
  Palette,
  Ruler,
  SlidersHorizontal,
  Boxes,
  FileText,
  Maximize2,
  Star,
} from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/customUI/customBreadcrumb';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/customUI/customField';
import {
  PRESET_COLORS,
  PRESET_SIZES,
  PRODUCT_CATEGORIES,
} from '@/shared/utils/products_props';

export interface ProductImage {
  id: string;
  url: string;
  name: string;
}

export interface ProductSpec {
  id: string;
  key: string;
  value: string;
}

export interface CreateProductFormValues {
  title: string;
  shortDescription: string;
  detailedDescription: string;
  brand: string;
  warranty: string;
  category: string;
  subCategory: string;
  tags: string[];
  regularPrice: string;
  salePrice: string;
  stock: string;
  sku: string;
  cashOnDelivery: boolean;
  status: 'ACTIVE' | 'DRAFT';
  selectedColors: string[];
  selectedSizes: string[];
  specs: ProductSpec[];
  images: ProductImage[];
}

const DARK_INPUT_BASE =
  'w-full px-4 py-2.5 text-sm bg-slate-950/80 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition-all';
const DARK_INPUT_VALID =
  'border-indigo-500/25 focus:border-cyan-400 focus:ring-cyan-500/20';
const DARK_INPUT_INVALID = 'border-rose-500/70 focus:ring-rose-500/20';

export const CreateProductForm: React.FC = () => {
  const [tagInput, setTagInput] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#6366F1');
  const [submitMode, setSubmitMode] = useState<'publish' | 'draft'>('publish');
  const [submitBanner, setSubmitBanner] = useState<{
    type: 'success' | 'draft';
    message: string;
  } | null>(null);
  const [previewLightboxImage, setPreviewLightboxImage] =
    useState<ProductImage | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nextIdCounterRef = useRef(3);

  const form = useForm({
    defaultValues: {
      title: '',
      shortDescription: '',
      detailedDescription: '',
      brand: '',
      warranty: '1 Year Official Warranty',
      category: 'Electronics & Tech',
      subCategory: 'Headphones & Audio',
      tags: ['Wireless', 'ProGrade', 'NewArrival'],
      regularPrice: '199.00',
      salePrice: '149.00',
      stock: '45',
      sku: 'ARS-PRO-9042',
      cashOnDelivery: true,
      status: 'ACTIVE',
      selectedColors: ['#090D16', '#7C3AED', '#06B6D4'],
      selectedSizes: ['Standard', 'Pro'],
      specs: [
        {
          id: 'spec-1',
          key: 'Connectivity',
          value: 'Bluetooth 5.4 + USB-C Lossless',
        },
        { id: 'spec-2', key: 'Battery Life', value: 'Up to 48 Hours ANC On' },
      ],
      images: [],
    } as CreateProductFormValues,
    onSubmit: async ({ value }) => {
      setSubmitBanner(null);
      await new Promise((resolve) => setTimeout(resolve, 650));

      setSubmitBanner({
        type: submitMode === 'publish' ? 'success' : 'draft',
        message:
          submitMode === 'publish'
            ? `Product "${value.title.trim() || 'Untitled Product'}" has been published to your storefront!`
            : `Draft saved for "${value.title.trim() || 'Untitled Product'}". You can resume editing anytime.`,
      });
    },
  });

  const handleSaveDraft = async () => {
    setSubmitMode('draft');
    const titleVal = form.getFieldValue('title');
    setSubmitBanner({
      type: 'draft',
      message: `Draft saved for "${titleVal?.trim() || 'Untitled Product'}". You can resume editing anytime.`,
    });
  };

  return (
    <form
      suppressHydrationWarning
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setSubmitMode('publish');
        form.handleSubmit();
      }}
      noValidate
      className="max-w-7xl mx-auto space-y-6 pb-14"
    >
      {/* Top Breadcrumb & Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <Breadcrumb className="border-indigo-500/20 bg-slate-900/70">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink
                  href="/dashboard"
                  className="text-indigo-200/70 hover:text-cyan-300"
                >
                  Dashboard
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="text-indigo-400/40" />
              <BreadcrumbItem>
                <BreadcrumbLink
                  href="/dashboard/products"
                  className="text-indigo-200/70 hover:text-cyan-300"
                >
                  Products
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="text-indigo-400/40" />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-cyan-300 font-bold">
                  Create Product
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="p-2 rounded-xl bg-slate-900/80 border border-indigo-500/20 text-slate-300 hover:text-cyan-300 hover:border-cyan-400/40 transition-all"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
                <span>Create New Product</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold rounded-full bg-linear-to-r from-violet-500/20 to-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  <Sparkles className="w-3 h-3" />
                  Studio
                </span>
              </h1>
              <p className="text-xs text-indigo-200/70 mt-0.5">
                Unified multi-section form powered by TanStack Form with
                real-time validation and storefront preview.
              </p>
            </div>
          </div>
        </div>

        {/* Submit & Draft Action Buttons */}
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                suppressHydrationWarning
                onClick={handleSaveDraft}
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-indigo-200 bg-slate-900/90 hover:bg-slate-800 border border-indigo-500/25 hover:border-indigo-400/50 rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4 text-violet-400" />
                <span>Save as Draft</span>
              </button>

              <button
                type="submit"
                suppressHydrationWarning
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-linear-to-r from-violet-600 via-indigo-500 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 rounded-xl shadow-lg shadow-violet-600/30 transition-all hover:scale-[1.02] cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isSubmitting ? 'Publishing...' : 'Publish Product'}
                </span>
              </button>
            </div>
          )}
        </form.Subscribe>
      </div>

      {/* Feedback Banner */}
      {submitBanner && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 p-4 rounded-2xl border backdrop-blur-md shadow-lg ${
            submitBanner.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
              : 'bg-violet-500/15 border-violet-400/40 text-violet-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
            <span className="text-sm font-semibold">
              {submitBanner.message}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSubmitBanner(null)}
            className="p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Two-Column Multi-Section Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Form Sections (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* SECTION 1: General Information */}
          <section className="p-6 rounded-2xl bg-slate-900/70 border border-indigo-500/20 backdrop-blur-md shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-indigo-500/15 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-linear-to-br from-violet-500 to-indigo-600 text-white shadow-md shadow-violet-500/25">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-white">
                    General Information
                  </h2>
                  <p className="text-xs text-indigo-200/60">
                    Core product title, summary, and detailed storytelling
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 border border-violet-400/25">
                Section 1
              </span>
            </div>

            <FieldGroup>
              {/* Product Title */}
              <form.Field
                name="title"
                validators={{
                  onChange: ({ value }) =>
                    !value?.trim()
                      ? 'Product title is required'
                      : value.trim().length < 3
                        ? 'Product title must be at least 3 characters'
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
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                      >
                        Product Title <span className="text-rose-400">*</span>
                      </FieldLabel>
                      <input
                        id={field.name}
                        name={field.name}
                        type="text"
                        suppressHydrationWarning
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="e.g. Wireless Noise-Cancelling Headphones Pro X"
                        className={`${DARK_INPUT_BASE} ${
                          isInvalid ? DARK_INPUT_INVALID : DARK_INPUT_VALID
                        }`}
                      />
                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                          className="text-xs font-semibold text-rose-400"
                        />
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              {/* Short Summary */}
              <form.Field
                name="shortDescription"
                validators={{
                  onChange: ({ value }) =>
                    !value?.trim()
                      ? 'Short summary is required'
                      : value.trim().length < 10
                        ? 'Short summary should be at least 10 characters'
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
                      <div className="flex items-center justify-between">
                        <FieldLabel
                          htmlFor={field.name}
                          className="text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                        >
                          Short Summary <span className="text-rose-400">*</span>
                        </FieldLabel>
                        <span className="text-[11px] text-indigo-300/60">
                          {field.state.value.length}/160 chars
                        </span>
                      </div>
                      <input
                        id={field.name}
                        name={field.name}
                        type="text"
                        suppressHydrationWarning
                        maxLength={160}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="One-line hook shown on product cards and search previews..."
                        className={`${DARK_INPUT_BASE} ${
                          isInvalid ? DARK_INPUT_INVALID : DARK_INPUT_VALID
                        }`}
                      />
                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                          className="text-xs font-semibold text-rose-400"
                        />
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              {/* Detailed Description */}
              <form.Field name="detailedDescription">
                {(field) => (
                  <Field>
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                    >
                      Detailed Description
                    </FieldLabel>
                    <textarea
                      id={field.name}
                      name={field.name}
                      suppressHydrationWarning
                      rows={4}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Write comprehensive product features, what's included in the box, materials, and performance highlights..."
                      className={`${DARK_INPUT_BASE} ${DARK_INPUT_VALID} resize-y`}
                    />
                  </Field>
                )}
              </form.Field>

              {/* Brand & Warranty Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <form.Field name="brand">
                  {(field) => (
                    <Field>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                      >
                        Brand / Manufacturer
                      </FieldLabel>
                      <input
                        id={field.name}
                        name={field.name}
                        type="text"
                        suppressHydrationWarning
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        placeholder="e.g. Aries Acoustics"
                        className={`${DARK_INPUT_BASE} ${DARK_INPUT_VALID}`}
                      />
                    </Field>
                  )}
                </form.Field>

                <form.Field name="warranty">
                  {(field) => (
                    <Field>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                      >
                        Warranty Coverage
                      </FieldLabel>
                      <input
                        id={field.name}
                        name={field.name}
                        type="text"
                        suppressHydrationWarning
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        placeholder="e.g. 2 Years International Warranty"
                        className={`${DARK_INPUT_BASE} ${DARK_INPUT_VALID}`}
                      />
                    </Field>
                  )}
                </form.Field>
              </div>
            </FieldGroup>
          </section>

          {/* SECTION 2: Product Media Gallery */}
          <form.Field name="images">
            {(field) => {
              const images = field.state.value;

              const handleImageUpload = (
                e: React.ChangeEvent<HTMLInputElement>,
              ) => {
                const files = e.target.files;
                if (!files) return;

                const remainingSlots = 6 - images.length;
                const selectedFiles = Array.from(files).slice(
                  0,
                  remainingSlots,
                );

                const newImages: ProductImage[] = selectedFiles.map((file) => {
                  const id = `img-${nextIdCounterRef.current++}`;
                  return {
                    id,
                    url: URL.createObjectURL(file),
                    name: file.name,
                  };
                });

                field.handleChange([...images, ...newImages]);
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              };

              const handleRemoveImage = (id: string) => {
                field.handleChange(images.filter((img) => img.id !== id));
                if (previewLightboxImage?.id === id) {
                  setPreviewLightboxImage(null);
                }
              };

              const handleSetPrimaryCover = (index: number) => {
                if (index <= 0 || index >= images.length) return;
                const reordered = [...images];
                const [chosen] = reordered.splice(index, 1);
                reordered.unshift(chosen);
                field.handleChange(reordered);
              };

              return (
                <section className="p-6 sm:p-7 rounded-2xl bg-slate-900/70 border border-indigo-500/20 backdrop-blur-md shadow-xl space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-500/15 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-linear-to-br from-cyan-400 to-blue-600 text-white shadow-md shadow-cyan-500/25">
                        <ImagePlus className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-base sm:text-lg font-extrabold text-white">
                          Product Media Gallery
                        </h2>
                        <p className="text-xs text-indigo-200/60">
                          Upload up to 6 high-resolution product photos • Click
                          any photo to inspect full size
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {images.length > 0 && images.length < 6 && (
                        <button
                          type="button"
                          suppressHydrationWarning
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 text-xs font-bold text-cyan-300 transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add Photos
                        </button>
                      )}
                      <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                        {images.length} / 6 Uploaded
                      </span>
                    </div>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />

                  {/* Empty State: Large Full-Width Upload Banner */}
                  {images.length === 0 ? (
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex flex-col items-center justify-center gap-4 min-h-72 sm:min-h-80 rounded-2xl border-2 border-dashed border-indigo-500/40 bg-slate-950/60 hover:bg-indigo-950/30 hover:border-cyan-400/80 transition-all group cursor-pointer p-8 text-center"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-linear-to-tr from-violet-600/30 to-cyan-500/30 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-lg shadow-cyan-500/10 group-hover:scale-110 transition-transform">
                        <ImagePlus className="w-8 h-8" />
                      </div>
                      <div className="space-y-1.5 max-w-md">
                        <p className="text-base font-extrabold text-white group-hover:text-cyan-300 transition-colors">
                          Click to Upload High-Resolution Product Photos
                        </p>
                        <p className="text-xs text-indigo-200/70">
                          Supports PNG, JPG, WEBP up to 10MB each. The first
                          uploaded image will be featured as your Primary Cover.
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-linear-to-r from-violet-600 to-cyan-500 text-xs font-bold text-white shadow-md shadow-violet-600/25">
                        <Plus className="w-4 h-4" />
                        Browse Files
                      </span>
                    </button>
                  ) : (
                    /* Populated State: Expanded 2-Column Showcase Grid */
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {images.map((img, index) => {
                        const isPrimary = index === 0;
                        return (
                          <div
                            key={img.id}
                            className={`relative group rounded-2xl overflow-hidden border bg-slate-950 shadow-xl transition-all ${
                              isPrimary
                                ? 'sm:col-span-2 h-80 sm:h-96 border-cyan-400/50 ring-1 ring-cyan-400/20'
                                : 'h-64 sm:h-72 border-indigo-500/30 hover:border-cyan-400/50'
                            }`}
                          >
                            <img
                              src={img.url}
                              alt={img.name}
                              onClick={() => setPreviewLightboxImage(img)}
                              className="w-full h-full object-contain bg-slate-950/90 p-2 cursor-zoom-in group-hover:scale-[1.02] transition-transform duration-300"
                            />

                            {/* Top Left Badges */}
                            <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                              {isPrimary ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-extrabold uppercase rounded-full bg-linear-to-r from-violet-600 to-cyan-500 text-white shadow-lg">
                                  <Star className="w-3.5 h-3.5 fill-white" />
                                  Primary Cover Photo
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleSetPrimaryCover(index)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-full bg-slate-900/90 hover:bg-cyan-500 text-slate-200 hover:text-slate-950 border border-indigo-400/30 transition-all cursor-pointer shadow-md"
                                >
                                  <Star className="w-3 h-3" />
                                  Set as Cover
                                </button>
                              )}
                            </div>

                            {/* Top Right Action Buttons (Zoom & Delete) */}
                            <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setPreviewLightboxImage(img)}
                                aria-label="View full size image"
                                title="View full size"
                                className="p-2 rounded-xl bg-slate-900/85 text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 border border-indigo-500/30 transition-all cursor-pointer shadow-md"
                              >
                                <Maximize2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveImage(img.id)}
                                aria-label="Remove image"
                                title="Remove photo"
                                className="p-2 rounded-xl bg-slate-900/85 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/30 transition-all cursor-pointer shadow-md"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Bottom Image Caption Bar */}
                            <div className="absolute inset-x-0 bottom-0 px-4 py-2.5 bg-linear-to-t from-slate-950 via-slate-950/80 to-transparent flex items-center justify-between">
                              <p className="text-xs font-medium text-slate-200 truncate">
                                {img.name}
                              </p>
                              <span className="text-[11px] font-semibold text-cyan-300/80 shrink-0 ml-2">
                                #{index + 1}
                              </span>
                            </div>
                          </div>
                        );
                      })}

                      {/* Upload More Slot Card */}
                      {images.length < 6 && (
                        <button
                          type="button"
                          suppressHydrationWarning
                          onClick={() => fileInputRef.current?.click()}
                          className="flex flex-col items-center justify-center gap-3 h-64 sm:h-72 rounded-2xl border-2 border-dashed border-indigo-500/35 bg-slate-950/50 hover:bg-indigo-950/30 hover:border-cyan-400/70 transition-all group cursor-pointer p-6 text-center"
                        >
                          <div className="w-14 h-14 rounded-2xl bg-linear-to-tr from-violet-600/30 to-cyan-500/30 border border-cyan-400/30 flex items-center justify-center text-cyan-300 group-hover:scale-110 transition-transform">
                            <ImagePlus className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                              Add Another Photo
                            </p>
                            <p className="text-xs text-indigo-300/60 mt-1">
                              {6 - images.length}{' '}
                              {6 - images.length === 1 ? 'slot' : 'slots'}{' '}
                              remaining
                            </p>
                          </div>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Full-Screen Lightbox Modal for Inspecting Image Details */}
                  {previewLightboxImage && (
                    <div
                      role="dialog"
                      aria-modal="true"
                      aria-label="Image full-size preview"
                      onClick={() => setPreviewLightboxImage(null)}
                      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-8"
                    >
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-w-4xl w-full max-h-[88vh] flex flex-col rounded-3xl bg-slate-950 border border-indigo-500/30 shadow-2xl overflow-hidden"
                      >
                        <div className="flex items-center justify-between px-5 py-3.5 border-b border-indigo-500/20 bg-slate-900/90">
                          <span className="text-sm font-bold text-white truncate">
                            {previewLightboxImage.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => setPreviewLightboxImage(null)}
                            aria-label="Close full-size preview"
                            className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-rose-500/20 transition-colors cursor-pointer"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="flex-1 flex items-center justify-center p-6 bg-slate-950 overflow-auto">
                          <img
                            src={previewLightboxImage.url}
                            alt={previewLightboxImage.name}
                            className="max-h-[74vh] w-auto max-w-full object-contain rounded-xl"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              );
            }}
          </form.Field>

          {/* SECTION 3: Pricing & Inventory */}
          <section className="p-6 rounded-2xl bg-slate-900/70 border border-indigo-500/20 backdrop-blur-md shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-indigo-500/15 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-linear-to-br from-emerald-400 to-teal-600 text-white shadow-md shadow-emerald-500/25">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-white">
                    Pricing & Inventory
                  </h2>
                  <p className="text-xs text-indigo-200/60">
                    Configure base price, promotional discount, and warehouse
                    stock
                  </p>
                </div>
              </div>

              <form.Subscribe
                selector={(state) => ({
                  reg: parseFloat(state.values.regularPrice) || 0,
                  sale: parseFloat(state.values.salePrice) || 0,
                })}
              >
                {({ reg, sale }) => {
                  const discount =
                    reg > 0 && sale > 0 && sale < reg
                      ? Math.round(((reg - sale) / reg) * 100)
                      : 0;
                  return discount > 0 ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-extrabold">
                      <Percent className="w-3.5 h-3.5" />
                      {discount}% OFF Deal Active
                    </span>
                  ) : null;
                }}
              </form.Subscribe>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Regular Price */}
              <form.Field
                name="regularPrice"
                validators={{
                  onChange: ({ value }) => {
                    const num = parseFloat(value);
                    return !value || isNaN(num) || num <= 0
                      ? 'Valid regular price required'
                      : undefined;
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
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                      >
                        Regular Price ($){' '}
                        <span className="text-rose-400">*</span>
                      </FieldLabel>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-indigo-300/70">
                          $
                        </span>
                        <input
                          id={field.name}
                          name={field.name}
                          type="number"
                          suppressHydrationWarning
                          step="0.01"
                          min="0"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          className={`w-full pl-8 pr-3 py-2.5 text-sm font-bold bg-slate-950/80 border rounded-xl text-white focus:outline-none ${
                            isInvalid
                              ? 'border-rose-500/70'
                              : 'border-indigo-500/25 focus:border-cyan-400'
                          }`}
                        />
                      </div>
                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                          className="text-xs text-rose-400"
                        />
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              {/* Sale Price */}
              <form.Field
                name="salePrice"
                validators={{
                  onChangeListenTo: ['regularPrice'],
                  onChange: ({ value, fieldApi }) => {
                    if (!value) return undefined;
                    const saleNum = parseFloat(value);
                    const regNum =
                      parseFloat(fieldApi.form.getFieldValue('regularPrice')) ||
                      0;
                    if (regNum > 0 && saleNum > regNum) {
                      return 'Sale price cannot exceed regular price';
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
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                      >
                        Sale Price ($)
                      </FieldLabel>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-cyan-400">
                          $
                        </span>
                        <input
                          id={field.name}
                          name={field.name}
                          type="number"
                          suppressHydrationWarning
                          step="0.01"
                          min="0"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          className={`w-full pl-8 pr-3 py-2.5 text-sm font-bold bg-slate-950/80 border rounded-xl text-cyan-300 focus:outline-none ${
                            isInvalid
                              ? 'border-rose-500/70'
                              : 'border-indigo-500/25 focus:border-cyan-400'
                          }`}
                        />
                      </div>
                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                          className="text-xs text-rose-400"
                        />
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              {/* Stock Quantity */}
              <form.Field
                name="stock"
                validators={{
                  onChange: ({ value }) => {
                    const qty = parseInt(value, 10);
                    return value === '' || isNaN(qty) || qty < 0
                      ? 'Valid stock required'
                      : undefined;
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
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                      >
                        Stock Units <span className="text-rose-400">*</span>
                      </FieldLabel>
                      <input
                        id={field.name}
                        name={field.name}
                        type="number"
                        suppressHydrationWarning
                        min="0"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        className={`w-full px-3.5 py-2.5 text-sm font-bold bg-slate-950/80 border rounded-xl text-white focus:outline-none ${
                          isInvalid
                            ? 'border-rose-500/70'
                            : 'border-indigo-500/25 focus:border-cyan-400'
                        }`}
                      />
                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                          className="text-xs text-rose-400"
                        />
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              {/* SKU Identifier */}
              <form.Field name="sku">
                {(field) => (
                  <Field>
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                    >
                      SKU Identifier
                    </FieldLabel>
                    <input
                      id={field.name}
                      name={field.name}
                      type="text"
                      suppressHydrationWarning
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="ARS-001"
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-950/80 border border-indigo-500/25 rounded-xl text-indigo-200 focus:outline-none focus:border-cyan-400"
                    />
                  </Field>
                )}
              </form.Field>
            </div>
          </section>

          {/* SECTION 4: Variants & Technical Specifications */}
          <section className="p-6 rounded-2xl bg-slate-900/70 border border-indigo-500/20 backdrop-blur-md shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-indigo-500/15 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-linear-to-br from-fuchsia-500 to-purple-600 text-white shadow-md shadow-fuchsia-500/25">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-white">
                    Variants & Specifications
                  </h2>
                  <p className="text-xs text-indigo-200/60">
                    Color swatches, size options, and custom technical
                    attributes
                  </p>
                </div>
              </div>
            </div>

            {/* Color Swatches Field */}
            <form.Field name="selectedColors">
              {(field) => {
                const selectedColors = field.state.value;
                const toggleColor = (hex: string) => {
                  if (selectedColors.includes(hex)) {
                    field.handleChange(selectedColors.filter((c) => c !== hex));
                  } else {
                    field.handleChange([...selectedColors, hex]);
                  }
                };
                const handleAddCustomColor = () => {
                  if (
                    customColorHex &&
                    !selectedColors.includes(customColorHex)
                  ) {
                    field.handleChange([...selectedColors, customColorHex]);
                  }
                };

                return (
                  <div className="space-y-2.5">
                    <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-200/90">
                      <Palette className="w-3.5 h-3.5 text-fuchsia-400" />
                      Available Colors ({selectedColors.length} selected)
                    </label>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {PRESET_COLORS.map((color) => {
                        const active = selectedColors.includes(color.hex);
                        return (
                          <button
                            key={color.hex}
                            type="button"
                            suppressHydrationWarning
                            onClick={() => toggleColor(color.hex)}
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                              active
                                ? 'bg-indigo-500/20 border-cyan-400 text-white shadow-sm shadow-cyan-500/20'
                                : 'bg-slate-950/70 border-indigo-500/20 text-slate-400 hover:text-white'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                              style={{ backgroundColor: color.hex }}
                            />
                            <span>{color.name}</span>
                          </button>
                        );
                      })}

                      <div className="inline-flex items-center gap-1.5 bg-slate-950/80 border border-indigo-500/25 rounded-xl px-2.5 py-1">
                        <input
                          type="color"
                          suppressHydrationWarning
                          value={customColorHex}
                          onChange={(e) => setCustomColorHex(e.target.value)}
                          aria-label="Pick custom color"
                          className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                        />
                        <button
                          type="button"
                          suppressHydrationWarning
                          onClick={handleAddCustomColor}
                          className="text-xs font-bold text-cyan-300 hover:text-cyan-200 px-1 cursor-pointer"
                        >
                          + Add Hex
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }}
            </form.Field>

            {/* Size Options Field */}
            <form.Field name="selectedSizes">
              {(field) => {
                const selectedSizes = field.state.value;
                const toggleSize = (size: string) => {
                  if (selectedSizes.includes(size)) {
                    field.handleChange(selectedSizes.filter((s) => s !== size));
                  } else {
                    field.handleChange([...selectedSizes, size]);
                  }
                };

                return (
                  <div className="space-y-2.5">
                    <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-200/90">
                      <Ruler className="w-3.5 h-3.5 text-cyan-400" />
                      Size / Edition Options
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {PRESET_SIZES.map((size) => {
                        const active = selectedSizes.includes(size);
                        return (
                          <button
                            key={size}
                            type="button"
                            suppressHydrationWarning
                            onClick={() => toggleSize(size)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                              active
                                ? 'bg-linear-to-r from-violet-600 to-cyan-500 text-white border-transparent shadow-md shadow-violet-600/25'
                                : 'bg-slate-950/70 border-indigo-500/20 text-slate-400 hover:text-white hover:border-indigo-400/40'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              }}
            </form.Field>

            {/* Dynamic Key-Value Specifications Field */}
            <form.Field name="specs">
              {(field) => {
                const specs = field.state.value;

                const handleAddSpec = () => {
                  const id = `spec-${nextIdCounterRef.current++}`;
                  field.handleChange([...specs, { id, key: '', value: '' }]);
                };

                const handleUpdateSpec = (
                  id: string,
                  prop: 'key' | 'value',
                  val: string,
                ) => {
                  field.handleChange(
                    specs.map((item) =>
                      item.id === id ? { ...item, [prop]: val } : item,
                    ),
                  );
                };

                const handleRemoveSpec = (id: string) => {
                  field.handleChange(specs.filter((item) => item.id !== id));
                };

                return (
                  <div className="space-y-3 pt-2 border-t border-indigo-500/15">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-200/90">
                        <Layers className="w-3.5 h-3.5 text-violet-400" />
                        Technical Specifications
                      </label>
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={handleAddSpec}
                        className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Specification Row
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {specs.map((spec) => (
                        <div
                          key={spec.id}
                          className="flex flex-col sm:flex-row items-center gap-2.5"
                        >
                          <input
                            type="text"
                            suppressHydrationWarning
                            value={spec.key}
                            onChange={(e) =>
                              handleUpdateSpec(spec.id, 'key', e.target.value)
                            }
                            placeholder="Attribute (e.g. Battery Life)"
                            className="w-full sm:w-5/12 px-3.5 py-2 text-xs bg-slate-950/80 border border-indigo-500/25 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                          />
                          <input
                            type="text"
                            suppressHydrationWarning
                            value={spec.value}
                            onChange={(e) =>
                              handleUpdateSpec(spec.id, 'value', e.target.value)
                            }
                            placeholder="Value (e.g. 48 Hours with ANC)"
                            className="w-full sm:flex-1 px-3.5 py-2 text-xs bg-slate-950/80 border border-indigo-500/25 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                          />
                          <button
                            type="button"
                            suppressHydrationWarning
                            onClick={() => handleRemoveSpec(spec.id)}
                            aria-label="Delete specification"
                            className="p-2 rounded-xl bg-slate-950/80 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }}
            </form.Field>
          </section>
        </div>

        {/* RIGHT COLUMN: Organization & Live Storefront Preview (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* SECTION 5: Organization & Categorization */}
          <section className="p-6 rounded-2xl bg-slate-900/70 border border-indigo-500/20 backdrop-blur-md shadow-xl space-y-5">
            <div className="flex items-center gap-2.5 border-b border-indigo-500/15 pb-4">
              <div className="p-2 rounded-xl bg-linear-to-br from-amber-400 to-orange-600 text-white shadow-md shadow-amber-500/25">
                <Boxes className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white">
                  Organization
                </h2>
                <p className="text-xs text-indigo-200/60">
                  Category placement and search tags
                </p>
              </div>
            </div>

            {/* Primary Category */}
            <form.Field name="category">
              {(field) => (
                <Field>
                  <FieldLabel
                    htmlFor={field.name}
                    className="text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                  >
                    Primary Category
                  </FieldLabel>
                  <select
                    id={field.name}
                    suppressHydrationWarning
                    value={field.state.value}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      field.handleChange(nextCat);
                      const subs = PRODUCT_CATEGORIES[nextCat] || [];
                      form.setFieldValue('subCategory', subs[0] || '');
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-950 border border-indigo-500/25 rounded-xl text-white focus:outline-none focus:border-cyan-400"
                  >
                    {Object.keys(PRODUCT_CATEGORIES).map((cat) => (
                      <option key={cat} value={cat} className="bg-slate-950">
                        {cat}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
            </form.Field>

            {/* Subcategory */}
            <form.Subscribe selector={(state) => state.values.category}>
              {(selectedCategory) => (
                <form.Field name="subCategory">
                  {(field) => (
                    <Field>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                      >
                        Sub-Category
                      </FieldLabel>
                      <select
                        id={field.name}
                        suppressHydrationWarning
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-950 border border-indigo-500/25 rounded-xl text-white focus:outline-none focus:border-cyan-400"
                      >
                        {(PRODUCT_CATEGORIES[selectedCategory] || []).map(
                          (sub) => (
                            <option
                              key={sub}
                              value={sub}
                              className="bg-slate-950"
                            >
                              {sub}
                            </option>
                          ),
                        )}
                      </select>
                    </Field>
                  )}
                </form.Field>
              )}
            </form.Subscribe>

            {/* Search Tags */}
            <form.Field name="tags">
              {(field) => {
                const tags = field.state.value;

                const handleAddTag = (
                  e: React.KeyboardEvent<HTMLInputElement>,
                ) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    const trimmed = tagInput.trim().replace(/^#/, '');
                    if (
                      trimmed &&
                      !tags.includes(trimmed) &&
                      tags.length < 10
                    ) {
                      field.handleChange([...tags, trimmed]);
                      setTagInput('');
                    }
                  }
                };

                const handleRemoveTag = (tagToRemove: string) => {
                  field.handleChange(tags.filter((t) => t !== tagToRemove));
                };

                return (
                  <div className="space-y-2">
                    <label
                      htmlFor="tag-input"
                      className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                    >
                      <Tag className="w-3.5 h-3.5 text-cyan-400" />
                      Search Tags (Press Enter)
                    </label>
                    <input
                      id="tag-input"
                      type="text"
                      suppressHydrationWarning
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleAddTag}
                      placeholder="Type tag & hit Enter..."
                      className="w-full px-3.5 py-2 text-xs bg-slate-950/80 border border-indigo-500/25 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-500/20 text-cyan-200 border border-indigo-400/30"
                        >
                          #{tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            aria-label={`Remove ${tag}`}
                            className="hover:text-rose-400 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              }}
            </form.Field>

            {/* Visibility & COD Toggles */}
            <div className="pt-3 border-t border-indigo-500/15 space-y-3">
              <form.Field name="cashOnDelivery">
                {(field) => (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white">
                        Cash on Delivery (COD)
                      </p>
                      <p className="text-[11px] text-indigo-300/60">
                        Allow buyers to pay upon delivery
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      suppressHydrationWarning
                      aria-checked={field.state.value}
                      onClick={() => field.handleChange(!field.state.value)}
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                        field.state.value
                          ? 'bg-linear-to-r from-violet-600 to-cyan-500'
                          : 'bg-slate-800'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow-md transition-transform ${
                          field.state.value ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                )}
              </form.Field>

              <form.Field name="status">
                {(field) => (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white">
                        Listing Status
                      </p>
                      <p className="text-[11px] text-indigo-300/60">
                        Immediate visibility in catalog
                      </p>
                    </div>
                    <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-indigo-500/25">
                      {(['ACTIVE', 'DRAFT'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          suppressHydrationWarning
                          onClick={() => field.handleChange(mode)}
                          className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                            field.state.value === mode
                              ? 'bg-linear-to-r from-violet-600 to-cyan-500 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </form.Field>
            </div>
          </section>

          {/* SECTION 6: Live Storefront Card Preview (Subscribed to Form State) */}
          <form.Subscribe selector={(state) => state.values}>
            {(values) => {
              const parsedRegular = parseFloat(values.regularPrice) || 0;
              const parsedSale = parseFloat(values.salePrice) || 0;
              const discountPercentage =
                parsedRegular > 0 &&
                parsedSale > 0 &&
                parsedSale < parsedRegular
                  ? Math.round(
                      ((parsedRegular - parsedSale) / parsedRegular) * 100,
                    )
                  : 0;

              return (
                <section className="p-6 rounded-2xl bg-linear-to-b from-violet-950/50 via-slate-900/80 to-slate-950/90 border border-violet-500/30 backdrop-blur-md shadow-2xl space-y-4 sticky top-24">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-cyan-400" />
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                        Live Storefront Card Preview
                      </h3>
                    </div>
                    <span className="text-[11px] font-semibold text-indigo-300/70">
                      Buyer View
                    </span>
                  </div>

                  <div className="rounded-2xl overflow-hidden bg-slate-950 border border-indigo-500/25 shadow-xl">
                    {/* Preview Image */}
                    <div className="relative h-64 bg-linear-to-br from-violet-900/40 via-indigo-950 to-cyan-900/30 flex items-center justify-center overflow-hidden">
                      {values.images.length > 0 ? (
                        <img
                          src={values.images[0].url}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-indigo-300/50">
                          <Package className="w-10 h-10 text-violet-400/60" />
                          <span className="text-xs font-medium">
                            Upload an image to preview
                          </span>
                        </div>
                      )}

                      {discountPercentage > 0 && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-linear-to-r from-fuchsia-600 to-violet-600 text-white text-[11px] font-extrabold shadow-md">
                          -{discountPercentage}%
                        </span>
                      )}

                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-indigo-400/30 text-indigo-200 text-[10px] font-bold">
                        {values.subCategory || values.category}
                      </span>
                    </div>

                    {/* Preview Body */}
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between text-[11px] text-indigo-300/70">
                        <span className="font-semibold uppercase tracking-wider text-cyan-400">
                          {values.brand || 'Aries Official'}
                        </span>
                        <span>{parseInt(values.stock, 10) || 0} in stock</span>
                      </div>

                      <h4 className="text-base font-extrabold text-white line-clamp-1">
                        {values.title || 'Untitled Product Name'}
                      </h4>

                      <p className="text-xs text-slate-400 line-clamp-2 min-h-8">
                        {values.shortDescription ||
                          'Your short product summary will appear here to attract shoppers.'}
                      </p>

                      {values.selectedColors.length > 0 && (
                        <div className="flex items-center gap-1.5 pt-1">
                          {values.selectedColors.map((hex) => (
                            <span
                              key={hex}
                              className="w-3.5 h-3.5 rounded-full border border-white/30"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      )}

                      <div className="pt-2 border-t border-indigo-500/15 flex items-baseline justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-extrabold text-white">
                            $
                            {(parsedSale > 0
                              ? parsedSale
                              : parsedRegular
                            ).toFixed(2)}
                          </span>
                          {parsedSale > 0 && parsedSale < parsedRegular && (
                            <span className="text-xs text-slate-500 line-through">
                              ${parsedRegular.toFixed(2)}
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {values.cashOnDelivery ? 'COD Ready' : 'Prepaid'}
                        </span>
                      </div>
                    </div>
                  </div>
                </section>
              );
            }}
          </form.Subscribe>
        </div>
      </div>
    </form>
  );
};

export default CreateProductForm;
