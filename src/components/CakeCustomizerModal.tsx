'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Sparkles,
  Image as ImageIcon,
  Check,
  Plus,
  Minus,
  Wand2,
  Trash2,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { CAKE_COLORS, CakeColorPicker } from '@/components/ui/CakeColorPicker';

export interface ProductVariant {
  id: string;
  weightLabel: string;
  price: number;
}

export interface AddonItem {
  id: string;
  name: string;
  category: string;
  price: number;
  imageUrl: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  occasion?: string;
  imageUrl: string;
  galleryJson?: string | null;
  flavorsJson?: string | null;
  ingredientsJson?: string | null;
  prepTimeHours?: number;
  isBestseller?: boolean;
  isFeatured?: boolean;
  isPhotoCake: boolean;
  variants: ProductVariant[];
  reviews?: { rating: number }[];
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  imageUrl: string;
  variantId: string;
  weightLabel: string;
  selectedFlavor?: string;
  creamType?: string;
  basePrice: number;
  cakeMessage: string;
  photoUrl?: string;
  specialNotes?: string;
  selectedAddons: { addonId: string; name: string; price: number }[];
  totalPrice: number;
  quantity: number;
}

interface CakeCustomizerModalProps {
  product: Product | null;
  addonsList: AddonItem[];
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export default function CakeCustomizerModal({
  product,
  addonsList,
  isOpen,
  onClose,
  onAddToCart,
}: CakeCustomizerModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedFlavor, setSelectedFlavor] = useState<string>('Signature Flavor');
  const [creamType, setCreamType] = useState<string>('Fresh Cream');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [cakeMessage, setCakeMessage] = useState<string>('');
  const [specialNotes, setSpecialNotes] = useState<string>('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState<number>(1);

  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [aiOccasion, setAiOccasion] = useState('Birthday');
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  const flavorsList: string[] = React.useMemo(() => {
    if (product?.flavorsJson) {
      try {
        const parsed = JSON.parse(product.flavorsJson);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    return ['Belgian Chocolate', 'Classic Vanilla', 'Butterscotch Crunch'];
  }, [product]);

  React.useEffect(() => {
    if (product && product.variants.length > 0) {
      setSelectedVariantId(product.variants[0].id);
      setSelectedFlavor(flavorsList[0]);
      setCreamType('Fresh Cream');
      setSelectedColors([]);
      setCakeMessage('');
      setSpecialNotes('');
      setPhotoUrl(null);
      setPhotoError('');
      setSelectedAddonIds([]);
      setQuantity(1);
      setShowAIAssistant(false);
      setAiSuggestions([]);
    }
  }, [product, flavorsList]);

  if (!product) return null;

  const currentVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

  const creamUpgrade = creamType === 'Fondant Finish' ? 250 : 0;
  const selectedAddonsData = addonsList.filter((a) => selectedAddonIds.includes(a.id));
  const addonsTotal = selectedAddonsData.reduce((sum, a) => sum + a.price, 0);
  const unitPrice = (currentVariant?.price || 0) + creamUpgrade + addonsTotal;
  const grandTotal = unitPrice * quantity;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    setPhotoUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setPhotoUrl(data.url);
    } catch (err: any) {
      setPhotoError(err.message || 'Could not upload image.');
    } finally {
      setPhotoUploading(false);
    }
  };

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const fetchAIMessages = async (occ: string) => {
    setAiOccasion(occ);
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/message-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ occasion: occ, recipient: 'Loved One' }),
      });
      const data = await res.json();
      if (data.suggestions) setAiSuggestions(data.suggestions);
    } catch {} finally {
      setAiLoading(false);
    }
  };

  const handleConfirm = () => {
    const colorLabels = selectedColors
      .map((id) => CAKE_COLORS.find((c) => c.id === id)?.label)
      .filter(Boolean)
      .join(', ');

    const cartItem: CartItem = {
      id: `${product.id}-${selectedVariantId}-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      imageUrl: product.imageUrl,
      variantId: currentVariant.id,
      weightLabel: currentVariant.weightLabel,
      selectedFlavor,
      creamType: colorLabels ? `${creamType} • Colors: ${colorLabels}` : creamType,
      basePrice: currentVariant.price + creamUpgrade,
      cakeMessage: cakeMessage.trim(),
      photoUrl: photoUrl || undefined,
      specialNotes: specialNotes.trim() || undefined,
      selectedAddons: selectedAddonsData.map((a) => ({
        addonId: a.id,
        name: a.name,
        price: a.price,
      })),
      totalPrice: grandTotal,
      quantity,
    };

    onAddToCart(cartItem);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />

          <motion.div
            initial={{ y: '100%', opacity: 0.8 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative bg-white rounded-t-[32px] sm:rounded-[32px] max-w-2xl w-full max-h-[92vh] sm:max-h-[88vh] overflow-y-auto shadow-2xl border border-bakery-200 flex flex-col z-10"
          >
            {/* Header */}
            <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-bakery-100 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <span className="veg-indicator bg-white">
                  <span className="veg-indicator-dot" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  100% Pure Veg / Eggless
                </span>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded-full hover:bg-gray-100"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* Cake Overview */}
              <div className="flex gap-4">
                <div className="relative w-24 sm:w-32 aspect-square rounded-2xl overflow-hidden bg-bakery-50 shrink-0 shadow-inner">
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="space-y-1 flex-1 min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-charcoal font-serif leading-tight">
                    {product.name}
                  </h2>
                  <p className="text-xs text-chocolate/80 line-clamp-2">{product.description}</p>
                  <div className="text-xl sm:text-2xl font-black text-chocolate pt-1">
                    {formatPrice(unitPrice)}
                    <span className="text-xs text-gray-500 font-normal ml-1.5">
                      ({currentVariant?.weightLabel})
                    </span>
                  </div>
                </div>
              </div>

              {/* 1. Weight Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal">
                  1. Select Cake Weight
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-cream p-1.5 rounded-2xl border border-bakery-200">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === selectedVariantId;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`py-2 px-3 rounded-xl text-left transition-all ${
                          isSelected
                            ? 'bg-white shadow-md border border-chocolate/30 text-charcoal'
                            : 'text-charcoal/70 hover:bg-white/50'
                        }`}
                      >
                        <p className="text-xs font-bold">{variant.weightLabel}</p>
                        <p className="text-xs font-semibold text-chocolate">
                          {formatPrice(variant.price)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Flavor & Cream Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-charcoal">
                    2. Choose Flavor
                  </label>
                  <select
                    value={selectedFlavor}
                    onChange={(e) => setSelectedFlavor(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-bakery-200 text-xs bg-white font-semibold text-charcoal"
                  >
                    {flavorsList.map((fl) => (
                      <option key={fl} value={fl}>
                        {fl}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-charcoal">
                    3. Cream / Finish
                  </label>
                  <select
                    value={creamType}
                    onChange={(e) => setCreamType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-bakery-200 text-xs bg-white font-semibold text-charcoal"
                  >
                    <option value="Fresh Cream">Fresh Whipped Cream (Included)</option>
                    <option value="Belgian Ganache">Rich Belgian Ganache (Included)</option>
                    <option value="Fondant Finish">Designer Fondant Finish (+₹250)</option>
                  </select>
                </div>
              </div>

              {/* Frosting / Theme Color Picker */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal block">
                  Frosting / Theme Color {selectedColors.length > 0 ? `(${selectedColors.length})` : '(Optional)'}
                </label>
                <CakeColorPicker
                  selectedIds={selectedColors}
                  onToggle={(id) =>
                    setSelectedColors((prev) =>
                      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
                    )
                  }
                />
              </div>

              {/* 3. Message on Cake */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-charcoal">
                    4. Cake Message (Max 40 chars)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAIAssistant(!showAIAssistant);
                      if (aiSuggestions.length === 0) fetchAIMessages('Birthday');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-chocolate bg-blush/60 hover:bg-blush px-2.5 py-1 rounded-full border border-rosegold/40"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>AI Message Writer</span>
                  </button>
                </div>

                {showAIAssistant && (
                  <div className="p-3 bg-cream border border-rosegold/40 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-charcoal">
                      <span>Occasion:</span>
                      <div className="flex gap-1">
                        {['Birthday', 'Anniversary', 'Love', 'Farewell'].map((occ) => (
                          <button
                            key={occ}
                            type="button"
                            onClick={() => fetchAIMessages(occ)}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${
                              aiOccasion === occ
                                ? 'bg-chocolate text-white'
                                : 'bg-white text-charcoal border border-bakery-200'
                            }`}
                          >
                            {occ}
                          </button>
                        ))}
                      </div>
                    </div>
                    {aiLoading ? (
                      <p className="text-[11px] text-chocolate/70 italic">Generating...</p>
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        {aiSuggestions.map((sug, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setCakeMessage(sug);
                              setShowAIAssistant(false);
                            }}
                            className="text-left text-xs bg-white hover:bg-blush/40 p-2 rounded-xl border border-bakery-200 flex items-center justify-between"
                          >
                            <span>&ldquo;{sug}&rdquo;</span>
                            <span className="text-[10px] font-bold text-chocolate">Use</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <input
                  type="text"
                  maxLength={40}
                  value={cakeMessage}
                  onChange={(e) => setCakeMessage(e.target.value)}
                  placeholder="Enter your cake message"
                  className="w-full px-4 py-2.5 rounded-xl border border-bakery-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rosegold bg-cream/40"
                />
              </div>

              {/* 4. Photo Cake Upload (Secure Server Storage) */}
              {product.isPhotoCake && (
                <div className="space-y-2 p-4 bg-cream border border-bakery-200 rounded-2xl">
                  <label className="text-xs font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-chocolate" />
                    <span>Edible Photo Print Upload (JPG, PNG, WEBP, Max 5MB)</span>
                  </label>

                  {photoUrl ? (
                    <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-emerald-300">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-emerald-500">
                          <Image src={photoUrl} alt="Uploaded cake photo" fill className="object-cover" unoptimized />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-emerald-800">Photo Uploaded Securely</p>
                          <p className="text-[10px] text-gray-500">Ready for edible rice-paper print</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPhotoUrl(null)}
                        className="text-xs text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handlePhotoUpload}
                        disabled={photoUploading}
                        className="text-xs text-charcoal file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-chocolate file:text-white cursor-pointer"
                      />
                      {photoUploading && <span className="text-xs text-chocolate font-semibold">Uploading...</span>}
                    </div>
                  )}
                  {photoError && <p className="text-xs text-red-600 font-semibold">{photoError}</p>}
                </div>
              )}

              {/* 5. Add-ons */}
              {addonsList.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-rosegold" />
                    <span>5. Add Celebration Essentials &amp; Combos</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {addonsList.map((addon) => {
                      const isChecked = selectedAddonIds.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          className={`flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all ${
                            isChecked
                              ? 'border-chocolate bg-blush/40 text-charcoal ring-1 ring-chocolate'
                              : 'border-bakery-200 hover:border-rosegold bg-white'
                          }`}
                        >
                          <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-cream shrink-0">
                            <Image src={addon.imageUrl} alt={addon.name} fill className="object-cover" unoptimized />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold truncate">{addon.name}</p>
                            <p className="text-xs font-semibold text-chocolate">+{formatPrice(addon.price)}</p>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 ${
                              isChecked ? 'bg-chocolate border-chocolate text-white' : 'border-gray-300 bg-white'
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 6. Special Instructions */}
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal">
                  Special Instructions (Optional)
                </label>
                <input
                  type="text"
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder="e.g. Less sugar, write message in gold"
                  className="w-full px-4 py-2 rounded-xl border border-bakery-200 text-xs focus:outline-none focus:ring-2 focus:ring-rosegold"
                />
              </div>
            </div>

            {/* Sticky Bottom Bar */}
            <div className="sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-bakery-100 p-4 sm:px-6 flex items-center justify-between gap-4 mt-auto">
              <div className="flex items-center border border-bakery-200 rounded-2xl overflow-hidden bg-cream">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 hover:bg-blush/50 text-charcoal"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-xs font-bold text-charcoal">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-2.5 hover:bg-blush/50 text-charcoal"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                className="flex-1 bg-chocolate hover:bg-bakery-800 text-cream py-3.5 px-6 rounded-2xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                <span>Add to Cart</span>
                <span>•</span>
                <span>{formatPrice(grandTotal)}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
