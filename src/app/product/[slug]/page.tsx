'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import CakeCustomizerModal, { Product, AddonItem } from '@/components/CakeCustomizerModal';
import SimilarProducts3DSection from '@/components/product/SimilarProducts3DSection';
import { useToast } from '@/components/ui/Toast';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import CakeLoader from '@/components/ui/CakeLoader';
import {
  extractProductIngredients,
  IngredientCategory,
} from '@/lib/ingredients';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Star,
  Share2,
  Clock,
  ShieldCheck,
  Sparkles,
  Maximize2,
  X,
  Plus,
  Minus,
  MapPin,
  ChefHat,
  Utensils,
  Info,
  CheckCircle2,
  MoreHorizontal,
  Bookmark,
  MessageSquare,
  Copy,
  Camera,
} from 'lucide-react';

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const { addToCart, setIsCartOpen, setIsPincodeOpen, selectedZone } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [addons, setAddons] = useState<AddonItem[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [fullscreenImg, setFullscreenImg] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Reasonable price', 'Quick delivery']);
  const [comment, setComment] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [reviewImageUrl, setReviewImageUrl] = useState('');
  const [uploadingReviewImg, setUploadingReviewImg] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/addons').then((r) => r.json()),
    ])
      .then(([pData, aData]) => {
        const list = pData.products || [];
        setAllProducts(list);
        const found = list.find((p: Product) => p.slug === params.slug);
        if (found) {
          setProduct(found);
          setActiveIndex(0);
          if (found.variants?.[0]) setSelectedVariantId(found.variants[0].id);
          fetch(`/api/reviews?productId=${found.id}`)
            .then((r) => r.json())
            .then((rd) => setReviews(rd.reviews || []));
        }
        if (aData.addons) setAddons(aData.addons);
      })
      .finally(() => setLoading(false));
  }, [params.slug]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list = [product.imageUrl];
    if (product.galleryJson) {
      try {
        const extra = JSON.parse(product.galleryJson);
        if (Array.isArray(extra)) {
          for (const url of extra) {
            if (!list.includes(url)) list.push(url);
          }
        }
      } catch {}
    }
    return list;
  }, [product]);

  const activeImg = gallery[activeIndex] || product?.imageUrl || '';

  const handlePrevSlide = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (gallery.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const handleNextSlide = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (gallery.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % gallery.length);
  };

  const flavors = useMemo(() => {
    if (product?.flavorsJson) {
      try {
        const parsed = JSON.parse(product.flavorsJson);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    return ['Signature Belgian Chocolate', 'Classic Vanilla'];
  }, [product]);

  useEffect(() => {
    if (flavors.length > 0 && !selectedFlavor) setSelectedFlavor(flavors[0]);
  }, [flavors, selectedFlavor]);

  const ingredientsByCategory = useMemo(() => {
    if (!product) return [];
    const list = extractProductIngredients(product);
    const order: IngredientCategory[] = [
      'Chocolate Cake Ingredients',
      'Cake Filling Ingredients',
      'Flavouring Ingredients',
      'Cream & Decoration Ingredients',
      'Basic Cake Ingredients',
    ];
    return order
      .map((category) => ({
        category,
        items: list.filter((item) => item.category === category),
      }))
      .filter((group) => group.items.length > 0);
  }, [product]);

  const handleDirectAdd = () => {
    if (!product) return;
    const variant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
    if (!variant) return;
    addToCart({
      id: `${product.id}-${variant.id}-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      imageUrl: product.imageUrl,
      variantId: variant.id,
      weightLabel: variant.weightLabel,
      selectedFlavor: selectedFlavor || flavors[0],
      basePrice: variant.price,
      cakeMessage: '',
      selectedAddons: [],
      totalPrice: variant.price * quantity,
      quantity,
    });
    showToast(`${product.name} (${variant.weightLabel}) added to bag`, 'success');
    setIsCartOpen(true);
  };

  const handleReviewPhotoUpload = async (file?: File | null) => {
    if (!file) return;
    setUploadingReviewImg(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to upload photo', 'error');
      } else if (data.url) {
        setReviewImageUrl(data.url);
        showToast('Photo attached to review!', 'success');
      }
    } catch {
      showToast('Upload failed', 'error');
    } finally {
      setUploadingReviewImg(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tagPrefix = selectedTags.length > 0 ? `[${selectedTags.join(' • ')}] ` : '';
    const finalComment = `${tagPrefix}${comment.trim()}`.trim();
    if (!product || !finalComment) return;
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: product.id,
        authorName,
        rating,
        comment: finalComment,
        imageUrl: reviewImageUrl || null,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setReviews((prev) => [data.review, ...prev]);
      setComment('');
      setSelectedTags([]);
      setReviewImageUrl('');
      showToast('Review submitted!', 'success');
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="max-w-6xl mx-auto p-12">
          <CakeLoader label="Loading cake details..." />
        </div>
      </AppShell>
    );
  }

  if (!product) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto p-12 text-center space-y-4">
          <h1 className="text-2xl font-bold font-serif text-[#30251F]">Cake Not Found</h1>
          <Link href="/shop" className="inline-block bg-[#493329] text-[#FAF7F2] px-6 py-2.5 rounded-full text-xs font-bold">
            Browse Collection
          </Link>
        </div>
      </AppShell>
    );
  }

  const activeVariant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const shareText = encodeURIComponent(
    `Check out this 100% Eggless ${product.name} from Anvika Bakers, Gomti Nagar! Starting ₹${activeVariant?.price}.`
  );

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <Link href="/shop" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#493329] hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Collection</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Side: Multi-Photo Slide Carousel + Thumbnail Strip */}
          <div className="lg:col-span-6 space-y-4">
            <div
              className="relative aspect-square rounded-3xl overflow-hidden bg-white border border-[#E8DFD5] shadow-sm group select-none"
              onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touchStartX === null || gallery.length <= 1) return;
                const diff = touchStartX - e.changedTouches[0].clientX;
                if (diff > 40) handleNextSlide();
                else if (diff < -40) handlePrevSlide();
                setTouchStartX(null);
              }}
            >
              <div
                className="flex h-full w-full transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${activeIndex * 100}%)` }}
              >
                {gallery.map((imgUrl, idx) => (
                  <div
                    key={idx}
                    className="relative h-full w-full shrink-0 cursor-zoom-in"
                    onClick={() => setFullscreenImg(true)}
                  >
                    <Image
                      src={imgUrl}
                      alt={`${product.name} photo ${idx + 1}`}
                      fill
                      className="object-cover"
                      priority={idx === 0}
                      unoptimized
                    />
                  </div>
                ))}
              </div>

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevSlide}
                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full border border-[#E8DFD5] text-[#30251F] shadow-md transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextSlide}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full border border-[#E8DFD5] text-[#30251F] shadow-md transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <span className="absolute top-4 right-4 bg-black/60 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm">
                    {activeIndex + 1} / {gallery.length}
                  </span>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/35 px-2.5 py-1.5 rounded-full backdrop-blur-sm">
                    {gallery.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveIndex(idx);
                        }}
                        className={`h-2 rounded-full transition-all ${
                          activeIndex === idx ? 'w-5 bg-white' : 'w-2 bg-white/60 hover:bg-white/90'
                        }`}
                        aria-label={`Go to photo ${idx + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFullscreenImg(true);
                }}
                className="absolute bottom-4 right-4 bg-white/90 hover:bg-white p-2.5 rounded-full border border-[#E8DFD5] text-[#30251F] shadow-sm"
                aria-label="Open full-screen image viewer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative w-20 h-20 shrink-0 rounded-2xl overflow-hidden border-2 transition-all ${
                      activeIndex === idx ? 'border-[#493329] ring-2 ring-[#C5A477]/40' : 'border-[#E8DFD5] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <Image src={imgUrl} alt={`${product.name} view ${idx + 1}`} fill className="object-cover" unoptimized />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Side: Selection & Purchase CTA */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-2">
              <span className="veg-indicator bg-white">
                <span className="veg-indicator-dot" />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#477A5B] bg-[#477A5B]/10 px-2.5 py-0.5 rounded-full">
                100% Pure Veg &amp; Eggless
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C58C42] ml-auto">
                <Star className="w-3.5 h-3.5 fill-[#C58C42]" /> 4.9 ({reviews.length || 1} reviews)
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#30251F]">
              {product.name}
            </h1>

            <p className="text-sm text-[#82756D] leading-relaxed">{product.description}</p>

            <div className="text-3xl font-bold text-[#493329]">
              {formatPrice((activeVariant?.price || 0) * quantity)}
              <span className="text-xs text-[#82756D] font-normal ml-2">({activeVariant?.weightLabel})</span>
            </div>

            {/* Klarna-style Weight Option Cards with Inset Divider */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#30251F]">
                Select Weight
              </label>
              <div className="space-y-2.5">
                {product.variants.map((v, idx) => {
                  const isSelected = activeVariant?.id === v.id;
                  const isBestValue = product.variants.length > 1 && idx === product.variants.length - 1;
                  const isPopular = idx === 0;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`w-full text-left bg-white rounded-2xl p-4 border transition-all shadow-sm ${
                        isSelected
                          ? 'border-[#111111] ring-1 ring-[#111111]'
                          : 'border-neutral-200/80 hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-[#111111]">{v.weightLabel}</p>
                          <p className="text-xs text-neutral-500 mt-0.5">
                            {v.price >= 499 ? 'Free Gomti Nagar delivery' : 'Same-day 3-hr delivery'}
                          </p>
                        </div>
                        <span className="text-base font-bold text-[#111111]">
                          {formatPrice(v.price)}
                        </span>
                      </div>

                      {/* Inset Hairline Divider */}
                      <div className="h-px bg-neutral-200/80 my-2.5" />

                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#15803D]">
                          100% Eggless • Earn 50 pts
                        </span>
                        {isBestValue ? (
                          <span className="px-2 py-0.5 rounded-md bg-[#D9F99D] text-[#111111] text-[11px] font-bold">
                            Best value
                          </span>
                        ) : isPopular ? (
                          <span className="text-[11px] font-semibold text-[#5B21B6]">
                            Popular
                          </span>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Flavor Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#30251F]">
                Select Flavor
              </label>
              <select
                value={selectedFlavor}
                onChange={(e) => setSelectedFlavor(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-white text-xs font-medium text-[#30251F]"
              >
                {flavors.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            {/* Delivery Availability & DoorDash-style Pill Quantity Stepper */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="inline-flex items-center gap-2 bg-[#F3F4F6] border border-neutral-200/80 rounded-full px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="w-7 h-7 rounded-full hover:bg-white disabled:opacity-40 flex items-center justify-center text-[#111111] transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="min-w-[20px] text-center text-sm font-bold text-[#111111]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-7 h-7 rounded-full hover:bg-white flex items-center justify-center text-[#111111] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsPincodeOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F0E9DF] text-[#30251F] font-medium"
              >
                <MapPin className="w-3.5 h-3.5 text-[#493329]" />
                <span>{selectedZone || 'Check Lucknow Delivery'}</span>
              </button>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleDirectAdd}
                className="flex-1 bg-[#493329] hover:bg-[#30251F] text-[#FAF7F2] py-4 px-6 rounded-2xl font-semibold text-sm shadow-sm"
              >
                Add to Bag • {formatPrice((activeVariant?.price || 0) * quantity)}
              </button>

              <button
                onClick={() => setIsCustomizing(true)}
                className="px-5 py-4 rounded-2xl border border-[#C5A477] bg-[#FAF7F2] hover:bg-[#F0E9DF] text-[#30251F] font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-[#C5A477]" />
                <span>Add Message / Photo</span>
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label="More cake options"
                  title="More options"
                  className="w-full sm:w-auto px-4 py-4 rounded-2xl border border-[#E8DFD5] bg-white hover:bg-[#F0E9DF] text-[#30251F] flex items-center justify-center"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div
                      role="menu"
                      className="absolute right-0 bottom-full mb-2 sm:bottom-auto sm:top-full sm:mt-2 z-40 w-60 bg-white rounded-2xl shadow-2xl border border-neutral-200/80 divide-y divide-neutral-100 overflow-hidden"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={async () => {
                          setMenuOpen(false);
                          const res = await fetch('/api/customer/wishlist', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ productId: product.id }),
                          });
                          const data = await res.json();
                          if (!res.ok) showToast(data.error || 'Sign in to save favorites', 'info');
                          else showToast(data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist', 'success');
                        }}
                        className="w-full px-4 py-3.5 flex items-center gap-3 text-sm font-medium text-[#111111] hover:bg-neutral-50 text-left"
                      >
                        <Bookmark className="w-4 h-4 text-neutral-700" />
                        <span>Save to wishlist</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          document.getElementById('reviews-section')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="w-full px-4 py-3.5 flex items-center gap-3 text-sm font-medium text-[#111111] hover:bg-neutral-50 text-left"
                      >
                        <MessageSquare className="w-4 h-4 text-neutral-700" />
                        <span>Share feedback</span>
                      </button>

                      <a
                        href={`https://wa.me/?text=${shareText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="w-full px-4 py-3.5 flex items-center gap-3 text-sm font-medium text-[#111111] hover:bg-neutral-50"
                      >
                        <Share2 className="w-4 h-4 text-neutral-700" />
                        <span>Share on WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          navigator.clipboard?.writeText(window.location.href);
                          setMenuOpen(false);
                          showToast('Cake link copied!', 'success');
                        }}
                        className="w-full px-4 py-3.5 flex items-center gap-3 text-sm font-medium text-[#111111] hover:bg-neutral-50 text-left"
                      >
                        <Copy className="w-4 h-4 text-neutral-700" />
                        <span>Copy cake link</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          setIsCustomizing(true);
                        }}
                        className="w-full px-4 py-3.5 flex items-center gap-3 text-sm font-medium text-[#111111] hover:bg-neutral-50 text-left"
                      >
                        <Sparkles className="w-4 h-4 text-neutral-700" />
                        <span>Customize message</span>
                      </button>

                      <Link
                        href="/track"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="w-full px-4 py-3.5 flex items-center gap-3 text-sm font-medium text-[#111111] hover:bg-neutral-50"
                      >
                        <Clock className="w-4 h-4 text-neutral-700" />
                        <span>Track an order</span>
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-[#82756D] pt-2 border-t border-[#E8DFD5]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#C5A477]" />
                <span>Prep time: {product.prepTimeHours || 3} hrs</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#477A5B]" />
                <span>Baked fresh in Gomti Nagar</span>
              </div>
            </div>
          </div>
        </div>

        {/* All Cake Details & Ingredients Section */}
        <section className="pt-8 border-t border-[#E8DFD5] space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#C5A477]">
              <Info className="w-3.5 h-3.5" /> Cake Specifications &amp; Recipe Profile
            </span>
            <h2 className="text-2xl font-bold font-serif text-[#30251F] mt-1">
              All Details for {product.name}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Key Cake Specifications */}
            <div className="bg-white rounded-2xl border border-[#E8DFD5] p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#30251F]">
                <Utensils className="w-4 h-4 text-[#C5A477]" />
                <h3>Cake Overview</h3>
              </div>

              <dl className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-3 py-1.5 border-b border-[#F3ECE2]">
                  <dt className="text-[#82756D]">Category</dt>
                  <dd className="font-semibold text-[#30251F] capitalize">{product.category}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-1.5 border-b border-[#F3ECE2]">
                  <dt className="text-[#82756D]">Occasion</dt>
                  <dd className="font-semibold text-[#30251F]">{product.occasion || 'All Celebrations'}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-1.5 border-b border-[#F3ECE2]">
                  <dt className="text-[#82756D]">Dietary</dt>
                  <dd className="font-semibold text-[#477A5B]">100% Pure Veg &amp; Eggless</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-1.5 border-b border-[#F3ECE2]">
                  <dt className="text-[#82756D]">Preparation Time</dt>
                  <dd className="font-semibold text-[#30251F]">{product.prepTimeHours || 3} Hours</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-1.5 border-b border-[#F3ECE2]">
                  <dt className="text-[#82756D]">Photo Cake Print</dt>
                  <dd className="font-semibold text-[#30251F]">
                    {product.isPhotoCake ? 'Available (Edible Sheet)' : 'Standard Design'}
                  </dd>
                </div>
                <div className="pt-1">
                  <dt className="text-[#82756D] mb-1.5">Available Weights</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {product.variants?.map((v) => (
                      <span
                        key={v.id}
                        className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E8DFD5] text-[11px] font-semibold text-[#30251F]"
                      >
                        {v.weightLabel} ({formatPrice(v.price)})
                      </span>
                    ))}
                  </dd>
                </div>
                <div className="pt-1">
                  <dt className="text-[#82756D] mb-1.5">Flavor Options</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {flavors.map((fl) => (
                      <span
                        key={fl}
                        className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E8DFD5] text-[11px] font-medium text-[#493329]"
                      >
                        {fl}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Ingredients & Items Used */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8DFD5] p-5 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#30251F]">
                    <ChefHat className="w-4 h-4 text-[#C5A477]" />
                    <h3>Ingredients &amp; Items Used</h3>
                  </div>
                  <span className="text-[11px] font-medium text-[#82756D]">
                    Freshly prepared in-house
                  </span>
                </div>

                {product.description && (
                  <p className="text-xs text-[#6B5E57] leading-relaxed bg-[#FAF7F2] rounded-xl p-3.5 border border-[#EFE6DA]">
                    {product.description}
                  </p>
                )}

                {ingredientsByCategory.length === 0 ? (
                  <p className="text-xs text-[#82756D]">
                    Prepared with our signature 100% eggless sponge, fresh whipped cream, and artisan toppings.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {ingredientsByCategory.map((group) => (
                      <div key={group.category} className="space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D3B]">
                          {group.category}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {group.items.map((ing) => (
                            <span
                              key={ing.name}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-[#E8DFD5] text-[11px] font-medium text-[#30251F]"
                            >
                              <CheckCircle2 className="w-3 h-3 text-[#477A5B]" />
                              {ing.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#F3ECE2] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#82756D]">
                <span>Storage: Keep refrigerated. Best served slightly chilled within 48 hours.</span>
                <span className="font-semibold text-[#477A5B]">100% Hygienic &amp; Eggless Kitchen</span>
              </div>
            </div>
          </div>
        </section>

        {/* Reviews Section */}
        <div id="reviews-section" className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-8 border-t border-[#E8DFD5]">
          <div className="space-y-4">
            <h2 className="text-xl font-bold font-serif text-[#30251F]">
              Customer Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-xs text-[#82756D]">No reviews yet. Be the first to review this cake!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="bg-white p-4 rounded-2xl border border-[#E8DFD5] space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-[#C58C42]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#C58C42]" />
                      ))}
                    </div>
                    {rev.isVerified && (
                      <span className="text-[10px] font-semibold bg-[#477A5B]/10 text-[#477A5B] px-2 py-0.5 rounded-full">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#30251F]">{rev.comment}</p>
                  {rev.imageUrl && (
                    <a
                      href={rev.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block relative w-24 h-24 rounded-xl overflow-hidden border border-neutral-200 hover:opacity-90 transition-opacity"
                    >
                      <Image
                        src={rev.imageUrl}
                        alt={`Review photo by ${rev.authorName}`}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </a>
                  )}
                  <p className="text-[11px] font-semibold text-[#82756D]">— {rev.authorName}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleReviewSubmit} className="bg-white p-5 sm:p-6 rounded-3xl border border-neutral-200/80 shadow-sm space-y-5 h-fit">
            {/* Top Product Summary + 3 Emoji Rating Pills */}
            <div className="bg-[#F8F9FA] rounded-2xl p-4 border border-neutral-200/60 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-white border border-neutral-200 shrink-0">
                    <Image src={product.imageUrl} alt={product.name} fill className="object-cover" unoptimized />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#161B26] truncate">{product.name}</p>
                    <p className="text-xs text-neutral-500">Rate your cake experience</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#161B26] shrink-0">
                  {formatPrice(activeVariant?.price || 0)}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Bad', emoji: '😡', value: 2, activeClass: 'border-red-500 bg-red-50 text-red-900' },
                  { label: 'OK', emoji: '😐', value: 3, activeClass: 'border-amber-500 bg-amber-50 text-amber-900' },
                  { label: 'Great', emoji: '😍', value: 5, activeClass: 'border-[#22C55E] bg-[#ECFDF3] text-[#161B26]' },
                ].map((opt) => {
                  const isActive = rating === opt.value;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setRating(opt.value)}
                      className={`py-2.5 px-3 rounded-full border text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        isActive
                          ? opt.activeClass
                          : 'border-transparent bg-[#EAECF0] text-[#161B26] hover:bg-neutral-200'
                      }`}
                    >
                      <span className="text-base leading-none">{opt.emoji}</span>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Heading + Highlight Pills */}
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-[#161B26]">
                {rating >= 4
                  ? 'What made it great?'
                  : rating === 3
                  ? 'What felt just OK?'
                  : 'What could be better?'}
              </h3>

              <div className="flex flex-wrap gap-2">
                {[
                  'Fresh & soft',
                  'Reasonable price',
                  'Quick delivery',
                  'Beautiful design',
                  'Rich taste',
                  '100% eggless quality',
                ].map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setSelectedTags((prev) =>
                          prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                        )
                      }
                      className={`px-3.5 py-2 rounded-full text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#161B26] text-white'
                          : 'bg-[#EEF0F4] text-[#161B26] hover:bg-neutral-200'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name (e.g. Rohan, Gomti Nagar)"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F3F4F6] border border-transparent focus:border-[#161B26] focus:bg-white text-xs text-[#161B26] placeholder:text-neutral-500 focus:outline-none"
              />
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your impressions with us"
                className="w-full px-4 py-3 rounded-2xl bg-[#F3F4F6] border border-transparent focus:border-[#161B26] focus:bg-white text-xs sm:text-sm text-[#161B26] placeholder:text-neutral-500 focus:outline-none"
              />

              {/* Optional Photo Feedback: Take Photo or Choose from File */}
              <div className="pt-1">
                {reviewImageUrl ? (
                  <div className="flex items-center gap-3">
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100 shrink-0">
                      <Image
                        src={reviewImageUrl}
                        alt="Uploaded feedback preview"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setReviewImageUrl('')}
                      className="text-xs font-semibold text-[#DC2626] hover:underline"
                    >
                      Remove photo
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#161B26] hover:bg-black text-xs font-semibold text-white cursor-pointer transition-colors">
                      <Camera className="w-3.5 h-3.5" />
                      <span>{uploadingReviewImg ? 'Uploading...' : 'Take photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        disabled={uploadingReviewImg}
                        className="hidden"
                        onChange={(e) => {
                          handleReviewPhotoUpload(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>

                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F3F4F6] hover:bg-neutral-200 text-xs font-semibold text-[#161B26] cursor-pointer transition-colors">
                      <Plus className="w-3.5 h-3.5" />
                      <span>Choose from file</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        disabled={uploadingReviewImg}
                        className="hidden"
                        onChange={(e) => {
                          handleReviewPhotoUpload(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>

            <p className="text-[11px] text-neutral-500 text-center">
              By submitting, your review will be visible to other customers.
            </p>

            <button
              type="submit"
              className="w-full bg-[#161B26] hover:bg-black text-white py-3.5 rounded-2xl text-sm font-semibold transition-colors"
            >
              Submit
            </button>
          </form>
        </div>

        {/* Explore More Similar Cakes (3D Dynamic Section) */}
        <SimilarProducts3DSection
          currentProduct={product}
          allProducts={allProducts}
          onQuickAdd={(item) => {
            const v = item.variants?.[0];
            if (!v) return;
            addToCart({
              id: `${item.id}-${v.id}-${Date.now()}`,
              productId: item.id,
              productName: item.name,
              imageUrl: item.imageUrl,
              variantId: v.id,
              weightLabel: v.weightLabel,
              selectedFlavor: 'Signature Eggless',
              basePrice: v.price,
              cakeMessage: '',
              selectedAddons: [],
              totalPrice: v.price,
              quantity: 1,
            });
            showToast(`${item.name} (${v.weightLabel}) added to bag`, 'success');
            setIsCartOpen(true);
          }}
        />
      </div>

      {/* Fullscreen Image Viewer */}
      {fullscreenImg && (
        <div className="fixed inset-0 z-[80] bg-black/90 flex items-center justify-center p-4" onClick={() => setFullscreenImg(false)}>
          <button
            type="button"
            className="absolute top-6 right-6 text-white p-2 rounded-full bg-white/10 hover:bg-white/20"
            aria-label="Close fullscreen viewer"
          >
            <X className="w-6 h-6" />
          </button>

          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrevSlide}
                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 text-white p-3 rounded-full bg-white/15 hover:bg-white/25"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 text-white p-3 rounded-full bg-white/15 hover:bg-white/25"
                aria-label="Next photo"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
              <span className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/90 text-xs font-semibold bg-white/10 px-3 py-1 rounded-full">
                {activeIndex + 1} / {gallery.length}
              </span>
            </>
          )}

          <div className="relative w-full max-w-3xl aspect-square" onClick={(e) => e.stopPropagation()}>
            <Image src={activeImg || product.imageUrl} alt={product.name} fill className="object-contain" unoptimized />
          </div>
        </div>
      )}

      <CakeCustomizerModal
        product={product}
        addonsList={addons}
        isOpen={isCustomizing}
        onClose={() => setIsCustomizing(false)}
        onAddToCart={(item) => {
          addToCart(item);
          showToast(`${item.productName} added to bag`, 'success');
          setIsCartOpen(true);
        }}
      />
    </AppShell>
  );
}
