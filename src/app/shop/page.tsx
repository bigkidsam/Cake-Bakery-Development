'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AppShell from '@/components/AppShell';
import CakeCustomizerModal, { Product, AddonItem } from '@/components/CakeCustomizerModal';
import { Skeleton, EmptyState, ShopFeedSkeleton } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/Toast';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { Search, Heart, SlidersHorizontal, Star, X, Plus, Cake, Check, ChevronDown, Truck, Store, Zap } from 'lucide-react';
import PriceRangeSlider from '@/components/ui/PriceRangeSlider';
import CakeLoader from '@/components/ui/CakeLoader';
import { CakeColorPicker } from '@/components/ui/CakeColorPicker';

const CAKE_COLORS = [
  { id: 'pink', label: 'Pink', hex: '#DF9FA8', keywords: ['pink', 'blush', 'rose', 'strawberry', 'unicorn', 'butterfly'] },
  { id: 'white', label: 'White', hex: '#ECEAE4', darkCheck: true, keywords: ['white', 'vanilla', 'pearl', 'cream'] },
  { id: 'blue', label: 'Sky Blue', hex: '#88B6DE', keywords: ['blue', 'sky', 'panda'] },
  { id: 'chocolate', label: 'Chocolate', hex: '#492D21', keywords: ['chocolate', 'truffle', 'fudge', 'mocha', 'biscoff'] },
  { id: 'gold', label: 'Buttercream', hex: '#E4CD92', darkCheck: true, keywords: ['butterscotch', 'pineapple', 'gold', 'mango', 'caramel'] },
  { id: 'black', label: 'Dark Cocoa', hex: '#232121', keywords: ['dark', 'oreo', 'black'] },
  { id: 'lavender', label: 'Lavender', hex: '#B7B1CC', keywords: ['lavender', 'purple', 'butterfly', 'lilac'] },
  { id: 'red', label: 'Red Velvet', hex: '#B63E29', keywords: ['red', 'velvet', 'cherry'] },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const { addToCart, setIsCartOpen } = useCart();
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [addons, setAddons] = useState<AddonItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [occasion, setOccasion] = useState(searchParams.get('occasion') || 'all');
  const [flavor, setFlavor] = useState('all');
  const [weight, setWeight] = useState('all');
  const [minPrice, setMinPrice] = useState<number>(300);
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [bestsellerOnly, setBestsellerOnly] = useState(false);
  const [photoCakeOnly, setPhotoCakeOnly] = useState(false);
  const [egglessOnly, setEgglessOnly] = useState(true);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [colorOpen, setColorOpen] = useState(true);
  const [drawerSection, setDrawerSection] = useState<'sort' | 'color' | 'price' | 'details' | null>('sort');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'alpha'>('popular');
  const [sortSheetOpen, setSortSheetOpen] = useState(false);
  const [fulfillmentMode, setFulfillmentMode] = useState<'delivery' | 'pickup'>('delivery');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/addons').then((r) => r.json()),
    ])
      .then(([pData, aData]) => {
        if (pData.products) setProducts(pData.products);
        if (aData.addons) setAddons(aData.addons);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleToggleWishlist = async (productId: string) => {
    const res = await fetch('/api/customer/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    });
    const data = await res.json();
    if (!res.ok) showToast(data.error || 'Sign in to save favorites', 'info');
    else showToast(data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist', 'success');
  };

  const handleQuickAdd = (cake: Product) => {
    const firstVar = cake.variants[0];
    if (!firstVar) return;
    addToCart({
      id: `${cake.id}-${firstVar.id}-${Date.now()}`,
      productId: cake.id,
      productName: cake.name,
      imageUrl: cake.imageUrl,
      variantId: firstVar.id,
      weightLabel: firstVar.weightLabel,
      basePrice: firstVar.price,
      cakeMessage: '',
      selectedAddons: [],
      totalPrice: firstVar.price,
      quantity: 1,
    });
    showToast(`${cake.name} added to bag`, 'success');
    setIsCartOpen(true);
  };

  const clearAllFilters = () => {
    setCategory('all');
    setOccasion('all');
    setFlavor('all');
    setWeight('all');
    setMinPrice(300);
    setMaxPrice(5000);
    setBestsellerOnly(false);
    setPhotoCakeOnly(false);
    setEgglessOnly(true);
    setSelectedColors([]);
    setSearchQuery('');
  };

  const toggleColor = (colorId: string) => {
    setSelectedColors((prev) =>
      prev.includes(colorId) ? prev.filter((c) => c !== colorId) : [...prev, colorId]
    );
  };

  const filtered = products
    .filter((p) => {
      const catOk = category === 'all' || p.category === category;
      const occOk = occasion === 'all' || (p.occasion || '').toLowerCase() === occasion.toLowerCase();
      const flavOk = flavor === 'all' || (p.flavorsJson || '').toLowerCase().includes(flavor.toLowerCase());
      const weightOk = weight === 'all' || p.variants.some((v) => v.weightLabel.toLowerCase().includes(weight.toLowerCase()));
      const lowest = Math.min(...p.variants.map((v) => v.price));
      const priceOk = lowest >= minPrice && lowest <= maxPrice;
      const bestOk = !bestsellerOnly || Boolean(p.isBestseller);
      const photoOk = !photoCakeOnly || Boolean(p.isPhotoCake);
      const searchable = `${p.name} ${p.description} ${p.flavorsJson || ''}`.toLowerCase();
      const colorOk =
        selectedColors.length === 0 ||
        selectedColors.some((cid) => {
          const def = CAKE_COLORS.find((c) => c.id === cid);
          return def ? def.keywords.some((kw) => searchable.includes(kw)) : false;
        });
      const q = searchQuery.trim().toLowerCase();
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.flavorsJson || '').toLowerCase().includes(q);
      return catOk && occOk && flavOk && weightOk && priceOk && bestOk && photoOk && colorOk && searchOk;
    })
    .sort((a, b) => {
      const pA = Math.min(...a.variants.map((v) => v.price));
      const pB = Math.min(...b.variants.map((v) => v.price));
      if (sortBy === 'price-asc') return pA - pB;
      if (sortBy === 'price-desc') return pB - pA;
      if (sortBy === 'alpha') return a.name.localeCompare(b.name);
      return (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0);
    });

  const activeChips: { label: string; onClear: () => void }[] = [];
  if (category !== 'all') activeChips.push({ label: `Category: ${category}`, onClear: () => setCategory('all') });
  if (occasion !== 'all') activeChips.push({ label: `Occasion: ${occasion}`, onClear: () => setOccasion('all') });
  if (flavor !== 'all') activeChips.push({ label: `Flavor: ${flavor}`, onClear: () => setFlavor('all') });
  if (weight !== 'all') activeChips.push({ label: `Weight: ${weight}`, onClear: () => setWeight('all') });
  if (minPrice > 300 || maxPrice < 5000) {
    activeChips.push({
      label: `Price: ${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`,
      onClear: () => {
        setMinPrice(300);
        setMaxPrice(5000);
      },
    });
  }
  if (bestsellerOnly) activeChips.push({ label: 'Bestsellers only', onClear: () => setBestsellerOnly(false) });
  if (photoCakeOnly) activeChips.push({ label: 'Photo print allowed', onClear: () => setPhotoCakeOnly(false) });
  selectedColors.forEach((cid) => {
    const def = CAKE_COLORS.find((c) => c.id === cid);
    if (def) {
      activeChips.push({ label: `Color: ${def.label}`, onClear: () => toggleColor(cid) });
    }
  });
  if (searchQuery) activeChips.push({ label: `Search: "${searchQuery}"`, onClear: () => setSearchQuery('') });

  const FilterControls = () => (
    <div className="space-y-4 text-xs">
      <div>
        <label className="font-bold text-[#30251F] block mb-1.5">Category</label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5] bg-white font-medium">
          <option value="all">All Categories</option>
          <option value="birthday">Birthday Cakes</option>
          <option value="anniversary">Anniversary Cakes</option>
          <option value="bento">Bento Cakes</option>
          <option value="jar">Jar Cakes</option>
          <option value="cupcake">Cupcakes</option>
          <option value="wedding">Wedding Cakes</option>
          <option value="photo-cake">Photo Cakes</option>
        </select>
      </div>

      <div>
        <label className="font-bold text-[#30251F] block mb-1.5">Occasion</label>
        <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5] bg-white font-medium">
          <option value="all">All Occasions</option>
          <option value="Birthday">Birthday</option>
          <option value="Anniversary">Anniversary</option>
          <option value="Wedding">Wedding</option>
          <option value="Baby Shower">Baby Shower</option>
          <option value="Congratulations">Congratulations</option>
          <option value="Festive">Festive</option>
        </select>
      </div>

      <div>
        <label className="font-bold text-[#30251F] block mb-1.5">Flavor</label>
        <select value={flavor} onChange={(e) => setFlavor(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5] bg-white font-medium">
          <option value="all">All Flavors</option>
          <option value="chocolate">Belgian Chocolate</option>
          <option value="pineapple">Pineapple</option>
          <option value="red velvet">Red Velvet</option>
          <option value="biscoff">Lotus Biscoff</option>
          <option value="vanilla">Vanilla</option>
          <option value="butterscotch">Butterscotch</option>
        </select>
      </div>

      <div>
        <label className="font-bold text-[#30251F] block mb-1.5">Cake Weight</label>
        <select value={weight} onChange={(e) => setWeight(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5] bg-white font-medium">
          <option value="all">All Weights</option>
          <option value="500g">500g</option>
          <option value="1kg">1kg</option>
          <option value="1.5kg">1.5kg</option>
          <option value="2kg">2kg</option>
          <option value="3kg">3kg+</option>
          <option value="bento">Bento</option>
        </select>
      </div>

      <PriceRangeSlider
        minLimit={300}
        maxLimit={5000}
        step={100}
        minValue={minPrice}
        maxValue={maxPrice}
        onChange={(nextMin, nextMax) => {
          setMinPrice(nextMin);
          setMaxPrice(nextMax);
        }}
      />

      {/* SKIMS-style Collapsible Color Swatch Picker */}
      <div className="pt-2 border-t border-neutral-100">
        <button
          type="button"
          onClick={() => setColorOpen((prev) => !prev)}
          className="w-full flex items-center justify-between py-1.5 text-left"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-[#30251F]">
            Color {selectedColors.length > 0 ? `(${selectedColors.length})` : ''}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-neutral-500 transition-transform ${colorOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {colorOpen && (
          <div className="grid grid-cols-4 gap-3 pt-3">
            {CAKE_COLORS.map((color) => {
              const isSelected = selectedColors.includes(color.id);
              return (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => toggleColor(color.id)}
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <span
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                      isSelected ? 'bg-transparent' : 'bg-[#F5F4F2] group-hover:bg-neutral-200/70'
                    }`}
                  >
                    <span
                      className={`rounded-full flex items-center justify-center transition-all ${
                        isSelected ? 'w-11 h-11 shadow-sm' : 'w-7 h-7'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    >
                      {isSelected && (
                        <Check
                          className={`w-4 h-4 stroke-[2.5] ${
                            color.darkCheck ? 'text-[#30251F]' : 'text-white'
                          }`}
                        />
                      )}
                    </span>
                  </span>
                  <span className="text-[11px] font-medium text-neutral-600 text-center leading-tight">
                    {color.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobbin-style Checkbox Rows */}
      <div className="pt-2 border-t border-neutral-100 space-y-3">
        {[
          { label: 'Bestsellers only', checked: bestsellerOnly, toggle: () => setBestsellerOnly((v) => !v) },
          { label: 'Photo print allowed', checked: photoCakeOnly, toggle: () => setPhotoCakeOnly((v) => !v) },
          { label: '100% Eggless', checked: egglessOnly, toggle: () => setEgglessOnly((v) => !v) },
        ].map((cb) => (
          <button
            key={cb.label}
            type="button"
            role="checkbox"
            aria-checked={cb.checked}
            onClick={cb.toggle}
            className="w-full flex items-center justify-between py-1 text-left group"
          >
            <span className="text-sm font-medium text-[#111111]">{cb.label}</span>
            <span
              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                cb.checked
                  ? 'bg-[#111111] border-[#111111] text-white'
                  : 'bg-white border-neutral-300 group-hover:border-neutral-400'
              }`}
            >
              {cb.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#C5A477]">
            100% Pure Vegetarian &amp; Eggless
          </p>
          <h1 className="text-3xl font-bold font-serif text-[#30251F] mt-1">
            Patisserie Collection
          </h1>
          <p className="text-xs text-[#82756D] mt-1">
            Showing <strong className="text-[#30251F]">{filtered.length}</strong> handcrafted creations
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="w-4 h-4 text-[#111111] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search flavor, cake, occasion..."
              className="w-full h-11 pl-11 pr-9 rounded-full bg-white border border-neutral-200/90 shadow-sm text-xs sm:text-sm text-[#111111] placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#111111]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-neutral-200 hover:border-neutral-300 text-xs font-semibold text-[#111111]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filter</span>
          </button>

          <button
            type="button"
            onClick={() => setSortSheetOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-neutral-200 hover:border-neutral-300 bg-white text-xs font-semibold text-[#111111] shrink-0"
          >
            <span>
              {sortBy === 'popular'
                ? 'Recommended'
                : sortBy === 'price-asc'
                ? 'Price: Low–High'
                : sortBy === 'price-desc'
                ? 'Price: High–Low'
                : 'Alphabetical'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
          </button>
        </div>
      </div>

      {/* Klarna-style Underline Tabs + Scrollable Category Pill Tabs */}
      <div className="space-y-3">
        <div className="flex items-center gap-6 border-b border-neutral-200">
          {[
            {
              id: 'all',
              label: 'All Cakes',
              active: !bestsellerOnly && !photoCakeOnly,
              onClick: () => {
                setBestsellerOnly(false);
                setPhotoCakeOnly(false);
              },
            },
            {
              id: 'bestsellers',
              label: 'Bestsellers',
              active: bestsellerOnly && !photoCakeOnly,
              onClick: () => {
                setBestsellerOnly(true);
                setPhotoCakeOnly(false);
              },
            },
            {
              id: 'photo',
              label: 'Photo Cakes',
              active: photoCakeOnly,
              onClick: () => {
                setPhotoCakeOnly(true);
                setBestsellerOnly(false);
              },
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={tab.onClick}
              className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                tab.active
                  ? 'border-[#111111] text-[#111111]'
                  : 'border-transparent text-neutral-500 hover:text-[#111111]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'Popular' },
            { id: 'birthday', label: 'Birthday' },
            { id: 'anniversary', label: 'Anniversary' },
            { id: 'bento', label: 'Bento' },
            { id: 'wedding', label: 'Wedding' },
            { id: 'cupcake', label: 'Cupcakes' },
            { id: 'jar', label: 'Jar Cakes' },
          ].map((pill) => {
            const active = category === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setCategory(pill.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#111111] border-neutral-200 hover:border-neutral-300'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Instacart-style Delivery | Pickup Switch + Timing */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="switch"
          aria-checked={fulfillmentMode === 'pickup'}
          className="inline-flex items-center bg-[#EFEFEF] p-1 rounded-full"
        >
          <button
            type="button"
            onClick={() => setFulfillmentMode('delivery')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              fulfillmentMode === 'delivery'
                ? 'bg-white text-[#111111] shadow-sm'
                : 'text-neutral-500 hover:text-[#111111]'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Delivery</span>
          </button>
          <button
            type="button"
            onClick={() => setFulfillmentMode('pickup')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              fulfillmentMode === 'pickup'
                ? 'bg-white text-[#111111] shadow-sm'
                : 'text-neutral-500 hover:text-[#111111]'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Pickup</span>
          </button>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B7A43]">
          <Zap className="w-3.5 h-3.5 fill-[#1B7A43]" />
          <span>
            {fulfillmentMode === 'delivery'
              ? 'Same-day 3-hr Lucknow delivery'
              : 'Pickup ready in 2 hrs • Gomti Nagar'}
          </span>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              onClick={chip.onClear}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0E9DF] border border-[#E8DFD5] text-xs font-medium text-[#30251F] hover:bg-[#D8A9A5]/30"
            >
              <span>{chip.label}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          <button onClick={clearAllFilters} className="text-xs font-semibold text-[#493329] underline ml-1">
            Clear All
          </button>
        </div>
      )}

      {/* Main Content: Desktop Filter Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-white p-5 rounded-2xl border border-[#E8DFD5] sticky top-24">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E8DFD5]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#30251F]">Filters</span>
            <button onClick={clearAllFilters} className="text-[11px] font-semibold text-[#82756D] hover:text-[#30251F]">
              Reset
            </button>
          </div>
          <FilterControls />
        </aside>

        <div className="lg:col-span-9">
          {loading ? (
            <div className="bg-white rounded-3xl border border-[#E8DFD5] p-6 space-y-6">
              <CakeLoader label="Preparing our patisserie menu..." compact />
              <ShopFeedSkeleton />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Cake}
              title="No cakes matched your filters"
              description="Try adjusting your flavor, price range, or category filters to explore our fresh eggless menu."
              action={
                <button onClick={clearAllFilters} className="bg-[#493329] text-[#FAF7F2] px-5 py-2.5 rounded-xl text-xs font-semibold">
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map((cake) => {
                const lowestPrice = Math.min(...cake.variants.map((v) => v.price));
                return (
                  <div
                    key={cake.id}
                    className="bg-white rounded-2xl overflow-hidden border border-[#E8DFD5] hover:border-[#C5A477] shadow-sm hover:shadow-md transition-all flex flex-col group"
                  >
                    <div className="relative aspect-[4/3] bg-[#F0E9DF] overflow-hidden">
                      <Link href={`/product/${cake.slug}`}>
                        <Image src={cake.imageUrl} alt={cake.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" unoptimized />
                      </Link>
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="bg-white/95 px-2.5 py-1 rounded-full flex items-center gap-1 text-[10px] font-semibold text-[#477A5B] border border-[#E8DFD5]">
                          <span className="veg-indicator bg-white">
                            <span className="veg-indicator-dot" />
                          </span>
                          Eggless
                        </span>
                        {cake.isBestseller && (
                          <span className="bg-[#493329] text-[#FAF7F2] px-2 py-0.5 rounded-full text-[10px] font-semibold">
                            Bestseller
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => handleToggleWishlist(cake.id)}
                        className="absolute top-3 right-3 bg-white/95 p-2 rounded-full text-[#30251F] border border-[#E8DFD5]"
                        aria-label="Wishlist"
                      >
                        <Heart className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-[#82756D]">
                          <span className="uppercase font-semibold">{cake.category}</span>
                          <span className="inline-flex items-center gap-1 text-[#C58C42] font-semibold">
                            <Star className="w-3 h-3 fill-[#C58C42]" /> 4.9
                          </span>
                        </div>
                        <Link href={`/product/${cake.slug}`}>
                          <h3 className="text-base font-bold font-serif text-[#30251F] hover:text-[#493329]">
                            {cake.name}
                          </h3>
                        </Link>
                        <p className="text-xs text-[#82756D] line-clamp-2">{cake.description}</p>
                      </div>

                      <div className="pt-3 border-t border-[#E8DFD5] flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[10px] text-[#82756D]">From</p>
                          <p className="text-lg font-bold text-[#30251F]">{formatPrice(lowestPrice)}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleQuickAdd(cake)}
                            className="p-2 rounded-xl border border-[#E8DFD5] bg-[#FAF7F2] hover:bg-[#F0E9DF] text-[#30251F]"
                            title="Quick Add"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setCustomizingProduct(cake)}
                            className="bg-[#493329] hover:bg-[#30251F] text-[#FAF7F2] px-4 py-2 rounded-xl text-xs font-semibold"
                          >
                            Customize
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Klarna-style Sort By Radio Sheet */}
      {sortSheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSortSheetOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-8 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-neutral-300 mx-auto -mt-2 sm:hidden" />
            <div className="relative flex items-center justify-center">
              <h3 className="font-bold text-base sm:text-lg text-[#111111]">Sort by</h3>
              <button
                type="button"
                onClick={() => setSortSheetOpen(false)}
                aria-label="Close sort options"
                className="absolute right-0 p-1 text-neutral-600 hover:text-[#111111]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              {[
                { id: 'popular', label: 'Recommended' },
                { id: 'alpha', label: 'Alphabetical' },
                { id: 'price-asc', label: 'Price: Low to High' },
                { id: 'price-desc', label: 'Price: High to Low' },
              ].map((opt) => {
                const selected = sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setSortBy(opt.id as any);
                      setSortSheetOpen(false);
                    }}
                    className="w-full py-3.5 px-1 flex items-center justify-between text-left hover:bg-neutral-50 rounded-xl transition-colors"
                  >
                    <span className={`text-sm ${selected ? 'font-semibold text-[#111111]' : 'font-medium text-neutral-800'}`}>
                      {opt.label}
                    </span>
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                        selected
                          ? 'bg-[#111111]'
                          : 'border border-neutral-300 bg-white'
                      }`}
                    >
                      {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* IKEA-style Right Slide-Over Filter & Sort Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex justify-end"
          onClick={() => setMobileFilterOpen(false)}
        >
          <aside
            className="w-[340px] sm:w-[400px] max-w-[90vw] bg-white h-full shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto divide-y divide-neutral-200 px-6">
              {/* Top Sort Section */}
              <div className="py-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#111111]">Sort</h3>
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(false)}
                    aria-label="Close drawer"
                    className="p-1 text-[#111111] hover:bg-neutral-100 rounded-full"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1">
                  {[
                    { id: 'popular', label: 'Relevance' },
                    { id: 'price-asc', label: 'Price: Low To High' },
                    { id: 'price-desc', label: 'Price: High To Low' },
                    { id: 'alpha', label: 'Name: Ascending' },
                  ].map((opt) => {
                    const selected = sortBy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSortBy(opt.id as any)}
                        className="w-full py-2.5 flex items-center justify-between text-left"
                      >
                        <span className={`text-sm ${selected ? 'font-semibold text-[#111111]' : 'text-neutral-800'}`}>
                          {opt.label}
                        </span>
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                            selected ? 'bg-[#111111]' : 'border border-neutral-400 bg-white'
                          }`}
                        >
                          {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Collapsible Color Section */}
              <div className="py-4">
                <button
                  type="button"
                  onClick={() => setDrawerSection(drawerSection === 'color' ? null : 'color')}
                  className="w-full flex items-center justify-between py-1 text-left"
                >
                  <span className="text-sm font-bold text-[#111111]">
                    Color {selectedColors.length > 0 ? `(${selectedColors.length})` : ''}
                  </span>
                  <Plus className={`w-4 h-4 text-[#111111] transition-transform ${drawerSection === 'color' ? 'rotate-45' : ''}`} />
                </button>
                {drawerSection === 'color' && (
                  <div className="pt-4">
                    <CakeColorPicker selectedIds={selectedColors} onToggle={toggleColor} />
                  </div>
                )}
              </div>

              {/* Collapsible Price Section */}
              <div className="py-4">
                <button
                  type="button"
                  onClick={() => setDrawerSection(drawerSection === 'price' ? null : 'price')}
                  className="w-full flex items-center justify-between py-1 text-left"
                >
                  <span className="text-sm font-bold text-[#111111]">Price</span>
                  <Plus className={`w-4 h-4 text-[#111111] transition-transform ${drawerSection === 'price' ? 'rotate-45' : ''}`} />
                </button>
                {drawerSection === 'price' && (
                  <div className="pt-4">
                    <PriceRangeSlider
                      minLimit={300}
                      maxLimit={5000}
                      step={100}
                      minValue={minPrice}
                      maxValue={maxPrice}
                      onChange={(nextMin, nextMax) => {
                        setMinPrice(nextMin);
                        setMaxPrice(nextMax);
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Collapsible Category, Occasion & Options Section */}
              <div className="py-4">
                <button
                  type="button"
                  onClick={() => setDrawerSection(drawerSection === 'details' ? null : 'details')}
                  className="w-full flex items-center justify-between py-1 text-left"
                >
                  <span className="text-sm font-bold text-[#111111]">Category &amp; Options</span>
                  <Plus className={`w-4 h-4 text-[#111111] transition-transform ${drawerSection === 'details' ? 'rotate-45' : ''}`} />
                </button>
                {drawerSection === 'details' && (
                  <div className="pt-4">
                    <FilterControls />
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Bottom Bar */}
            <div className="p-5 border-t border-neutral-200 bg-white flex items-center gap-3">
              <button
                type="button"
                onClick={clearAllFilters}
                className="flex-1 py-3 rounded-full border border-neutral-300 bg-white hover:bg-neutral-50 text-xs sm:text-sm font-bold text-[#111111]"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 py-3 rounded-full bg-[#111111] hover:bg-black text-white text-xs sm:text-sm font-bold"
              >
                View {filtered.length}
              </button>
            </div>
          </aside>
        </div>
      )}

      <CakeCustomizerModal
        product={customizingProduct}
        addonsList={addons}
        isOpen={Boolean(customizingProduct)}
        onClose={() => setCustomizingProduct(null)}
        onAddToCart={(item) => {
          addToCart(item);
          showToast(`${item.productName} added to bag`, 'success');
          setIsCartOpen(true);
        }}
      />
    </div>
  );
}

export default function ShopPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="p-12 text-center text-xs text-[#82756D]">Loading collection...</div>}>
        <ShopContent />
      </Suspense>
    </AppShell>
  );
}
