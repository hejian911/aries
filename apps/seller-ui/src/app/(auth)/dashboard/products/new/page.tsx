'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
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
  AlertCircle,
} from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/customUI/customBreadcrumb';

interface ProductImage {
  id: string;
  url: string;
  name: string;
}

interface ProductSpec {
  id: string;
  key: string;
  value: string;
}

const PRODUCT_CATEGORIES: Record<string, string[]> = {
  'Electronics & Tech': [
    'Headphones & Audio',
    'Laptops & Computers',
    'Smartphones & Accessories',
    'Monitors & Displays',
    'Gaming Peripherals',
    'Smart Home Devices',
  ],
  'Fashion & Apparel': [
    "Men's Clothing",
    "Women's Clothing",
    'Sneakers & Footwear',
    'Watches & Eyewear',
    'Bags & Backpacks',
  ],
  'Home & Workspace': [
    'Ergonomic Chairs & Desks',
    'Desk Organization',
    'Smart Lighting',
    'Kitchen & Appliances',
  ],
  'Health & Fitness': [
    'Fitness Trackers',
    'Recovery & Massage',
    'Gym Equipment',
    'Supplements & Nutrition',
  ],
  'Digital & Lifestyle': [
    'Software Licenses',
    'Design Templates',
    'Collectibles',
    'Other',
  ],
};

const PRESET_COLORS = [
  { name: 'Obsidian Black', hex: '#090D16' },
  { name: 'Arctic White', hex: '#F8FAFC' },
  { name: 'Electric Violet', hex: '#7C3AED' },
  { name: 'Cyber Cyan', hex: '#06B6D4' },
  { name: 'Neon Fuchsia', hex: '#D946EF' },
  { name: 'Emerald Mint', hex: '#10B981' },
  { name: 'Solar Amber', hex: '#F59E0B' },
  { name: 'Crimson Rose', hex: '#F43F5E' },
];

const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Standard', 'Pro'];

