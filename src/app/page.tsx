'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import AppShell from '@/components/AppShell';
import CakeCustomizerModal, { Product, AddonItem } from '@/components/CakeCustomizerModal';
import { Skeleton } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/Toast';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import {
  Sparkles,
  MapPin,
  Clock,
  ShieldCheck,
  ChevronRight,
  Star,
  Heart,
  CheckCircle2,
  Instagram,
  Mail,
  Plus,
} from 'lucide-react';

export default function HomePage() {
  const { addToCart, setIsPincodeOpen, setIsCartOpen } = useCart();
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [addons, setAddons] = useState<AddonItem[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/addons').then((r) => r.json()),
      fetch('/api/reviews').then((r) => r.json()),
    ])
      .then(([pData, aData, rData]) => {
        if (pData.products) setProducts(pData.products);
        if (aData.addons) setAddons(aData.addons);
        if (rData.reviews) setReviews(rData.reviews.slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  const signatureCollection = products.filter((p) => p.isFeatured).slice(0, 4);
  const bestsellers = products.filter((p) => p.isBestseller).slice(0, 6);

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
    showToast(`${cake.name} (${firstVar.weightLabel}) added to your bag`, 'success');
    setIsCartOpen(true);
  };

  const handleWishlist = async (productId: string) => {
    const res = await fetch('/api/customer/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    });
    const data = await res.json();
    if (!res.ok) showToast(data.error || 'Please sign in to save favorites', 'info');
    else showToast(data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist', 'success');
  };

  const occasions = [
    { name: 'Birthday', img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80' },
    { name: 'Anniversary', img: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=400&q=80' },
    { name: 'Wedding', img: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=400&q=80' },
    { name: 'Baby Shower', img: 'https://images.unsplash.com/photo-1519869325930-281384150729?w=400&q=80' },
    { name: 'Congratulations', img: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=400&q=80' },
    { name: 'Festive', img: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&q=80' },
  ];

  return (
    <AppShell>
      {/* EDITORIAL HERO */}
      <section className="bg-[#FAF7F2] border-b border-[#E8DFD5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8DFD5] text-[#477A5B] text-[11px] font-semibold uppercase tracking-wider">
              <span className="veg-indicator bg-white">
                <span className="veg-indicator-dot" />
              </span>
              <span>100% Eggless • Gomti Nagar, Lucknow</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-serif text-[#30251F] tracking-tight leading-[1.12]">
              Every Celebration Deserves Something Sweet.
            </h1>

            <p className="text-base sm:text-lg text-[#82756D] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Handcrafted, freshly baked, 100% pure vegetarian cakes delivered across Gomti Nagar, Indira Nagar, and Chinhat in scheduled 3-hour windows.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link
                href="/shop"
                className="w-full sm:w-auto bg-[#493329] hover:bg-[#30251F] text-[#FAF7F2] px-8 py-3.5 rounded-full font-semibold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <span>Explore Collection</span>
                <ChevronRight className="w-4 h-4" />
              </Link>

              <Link
                href="/custom-cakes"
                className="w-full sm:w-auto bg-white hover:bg-[#F0E9DF] text-[#30251F] border border-[#E8DFD5] px-7 py-3.5 rounded-full font-semibold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#C5A477]" />
                <span>Custom Cake Studio</span>
              </Link>
            </div>

            <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs font-medium text-[#82756D]">
              <button onClick={() => setIsPincodeOpen(true)} className="inline-flex items-center gap-1.5 hover:text-[#30251F] underline underline-offset-4">
                <MapPin className="w-4 h-4 text-[#C5A477]" />
                <span>Verify Lucknow PIN Code</span>
              </button>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#C5A477]" />
                <span>10–1, 2–5 &amp; 6–9 PM Slots</span>
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-[#E8DFD5] bg-[#F0E9DF] shadow-lg group">
              <Image
                src="/images/hero-cake.jpg"
                alt="Anvika Bakers Signature Eggless Patisserie Cake"
                fill
                className="object-cover group-hover:scale-[1.02] transition-transform duration-700"
                priority
                unoptimized
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 1. SHOP BY OCCASION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#C5A477]">Celebrations</p>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#30251F] mt-1">
              Shop by Occasion
            </h2>
          </div>
          <Link href="/shop" className="text-xs font-semibold text-[#493329] hover:underline flex items-center gap-1">
            <span>View Full Menu</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {occasions.map((occ) => (
            <Link
              key={occ.name}
              href={`/shop?occasion=${encodeURIComponent(occ.name)}`}
              className="group bg-white rounded-2xl p-3 border border-[#E8DFD5] hover:border-[#C5A477] transition-all text-center space-y-2.5"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden bg-[#F0E9DF]">
                <Image src={occ.img} alt={occ.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" unoptimized />
              </div>
              <p className="text-xs font-semibold text-[#30251F]">{occ.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. SIGNATURE COLLECTION */}
      {signatureCollection.length > 0 && (
        <section className="bg-[#F0E9DF]/60 py-14 border-y border-[#E8DFD5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#C5A477]">Patisserie Highlights</p>
              <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#30251F] mt-1">
                Signature Collection
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {signatureCollection.map((cake) => {
                const startPrice = Math.min(...cake.variants.map((v) => v.price));
                return (
                  <div key={cake.id} className="bg-white rounded-2xl border border-[#E8DFD5] overflow-hidden flex flex-col group hover:shadow-md transition-all">
                    <Link href={`/product/${cake.slug}`} className="relative aspect-square bg-[#F0E9DF] overflow-hidden block">
                      <Image src={cake.imageUrl} alt={cake.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" unoptimized />
                    </Link>
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <Link href={`/product/${cake.slug}`}>
                          <h3 className="text-sm font-bold font-serif text-[#30251F] hover:text-[#493329] line-clamp-1">
                            {cake.name}
                          </h3>
                        </Link>
                        <p className="text-xs text-[#82756D] mt-1">From {formatPrice(startPrice)}</p>
                      </div>
                      <button
                        onClick={() => handleQuickAdd(cake)}
                        className="w-full py-2 rounded-xl bg-[#FAF7F2] hover:bg-[#493329] hover:text-[#FAF7F2] border border-[#E8DFD5] text-xs font-semibold text-[#30251F] transition-colors flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Quick Add</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 3. BESTSELLING CAKES (DYNAMIC FROM DB) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#C5A477]">Most Loved in Lucknow</p>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#30251F] mt-1">
              Bestselling Cakes
            </h2>
          </div>
          <Link href="/shop" className="text-xs font-semibold text-[#493329] hover:underline flex items-center gap-1">
            <span>Shop All</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-96" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {(bestsellers.length > 0 ? bestsellers : products.slice(0, 6)).map((cake) => {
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
                      <span className="bg-white/95 px-2.5 py-1 rounded-full flex items-center gap-1.5 text-[10px] font-semibold text-[#477A5B] border border-[#E8DFD5]">
                        <span className="veg-indicator bg-white">
                          <span className="veg-indicator-dot" />
                        </span>
                        Eggless
                      </span>
                      {cake.isBestseller && (
                        <span className="bg-[#493329] text-[#FAF7F2] px-2.5 py-1 rounded-full text-[10px] font-semibold">
                          Bestseller
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleWishlist(cake.id)}
                      className="absolute top-3 right-3 bg-white/95 hover:bg-white p-2 rounded-full text-[#30251F] border border-[#E8DFD5]"
                      aria-label="Save to Wishlist"
                    >
                      <Heart className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-[#82756D]">
                        <span className="uppercase tracking-wider font-semibold">{cake.category}</span>
                        <span className="inline-flex items-center gap-1 text-[#C58C42] font-semibold">
                          <Star className="w-3 h-3 fill-[#C58C42]" /> 4.9
                        </span>
                      </div>
                      <Link href={`/product/${cake.slug}`}>
                        <h3 className="text-lg font-bold font-serif text-[#30251F] hover:text-[#493329]">
                          {cake.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-[#82756D] line-clamp-2 leading-relaxed">{cake.description}</p>
                    </div>

                    <div className="pt-3 border-t border-[#E8DFD5] flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] text-[#82756D]">Starting from</p>
                        <p className="text-lg font-bold text-[#30251F]">{formatPrice(lowestPrice)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleQuickAdd(cake)}
                          className="px-3 py-2 rounded-xl border border-[#E8DFD5] bg-[#FAF7F2] hover:bg-[#F0E9DF] text-xs font-semibold text-[#30251F]"
                        >
                          Quick Add
                        </button>
                        <button
                          onClick={() => setCustomizingProduct(cake)}
                          className="px-4 py-2 rounded-xl bg-[#493329] hover:bg-[#30251F] text-[#FAF7F2] text-xs font-semibold"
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
      </section>

      {/* 4. CUSTOM CAKE STUDIO BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-[#493329] text-[#FAF7F2] rounded-3xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#C5A477]">
              Bespoke Confectionery
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif">
              Design Your Own Cake in Our Custom Studio
            </h2>
            <p className="text-sm text-[#FAF7F2]/80 leading-relaxed max-w-xl">
              Step-by-step configurator for multi-tier wedding cakes, personalized theme birthdays, edible photo prints, and bespoke flavor pairings.
            </p>
            <div className="pt-2">
              <Link
                href="/custom-cakes"
                className="inline-flex items-center gap-2 bg-[#C5A477] hover:bg-[#D8A9A5] text-[#30251F] px-7 py-3.5 rounded-full text-xs font-bold transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Launch 9-Step Cake Studio</span>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/15">
            <Image
              src="https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=800&q=80"
              alt="Custom Cake Studio"
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        </div>
      </section>

      {/* 5. WHY ANVIKA BAKERS & 6. TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white p-8 rounded-2xl border border-[#E8DFD5] space-y-5">
          <h2 className="text-2xl font-bold font-serif text-[#30251F]">Why Anvika Bakers</h2>
          <div className="space-y-4">
            {[
              { title: '100% Pure Vegetarian & Eggless', desc: 'Dedicated egg-free facility in Gomti Nagar with strict hygiene.' },
              { title: 'Baked Fresh Per Slot', desc: 'Prepared specifically for your 10–1, 2–5, or 6–9 PM delivery window.' },
              { title: 'Personalization & Photo Prints', desc: 'Food-grade edible printing and custom cream piping.' },
              { title: 'Trusted Lucknow Dispatch', desc: 'Careful local delivery across Gomti Nagar, Indira Nagar, and Chinhat.' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#477A5B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#30251F]">{item.title}</p>
                  <p className="text-xs text-[#82756D]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-[#E8DFD5] space-y-5">
          <h2 className="text-2xl font-bold font-serif text-[#30251F]">Customer Testimonials</h2>
          {reviews.length === 0 ? (
            <p className="text-xs text-[#82756D]">Verified customer reviews will appear here after completed deliveries.</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-[#C58C42]">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-[#C58C42]" />
                      ))}
                    </div>
                    {rev.isVerified && (
                      <span className="text-[10px] font-semibold text-[#477A5B]">Verified Order</span>
                    )}
                  </div>
                  <p className="text-xs text-[#30251F] italic">&ldquo;{rev.comment}&rdquo;</p>
                  <p className="text-[11px] font-semibold text-[#82756D]">— {rev.authorName}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. INSTAGRAM GALLERY & 8. NEWSLETTER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#82756D]">
            <Instagram className="w-4 h-4 text-[#493329]" />
            <span>@anvikabakers.lucknow</span>
          </div>
          <h2 className="text-2xl font-bold font-serif text-[#30251F]">From Our Patisserie</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=80',
              'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=500&q=80',
              'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=500&q=80',
              'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=500&q=80',
            ].map((img, i) => (
              <div key={i} className="relative aspect-square rounded-2xl overflow-hidden border border-[#E8DFD5]">
                <Image src={img} alt="Anvika Bakers Instagram" fill className="object-cover" unoptimized />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#F0E9DF] rounded-3xl border border-[#E8DFD5] p-8 sm:p-10 text-center space-y-4">
          <Mail className="w-7 h-7 text-[#493329] mx-auto" />
          <h3 className="text-2xl font-bold font-serif text-[#30251F]">Join the Celebration List</h3>
          <p className="text-xs text-[#82756D] max-w-md mx-auto">
            Receive seasonal menu previews and exclusive Lucknow celebration offers.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newsletterEmail.trim()) {
                setNewsletterMsg('Subscribed! Use WELCOME10 for 10% off your first order.');
                setNewsletterEmail('');
              }
            }}
            className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-xl border border-[#E8DFD5] bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#C5A477]"
            />
            <button type="submit" className="bg-[#493329] hover:bg-[#30251F] text-[#FAF7F2] px-6 py-3 rounded-xl text-xs font-semibold">
              Subscribe
            </button>
          </form>
          {newsletterMsg && <p className="text-xs font-semibold text-[#477A5B]">{newsletterMsg}</p>}
        </div>
      </section>

      <CakeCustomizerModal
        product={customizingProduct}
        addonsList={addons}
        isOpen={Boolean(customizingProduct)}
        onClose={() => setCustomizingProduct(null)}
        onAddToCart={(item) => {
          addToCart(item);
          showToast(`${item.productName} added to your bag`, 'success');
          setIsCartOpen(true);
        }}
      />
    </AppShell>
  );
}
