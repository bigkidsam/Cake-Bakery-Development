'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AppShell from '@/components/AppShell';
import CakeCustomizerModal, { Product, AddonItem } from '@/components/CakeCustomizerModal';
import { Skeleton, EmptyState } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/Toast';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { Search, Heart, SlidersHorizontal, Star, X, Plus, Cake } from 'lucide-react';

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
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');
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
    setMaxPrice(5000);
    setSearchQuery('');
  };

  const filtered = products
    .filter((p) => {
      const catOk = category === 'all' || p.category === category;
      const occOk = occasion === 'all' || (p.occasion || '').toLowerCase() === occasion.toLowerCase();
      const flavOk = flavor === 'all' || (p.flavorsJson || '').toLowerCase().includes(flavor.toLowerCase());
      const weightOk = weight === 'all' || p.variants.some((v) => v.weightLabel.toLowerCase().includes(weight.toLowerCase()));
      const lowest = Math.min(...p.variants.map((v) => v.price));
      const priceOk = lowest <= maxPrice;
      const q = searchQuery.trim().toLowerCase();
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.flavorsJson || '').toLowerCase().includes(q);
      return catOk && occOk && flavOk && weightOk && priceOk && searchOk;
    })
    .sort((a, b) => {
      const pA = Math.min(...a.variants.map((v) => v.price));
      const pB = Math.min(...b.variants.map((v) => v.price));
      if (sortBy === 'price-asc') return pA - pB;
      if (sortBy === 'price-desc') return pB - pA;
      return (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0);
    });

  const activeChips: { label: string; onClear: () => void }[] = [];
  if (category !== 'all') activeChips.push({ label: `Category: ${category}`, onClear: () => setCategory('all') });
  if (occasion !== 'all') activeChips.push({ label: `Occasion: ${occasion}`, onClear: () => setOccasion('all') });
  if (flavor !== 'all') activeChips.push({ label: `Flavor: ${flavor}`, onClear: () => setFlavor('all') });
  if (weight !== 'all') activeChips.push({ label: `Weight: ${weight}`, onClear: () => setWeight('all') });
  if (maxPrice < 5000) activeChips.push({ label: `Max: ${formatPrice(maxPrice)}`, onClear: () => setMaxPrice(5000) });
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

      <div>
        <label className="font-bold text-[#30251F] block mb-1.5">
          Max Price: <span className="text-[#493329]">{formatPrice(maxPrice)}</span>
        </label>
        <input
          type="range"
          min={400}
          max={5000}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#493329]"
        />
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
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 text-[#82756D] absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search flavor, cake, occasion..."
              className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-white border border-[#E8DFD5] text-xs focus:outline-none focus:ring-2 focus:ring-[#C5A477]"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2.5 text-[#82756D]">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#E8DFD5] text-xs font-semibold text-[#30251F]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2.5 rounded-xl border border-[#E8DFD5] bg-white text-xs font-semibold text-[#30251F]"
          >
            <option value="popular">Popular</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <Skeleton key={n} className="h-96" />
              ))}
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

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end lg:hidden">
          <div className="w-80 max-w-full bg-[#FAF7F2] h-full p-6 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b border-[#E8DFD5] pb-3">
              <h3 className="font-bold font-serif text-lg text-[#30251F]">Filter Cakes</h3>
              <button onClick={() => setMobileFilterOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterControls />
            <div className="flex gap-2 pt-4">
              <button onClick={clearAllFilters} className="flex-1 py-2.5 rounded-xl border border-[#E8DFD5] bg-white text-xs font-semibold">
                Reset
              </button>
              <button onClick={() => setMobileFilterOpen(false)} className="flex-1 py-2.5 rounded-xl bg-[#493329] text-[#FAF7F2] text-xs font-semibold">
                Apply ({filtered.length})
              </button>
            </div>
          </div>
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