export const CreateNewProductPage = () => {
  // Core Product Info
  const [title, setTitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [detailedDescription, setDetailedDescription] = useState('');
  const [brand, setBrand] = useState('');
  const [warranty, setWarranty] = useState('1 Year Official Warranty');

  // Category & Tags
  const [category, setCategory] = useState('Electronics & Tech');
  const [subCategory, setSubCategory] = useState('Headphones & Audio');
  const [tags, setTags] = useState<string[]>([
    'Wireless',
    'ProGrade',
    'NewArrival',
  ]);
  const [tagInput, setTagInput] = useState('');

  // Pricing & Inventory
  const [regularPrice, setRegularPrice] = useState<string>('199.00');
  const [salePrice, setSalePrice] = useState<string>('149.00');
  const [stock, setStock] = useState<string>('45');
  const [sku, setSku] = useState<string>('ARS-PRO-9042');
  const [cashOnDelivery, setCashOnDelivery] = useState<boolean>(true);
  const [status, setStatus] = useState<'ACTIVE' | 'DRAFT'>('ACTIVE');

  // Variants: Colors & Sizes
  const [selectedColors, setSelectedColors] = useState<string[]>([
    '#090D16',
    '#7C3AED',
    '#06B6D4',
  ]);
  const [customColorHex, setCustomColorHex] = useState('#6366F1');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([
    'Standard',
    'Pro',
  ]);

  // Custom Specifications
  const [specs, setSpecs] = useState<ProductSpec[]>([
    { id: '1', key: 'Connectivity', value: 'Bluetooth 5.4 + USB-C Lossless' },
    { id: '2', key: 'Battery Life', value: 'Up to 48 Hours ANC On' },
  ]);

  // Product Images (Max 6)
  const [images, setImages] = useState<ProductImage[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Form Submission / Notification State
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitBanner, setSubmitBanner] = useState<{
    type: 'success' | 'draft';
    message: string;
  } | null>(null);

  // Derived Calculations
  const parsedRegular = parseFloat(regularPrice) || 0;
  const parsedSale = parseFloat(salePrice) || 0;
  const discountPercentage =
    parsedRegular > 0 && parsedSale > 0 && parsedSale < parsedRegular
      ? Math.round(((parsedRegular - parsedSale) / parsedRegular) * 100)
      : 0;

  // Handlers
  const handleCategoryChange = (newCat: string) => {
    setCategory(newCat);
    const subs = PRODUCT_CATEGORIES[newCat] || [];
    setSubCategory(subs[0] || '');
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const trimmed = tagInput.trim().replace(/^#/, '');
      if (trimmed && !tags.includes(trimmed) && tags.length < 10) {
        setTags([...tags, trimmed]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const toggleColor = (hex: string) => {
    if (selectedColors.includes(hex)) {
      setSelectedColors(selectedColors.filter((c) => c !== hex));
    } else {
      setSelectedColors([...selectedColors, hex]);
    }
  };

  const handleAddCustomColor = () => {
    if (customColorHex && !selectedColors.includes(customColorHex)) {
      setSelectedColors([...selectedColors, customColorHex]);
    }
  };

  const toggleSize = (size: string) => {
    if (selectedSizes.includes(size)) {
      setSelectedSizes(selectedSizes.filter((s) => s !== size));
    } else {
      setSelectedSizes([...selectedSizes, size]);
    }
  };

  const handleAddSpec = () => {
    setSpecs([...specs, { id: Date.now().toString(), key: '', value: '' }]);
  };

  const handleUpdateSpec = (
    id: string,
    field: 'key' | 'value',
    val: string,
  ) => {
    setSpecs(
      specs.map((item) => (item.id === id ? { ...item, [field]: val } : item)),
    );
  };

  const handleRemoveSpec = (id: string) => {
    setSpecs(specs.filter((item) => item.id !== id));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = 6 - images.length;
    const selectedFiles = Array.from(files).slice(0, remainingSlots);

    const newImages: ProductImage[] = selectedFiles.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      url: URL.createObjectURL(file),
      name: file.name,
    }));

    setImages((prev) => [...prev, ...newImages]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const validateForm = () => {
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) {
      nextErrors.title = 'Product title is required';
    } else if (title.trim().length < 3) {
      nextErrors.title = 'Product title must be at least 3 characters';
    }
    if (!shortDescription.trim()) {
      nextErrors.shortDescription = 'Short summary is required';
    }
    if (!regularPrice || parsedRegular <= 0) {
      nextErrors.regularPrice = 'Valid regular price is required';
    }
    if (parsedSale > parsedRegular) {
      nextErrors.salePrice = 'Sale price cannot exceed regular price';
    }
    if (!stock || parseInt(stock, 10) < 0) {
      nextErrors.stock = 'Valid stock quantity is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (mode: 'publish' | 'draft') => {
    setSubmitBanner(null);
    if (mode === 'publish' && !validateForm()) {
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 750));
    setIsSubmitting(false);

    setSubmitBanner({
      type: mode === 'publish' ? 'success' : 'draft',
      message:
        mode === 'publish'
          ? `Product "${title || 'Untitled Product'}" has been published to your storefront!`
          : `Draft saved for "${title || 'Untitled Product'}". You can resume editing anytime.`,
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-14">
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
                Configure product media, dynamic pricing, variants, and rich
                specifications.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleSubmit('draft')}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-indigo-200 bg-slate-900/90 hover:bg-slate-800 border border-indigo-500/25 hover:border-indigo-400/50 rounded-xl transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4 text-violet-400" />
            <span>Save as Draft</span>
          </button>

          <button
            type="button"
            onClick={() => handleSubmit('publish')}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-linear-to-r from-violet-600 via-indigo-500 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 rounded-xl shadow-lg shadow-violet-600/30 transition-all hover:scale-[1.02] cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? 'Publishing...' : 'Publish Product'}</span>
          </button>
        </div>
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
            <span className="text-sm font-semibold">{submitBanner.message}</span>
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

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Form Sections (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. General Information Card */}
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
                Step 1
              </span>
            </div>

            {/* Product Title */}
            <div className="space-y-1.5">
              <label
                htmlFor="product-title"
                className="block text-xs font-bold uppercase tracking-wider text-indigo-200/90"
              >
                Product Title <span className="text-rose-400">*</span>
              </label>
              <input
                id="product-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors({ ...errors, title: '' });
                }}
                placeholder="e.g. Wireless Noise-Cancelling Headphones Pro X"
                className={`w-full px-4 py-2.5 text-sm bg-slate-950/80 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
                  errors.title
                    ? 'border-rose-500/70 focus:ring-rose-500/20'
                    : 'border-indigo-500/25 focus:border-cyan-400 focus:ring-cyan-500/20'
                }`}
              />
              {errors.title && (
                <p className="text-xs font-semibold text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.title}
                </p>
              )}
            </div>

            {/* Short Highlight Description */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="short-description"
                  className="block text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                >
                  Short Summary <span className="text-rose-400">*</span>
                </label>
                <span className="text-[11px] text-indigo-300/60">
                  {shortDescription.length}/160 chars
                </span>
              </div>
              <input
                id="short-description"
                type="text"
                maxLength={160}
                value={shortDescription}
                onChange={(e) => {
                  setShortDescription(e.target.value);
                  if (errors.shortDescription)
                    setErrors({ ...errors, shortDescription: '' });
                }}
                placeholder="One-line hook shown on product cards and search previews..."
                className={`w-full px-4 py-2.5 text-sm bg-slate-950/80 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
                  errors.shortDescription
                    ? 'border-rose-500/70 focus:ring-rose-500/20'
                    : 'border-indigo-500/25 focus:border-cyan-400 focus:ring-cyan-500/20'
                }`}
              />
              {errors.shortDescription && (
                <p className="text-xs font-semibold text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.shortDescription}
                </p>
              )}
            </div>

            {/* Detailed Description */}
            <div className="space-y-1.5">
              <label
                htmlFor="detailed-description"
                className="block text-xs font-bold uppercase tracking-wider text-indigo-200/90"
              >
                Detailed Description
              </label>
              <textarea
                id="detailed-description"
                rows={4}
                value={detailedDescription}
                onChange={(e) => setDetailedDescription(e.target.value)}
                placeholder="Write comprehensive product features, what's included in the box, materials, and performance highlights..."
                className="w-full px-4 py-3 text-sm bg-slate-950/80 border border-indigo-500/25 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all resize-y"
              />
            </div>

            {/* Brand & Warranty Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="product-brand"
                  className="block text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                >
                  Brand / Manufacturer
                </label>
                <input
                  id="product-brand"
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. Aries Acoustics"
                  className="w-full px-4 py-2.5 text-sm bg-slate-950/80 border border-indigo-500/25 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="product-warranty"
                  className="block text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                >
                  Warranty Coverage
                </label>
                <input
                  id="product-warranty"
                  type="text"
                  value={warranty}
                  onChange={(e) => setWarranty(e.target.value)}
                  placeholder="e.g. 2 Years International Warranty"
                  className="w-full px-4 py-2.5 text-sm bg-slate-950/80 border border-indigo-500/25 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
            </div>
          </section>

          {/* 2. Product Media Gallery Card */}
          <section className="p-6 rounded-2xl bg-slate-900/70 border border-indigo-500/20 backdrop-blur-md shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-indigo-500/15 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-linear-to-br from-cyan-400 to-blue-600 text-white shadow-md shadow-cyan-500/25">
                  <ImagePlus className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-white">
                    Product Media Gallery
                  </h2>
                  <p className="text-xs text-indigo-200/60">
                    Upload up to 6 high-resolution product photos (First image is
                    the cover)
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                {images.length} / 6 Uploaded
              </span>
            </div>

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />

            {/* Upload Dropzone & Thumbnail Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {/* Upload Trigger Box */}
              {images.length < 6 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center gap-2.5 h-40 rounded-2xl border-2 border-dashed border-indigo-500/35 bg-slate-950/50 hover:bg-indigo-950/30 hover:border-cyan-400/70 transition-all group cursor-pointer p-4 text-center"
                >
                  <div className="w-11 h-11 rounded-xl bg-linear-to-tr from-violet-600/30 to-cyan-500/30 border border-cyan-400/30 flex items-center justify-center text-cyan-300 group-hover:scale-110 transition-transform">
                    <ImagePlus className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                      Click to Upload Photos
                    </p>
                    <p className="text-[11px] text-indigo-300/60 mt-0.5">
                      PNG, JPG, WEBP up to 10MB
                    </p>
                  </div>
                </button>
              )}

              {/* Uploaded Previews */}
              {images.map((img, index) => (
                <div
                  key={img.id}
                  className="relative group h-40 rounded-2xl overflow-hidden border border-indigo-500/30 bg-slate-950 shadow-md"
                >
                  <img
                    src={img.url}
                    alt={img.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {index === 0 && (
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[10px] font-extrabold uppercase rounded-full bg-linear-to-r from-violet-600 to-cyan-500 text-white shadow-md">
                      Primary Cover
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(img.id)}
                    aria-label="Remove image"
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-slate-950/80 text-rose-400 hover:bg-rose-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="absolute inset-x-0 bottom-0 px-3 py-1.5 bg-linear-to-t from-slate-950/90 via-slate-950/50 to-transparent">
                    <p className="text-[11px] text-slate-200 truncate">
                      {img.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Pricing & Inventory Card */}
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

              {discountPercentage > 0 && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-extrabold">
                  <Percent className="w-3.5 h-3.5" />
                  {discountPercentage}% OFF Deal Active
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Regular Price */}
              <div className="space-y-1.5">
                <label
                  htmlFor="regular-price"
                  className="block text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                >
                  Regular Price ($) <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-indigo-300/70">
                    $
                  </span>
                  <input
                    id="regular-price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={regularPrice}
                    onChange={(e) => setRegularPrice(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 text-sm font-bold bg-slate-950/80 border border-indigo-500/25 rounded-xl text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                {errors.regularPrice && (
                  <p className="text-xs text-rose-400">{errors.regularPrice}</p>
                )}
              </div>

              {/* Sale Price */}
              <div className="space-y-1.5">
                <label
                  htmlFor="sale-price"
                  className="block text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                >
                  Sale Price ($)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-cyan-400">
                    $
                  </span>
                  <input
                    id="sale-price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 text-sm font-bold bg-slate-950/80 border border-indigo-500/25 rounded-xl text-cyan-300 focus:outline-none focus:border-cyan-400"
                  />
                </div>
                {errors.salePrice && (
                  <p className="text-xs text-rose-400">{errors.salePrice}</p>
                )}
              </div>

              {/* Stock Quantity */}
              <div className="space-y-1.5">
                <label
                  htmlFor="stock-qty"
                  className="block text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                >
                  Stock Units <span className="text-rose-400">*</span>
                </label>
                <input
                  id="stock-qty"
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-bold bg-slate-950/80 border border-indigo-500/25 rounded-xl text-white focus:outline-none focus:border-cyan-400"
                />
                {errors.stock && (
                  <p className="text-xs text-rose-400">{errors.stock}</p>
                )}
              </div>

              {/* SKU Code */}
              <div className="space-y-1.5">
                <label
                  htmlFor="sku-code"
                  className="block text-xs font-bold uppercase tracking-wider text-indigo-200/90"
                >
                  SKU Identifier
                </label>
                <input
                  id="sku-code"
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="ARS-001"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-950/80 border border-indigo-500/25 rounded-xl text-indigo-200 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          </section>

          {/* 4. Variants & Technical Specifications Card */}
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
                    Color swatches, size options, and custom technical attributes
                  </p>
                </div>
              </div>
            </div>

            {/* Color Swatches */}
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

                {/* Custom Color Picker */}
                <div className="inline-flex items-center gap-1.5 bg-slate-950/80 border border-indigo-500/25 rounded-xl px-2.5 py-1">
                  <input
                    type="color"
                    value={customColorHex}
                    onChange={(e) => setCustomColorHex(e.target.value)}
                    aria-label="Pick custom color"
                    className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomColor}
                    className="text-xs font-bold text-cyan-300 hover:text-cyan-200 px-1 cursor-pointer"
                  >
                    + Add Hex
                  </button>
                </div>
              </div>
            </div>

            {/* Size Selector Pills */}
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

            {/* Dynamic Key-Value Specifications */}
            <div className="space-y-3 pt-2 border-t border-indigo-500/15">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-200/90">
                  <Layers className="w-3.5 h-3.5 text-violet-400" />
                  Technical Specifications
                </label>
                <button
                  type="button"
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
                      value={spec.key}
                      onChange={(e) =>
                        handleUpdateSpec(spec.id, 'key', e.target.value)
                      }
                      placeholder="Attribute (e.g. Battery Life)"
                      className="w-full sm:w-5/12 px-3.5 py-2 text-xs bg-slate-950/80 border border-indigo-500/25 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                    <input
                      type="text"
                      value={spec.value}
                      onChange={(e) =>
                        handleUpdateSpec(spec.id, 'value', e.target.value)
                      }
                      placeholder="Value (e.g. 48 Hours with ANC)"
                      className="w-full sm:flex-1 px-3.5 py-2 text-xs bg-slate-950/80 border border-indigo-500/25 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      type="button"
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
          </section>
        </div>

        {/* RIGHT COLUMN: Organization & Live Storefront Preview (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* 1. Organization & Categorization */}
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
            <div className="space-y-1.5">
              <label
                htmlFor="product-category"
                className="block text-xs font-bold uppercase tracking-wider text-indigo-200/90"
              >
                Primary Category
              </label>
              <select
                id="product-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-950 border border-indigo-500/25 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              >
                {Object.keys(PRODUCT_CATEGORIES).map((cat) => (
                  <option key={cat} value={cat} className="bg-slate-950">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Subcategory */}
            <div className="space-y-1.5">
              <label
                htmlFor="product-subcategory"
                className="block text-xs font-bold uppercase tracking-wider text-indigo-200/90"
              >
                Sub-Category
              </label>
              <select
                id="product-subcategory"
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-950 border border-indigo-500/25 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              >
                {(PRODUCT_CATEGORIES[category] || []).map((sub) => (
                  <option key={sub} value={sub} className="bg-slate-950">
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Tags */}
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

            {/* Visibility & COD toggles */}
            <div className="pt-3 border-t border-indigo-500/15 space-y-3">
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
                  aria-checked={cashOnDelivery}
                  onClick={() => setCashOnDelivery(!cashOnDelivery)}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                    cashOnDelivery
                      ? 'bg-linear-to-r from-violet-600 to-cyan-500'
                      : 'bg-slate-800'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-md transition-transform ${
                      cashOnDelivery ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">Listing Status</p>
                  <p className="text-[11px] text-indigo-300/60">
                    Immediate visibility in catalog
                  </p>
                </div>
                <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-indigo-500/25">
                  {(['ACTIVE', 'DRAFT'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setStatus(mode)}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                        status === mode
                          ? 'bg-linear-to-r from-violet-600 to-cyan-500 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 2. Live Storefront Preview Card */}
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

            {/* Simulated Buyer Card */}
            <div className="rounded-2xl overflow-hidden bg-slate-950 border border-indigo-500/25 shadow-xl">
              {/* Preview Image */}
              <div className="relative h-48 bg-linear-to-br from-violet-900/40 via-indigo-950 to-cyan-900/30 flex items-center justify-center overflow-hidden">
                {images.length > 0 ? (
                  <img
                    src={images[0].url}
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
                  {subCategory || category}
                </span>
              </div>

              {/* Preview Body */}
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-indigo-300/70">
                  <span className="font-semibold uppercase tracking-wider text-cyan-400">
                    {brand || 'Aries Official'}
                  </span>
                  <span>{parseInt(stock, 10) || 0} in stock</span>
                </div>

                <h4 className="text-base font-extrabold text-white line-clamp-1">
                  {title || 'Untitled Product Name'}
                </h4>

                <p className="text-xs text-slate-400 line-clamp-2 min-h-8">
                  {shortDescription ||
                    'Your short product summary will appear here to attract shoppers.'}
                </p>

                {/* Color Dots Preview */}
                {selectedColors.length > 0 && (
                  <div className="flex items-center gap-1.5 pt-1">
                    {selectedColors.map((hex) => (
                      <span
                        key={hex}
                        className="w-3.5 h-3.5 rounded-full border border-white/30"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                )}

                {/* Price Footer */}
                <div className="pt-2 border-t border-indigo-500/15 flex items-baseline justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-white">
                      $
                      {(parsedSale > 0 ? parsedSale : parsedRegular).toFixed(2)}
                    </span>
                    {parsedSale > 0 && parsedSale < parsedRegular && (
                      <span className="text-xs text-slate-500 line-through">
                        ${parsedRegular.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {cashOnDelivery ? 'COD Ready' : 'Prepaid'}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default CreateNewProductPage;
