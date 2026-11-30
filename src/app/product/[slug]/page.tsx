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
import {
  extractProductIngredients,
  IngredientCategory,
} from '@/lib/ingredients';
import {
  ArrowLeft,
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
} from 'lucide-react';

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const { addToCart, setIsCartOpen, setIsPincodeOpen, selectedZone } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [addons, setAddons] = useState<AddonItem[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeImg, setActiveImg] = useState<string>('');
  const [fullscreenImg, setFullscreenImg] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isCustomizing, setIsCustomizing] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [authorName, setAuthorName] = useState('');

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
          setActiveImg(found.imageUrl);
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

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !comment.trim()) return;
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: product.id, authorName, rating, comment }),
    });
    const data = await res.json();
    if (res.ok) {
      setReviews((prev) => [data.review, ...prev]);
      setComment('');
      showToast('Review submitted!', 'success');
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="max-w-6xl mx-auto p-12 text-center text-xs text-[#82756D]">Loading patisserie details...</div>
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
          {/* Left Side: Zoomable Product Image + Thumbnail Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-white border border-[#E8DFD5] shadow-sm group">
              <Image
                src={activeImg || product.imageUrl}
                alt={product.name}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500 cursor-zoom-in"
                onClick={() => setFullscreenImg(true)}
                unoptimized
              />
              <button
                onClick={() => setFullscreenImg(true)}
                className="absolute bottom-4 right-4 bg-white/90 hover:bg-white p-2.5 rounded-full border border-[#E8DFD5] text-[#30251F] shadow-sm"
                aria-label="Open full-screen image viewer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-3">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImg(imgUrl)}
                    className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all ${
                      activeImg === imgUrl ? 'border-[#493329]' : 'border-[#E8DFD5] opacity-70 hover:opacity-100'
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

            {/* Weight Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#30251F]">
                Select Weight
              </label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                      activeVariant?.id === v.id
                        ? 'bg-[#493329] text-[#FAF7F2] border-[#493329]'
                        : 'bg-white text-[#30251F] border-[#E8DFD5] hover:border-[#C5A477]'
                    }`}
                  >
                    {v.weightLabel} • {formatPrice(v.price)}
                  </button>
                ))}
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

            {/* Delivery Availability & Quantity */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="flex items-center border border-[#E8DFD5] rounded-xl bg-white overflow-hidden">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="p-2.5 hover:bg-[#F0E9DF]">
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 font-bold">{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => q + 1)} className="p-2.5 hover:bg-[#F0E9DF]">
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

              <a
                href={`https://wa.me/?text=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-4 rounded-2xl border border-[#E8DFD5] bg-white hover:bg-[#F0E9DF] text-[#30251F] flex items-center justify-center"
                title="Share on WhatsApp"
              >
                <Share2 className="w-4 h-4" />
              </a>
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-8 border-t border-[#E8DFD5]">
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
                  <p className="text-[11px] font-semibold text-[#82756D]">— {rev.authorName}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleReviewSubmit} className="bg-white p-6 rounded-2xl border border-[#E8DFD5] space-y-4 h-fit">
            <h3 className="text-base font-bold font-serif text-[#30251F]">Write a Review</h3>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your Name (e.g. Rohan, Gomti Nagar)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] text-xs"
            />
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] text-xs bg-white font-medium"
            >
              <option value={5}>5 Stars — Loved It</option>
              <option value={4}>4 Stars — Very Good</option>
              <option value={3}>3 Stars — Good</option>
              <option value={2}>2 Stars — Needs Improvement</option>
              <option value={1}>1 Star — Poor</option>
            </select>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with taste and delivery..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] text-xs"
            />
            <button type="submit" className="bg-[#493329] text-[#FAF7F2] px-5 py-2.5 rounded-xl text-xs font-semibold">
              Submit Review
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
          <button className="absolute top-6 right-6 text-white p-2 rounded-full bg-white/10 hover:bg-white/20">
            <X className="w-6 h-6" />
          </button>
          <div className="relative w-full max-w-3xl aspect-square">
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
