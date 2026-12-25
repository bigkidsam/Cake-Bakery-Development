'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import AppShell from '@/components/AppShell';
import { AddonItem } from '@/components/CakeCustomizerModal';
import { useToast } from '@/components/ui/Toast';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { CAKE_COLORS, CakeColorPicker } from '@/components/ui/CakeColorPicker';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Sparkles,
  Image as ImageIcon,
  Trash2,
  Bookmark,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const STEPS = [
  'Occasion',
  'Size',
  'Flavor',
  'Design',
  'Decorations',
  'Message',
  'Reference Photo',
  'Extras',
  'Review',
];

const SIZES = [
  { label: '500g', basePrice: 649, serves: '4–5 guests' },
  { label: '1kg', basePrice: 1199, serves: '8–10 guests' },
  { label: '1.5kg', basePrice: 1749, serves: '12–15 guests' },
  { label: '2kg', basePrice: 2299, serves: '18–22 guests' },
  { label: '3kg+ Multi-Tier', basePrice: 3899, serves: '30+ guests' },
];

const FLAVORS = [
  { name: 'Belgian Dark Chocolate', upgrade: 0 },
  { name: 'Exotic Fresh Pineapple', upgrade: 0 },
  { name: 'Royal Red Velvet Cream Cheese', upgrade: 150 },
  { name: 'Lotus Biscoff Caramel', upgrade: 200 },
  { name: 'Hazelnut Ferrero Praline', upgrade: 250 },
];

const DESIGNS = [
  { name: 'Classic Smooth Whipped Cream', upgrade: 0, desc: 'Timeless patisserie finish' },
  { name: 'Chocolate Drip & Rosettes', upgrade: 150, desc: 'Glossy ganache drip with piped swirls' },
  { name: 'Semi-Naked Rustic Floral', upgrade: 250, desc: 'Light frosting with delicate botanical styling' },
  { name: 'Bespoke Designer Fondant', upgrade: 450, desc: 'Hand-sculpted fondant finish for themed events' },
];

const DECORATIONS = [
  { name: 'Minimalist Pastel Pearls', price: 0 },
  { name: 'Edible 24K Gold Leaf Accents', price: 200 },
  { name: 'Fresh Seasonal Rose Petals', price: 150 },
  { name: 'Artisan Chocolate Shards & Truffles', price: 180 },
];

export default function CustomCakeStudioPage() {
  const { addToCart, setIsCartOpen, customer } = useCart();
  const { showToast } = useToast();

  const [step, setStep] = useState(1);
  const [occasion, setOccasion] = useState('Birthday');
  const [size, setSize] = useState(SIZES[1]);
  const [flavor, setFlavor] = useState(FLAVORS[0]);
  const [design, setDesign] = useState(DESIGNS[0]);
  const [decoration, setDecoration] = useState(DECORATIONS[0]);
  const [cakeMessage, setCakeMessage] = useState('');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [specialNotes, setSpecialNotes] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [addons, setAddons] = useState<AddonItem[]>([]);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  useEffect(() => {
    fetch('/api/addons')
      .then((r) => r.json())
      .then((d) => {
        if (d.addons) setAddons(d.addons);
      })
      .catch(() => {});
  }, []);

  const selectedAddons = addons.filter((a) => selectedAddonIds.includes(a.id));
  const addonsTotal = selectedAddons.reduce((s, a) => s + a.price, 0);
  const totalPrice =
    size.basePrice + flavor.upgrade + design.upgrade + decoration.price + addonsTotal;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setPhotoUrl(data.url);
      showToast('Reference photograph uploaded', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveDesign = async () => {
    if (!customer) {
      showToast('Please sign in to save your custom cake design', 'info');
      return;
    }
    const res = await fetch('/api/customer/designs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `${occasion} — ${flavor.name}`,
        occasion,
        weightLabel: size.label,
        flavor: flavor.name,
        designStyle: design.name,
        decorations: decoration.name,
        cakeMessage,
        estimatedPrice: totalPrice,
      }),
    });
    if (res.ok) showToast('Custom design saved to your Account!', 'success');
  };

  const handleAddToCart = () => {
    const colorLabels = selectedColors
      .map((id) => CAKE_COLORS.find((c) => c.id === id)?.label)
      .filter(Boolean)
      .join(', ');
    const combinedNotes = [colorLabels ? `Theme Colors: ${colorLabels}` : '', specialNotes.trim()]
      .filter(Boolean)
      .join(' | ');

    addToCart({
      id: `custom-${Date.now()}`,
      productId: 'custom-studio',
      productName: `Custom ${occasion} Cake (${design.name})`,
      imageUrl: photoUrl || 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=800&q=80',
      variantId: size.label,
      weightLabel: size.label,
      selectedFlavor: flavor.name,
      creamType: `${design.name} + ${decoration.name}`,
      basePrice: size.basePrice + flavor.upgrade + design.upgrade + decoration.price,
      cakeMessage: cakeMessage.trim(),
      photoUrl: photoUrl || undefined,
      specialNotes: combinedNotes || undefined,
      selectedAddons: selectedAddons.map((a) => ({ addonId: a.id, name: a.name, price: a.price })),
      totalPrice,
      quantity: 1,
    });
    showToast('Custom cake added to your bag!', 'success');
    setIsCartOpen(true);
  };

  const SummaryContent = () => (
    <div className="space-y-3 text-xs">
      <div className="flex justify-between">
        <span className="text-[#82756D]">Occasion</span>
        <span className="font-semibold text-[#30251F]">{occasion}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-[#82756D]">Size ({size.serves})</span>
        <span className="font-semibold text-[#30251F]">{size.label} ({formatPrice(size.basePrice)})</span>
      </div>
      <div className="flex justify-between">
        <span className="text-[#82756D]">Flavor</span>
        <span className="font-semibold text-[#30251F]">{flavor.name} {flavor.upgrade > 0 && `(+₹${flavor.upgrade})`}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-[#82756D]">Design Style</span>
        <span className="font-semibold text-[#30251F]">{design.name} {design.upgrade > 0 && `(+₹${design.upgrade})`}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-[#82756D]">Decorations</span>
        <span className="font-semibold text-[#30251F]">{decoration.name} {decoration.price > 0 && `(+₹${decoration.price})`}</span>
      </div>
      {cakeMessage && (
        <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5]">
          <span className="text-[10px] font-bold uppercase text-[#82756D] block">Cake Message</span>
          <span className="font-serif italic text-[#30251F]">&ldquo;{cakeMessage}&rdquo;</span>
        </div>
      )}
      {selectedAddons.length > 0 && (
        <div className="flex justify-between">
          <span className="text-[#82756D]">Extras ({selectedAddons.length})</span>
          <span className="font-semibold text-[#30251F]">+{formatPrice(addonsTotal)}</span>
        </div>
      )}
      <div className="pt-3 border-t border-[#E8DFD5] flex justify-between items-center text-base font-bold text-[#30251F]">
        <span>Estimated Total</span>
        <span className="text-[#493329]">{formatPrice(totalPrice)}</span>
      </div>
    </div>
  );

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 pb-28 lg:pb-12">
        {/* Modern 9-Step Progress Indicator */}
        <div className="bg-white rounded-3xl border border-neutral-200/80 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#C5A477]">
                9-Step Bespoke Configurator
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#111111]">
                Custom Cake Studio
              </h1>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold text-neutral-500">
                Step <strong className="text-[#111111]">{step}</strong> of {STEPS.length}:{' '}
                <span className="text-[#111111]">{STEPS[step - 1]}</span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#EAF6EE] text-[#15803D] text-[11px] font-bold">
                {Math.round((step / STEPS.length) * 100)}%
              </span>
            </div>
          </div>

          {/* Smooth Continuous Progress Bar */}
          <div className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#493329] to-[#15803D] rounded-full transition-all duration-300"
              style={{ width: `${Math.round((step / STEPS.length) * 100)}%` }}
            />
          </div>

          {/* Clickable Step Nodes */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {STEPS.map((label, idx) => {
              const sNum = idx + 1;
              const isDone = step > sNum;
              const isCurrent = step === sNum;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStep(sNum)}
                  title={label}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'bg-[#111111] text-white border-[#111111] shadow-sm'
                      : isDone
                      ? 'bg-[#EAF6EE] text-[#15803D] border-[#BBF7D0]'
                      : 'bg-neutral-50 text-neutral-500 border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center ${
                      isCurrent
                        ? 'bg-white text-[#111111]'
                        : isDone
                        ? 'bg-[#15803D] text-white'
                        : 'bg-neutral-200 text-neutral-600'
                    }`}
                  >
                    {isDone ? '✓' : sNum}
                  </span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Interactive Step Area */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E8DFD5] p-6 sm:p-8 shadow-sm space-y-6">
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-serif text-[#30251F]">1. Choose Your Occasion</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {['Birthday', 'Anniversary', 'Wedding', 'Baby Shower', 'Congratulations', 'Festive'].map((occ) => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setOccasion(occ)}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        occasion === occ
                          ? 'border-[#493329] bg-[#FAF7F2] ring-1 ring-[#493329]'
                          : 'border-[#E8DFD5] hover:border-[#C5A477]'
                      }`}
                    >
                      <p className="text-sm font-bold text-[#30251F]">{occ}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-serif text-[#30251F]">2. Select Cake Size</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SIZES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`p-4 rounded-2xl border text-left flex justify-between items-center ${
                        size.label === s.label
                          ? 'border-[#493329] bg-[#FAF7F2] ring-1 ring-[#493329]'
                          : 'border-[#E8DFD5] hover:border-[#C5A477]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-[#30251F]">{s.label}</p>
                        <p className="text-xs text-[#82756D]">Serves {s.serves}</p>
                      </div>
                      <span className="text-sm font-bold text-[#493329]">{formatPrice(s.basePrice)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-serif text-[#30251F]">3. Choose Sponge &amp; Flavor</h2>
                <div className="space-y-2.5">
                  {FLAVORS.map((f) => (
                    <button
                      key={f.name}
                      type="button"
                      onClick={() => setFlavor(f)}
                      className={`w-full p-4 rounded-2xl border text-left flex justify-between items-center ${
                        flavor.name === f.name
                          ? 'border-[#493329] bg-[#FAF7F2] ring-1 ring-[#493329]'
                          : 'border-[#E8DFD5] hover:border-[#C5A477]'
                      }`}
                    >
                      <span className="text-sm font-bold text-[#30251F]">{f.name}</span>
                      <span className="text-xs font-semibold text-[#493329]">
                        {f.upgrade === 0 ? 'Included' : `+₹${f.upgrade}`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-serif text-[#30251F]">4. Choose Cake Design Finish</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DESIGNS.map((d) => (
                    <button
                      key={d.name}
                      type="button"
                      onClick={() => setDesign(d)}
                      className={`p-4 rounded-2xl border text-left space-y-1 ${
                        design.name === d.name
                          ? 'border-[#493329] bg-[#FAF7F2] ring-1 ring-[#493329]'
                          : 'border-[#E8DFD5] hover:border-[#C5A477]'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-bold text-[#30251F]">{d.name}</p>
                        <span className="text-xs font-bold text-[#493329]">
                          {d.upgrade === 0 ? 'Included' : `+₹${d.upgrade}`}
                        </span>
                      </div>
                      <p className="text-xs text-[#82756D]">{d.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-serif text-[#30251F]">5. Customize Decorations</h2>
                <div className="space-y-2.5">
                  {DECORATIONS.map((dec) => (
                    <button
                      key={dec.name}
                      type="button"
                      onClick={() => setDecoration(dec)}
                      className={`w-full p-4 rounded-2xl border text-left flex justify-between items-center ${
                        decoration.name === dec.name
                          ? 'border-[#493329] bg-[#FAF7F2] ring-1 ring-[#493329]'
                          : 'border-[#E8DFD5] hover:border-[#C5A477]'
                      }`}
                    >
                      <span className="text-sm font-bold text-[#30251F]">{dec.name}</span>
                      <span className="text-xs font-semibold text-[#493329]">
                        {dec.price === 0 ? 'Included' : `+₹${dec.price}`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-serif text-[#30251F]">6. Enter Cake Message &amp; Notes</h2>
                <div>
                  <label className="text-xs font-semibold text-[#30251F] block mb-1.5">
                    Message on Cake (Max 40 characters)
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={cakeMessage}
                    onChange={(e) => setCakeMessage(e.target.value)}
                    placeholder="Enter your cake message"
                    className="w-full px-4 py-3 rounded-xl border border-[#E8DFD5] text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#30251F] block mb-2">
                    Frosting &amp; Theme Colors {selectedColors.length > 0 ? `(${selectedColors.length} selected)` : '(Optional)'}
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
                <div>
                  <label className="text-xs font-semibold text-[#30251F] block mb-1.5">
                    Special Baker Instructions (Sweetness level, styling notes)
                  </label>
                  <textarea
                    rows={3}
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder="e.g. Blush pink buttercream with less sugar..."
                    className="w-full px-4 py-3 rounded-xl border border-[#E8DFD5] text-xs"
                  />
                </div>
              </div>
            )}

            {step === 7 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-serif text-[#30251F]">
                  7. Upload Reference Photograph (Optional)
                </h2>
                <p className="text-xs text-[#82756D]">
                  Upload an inspiration image or photograph for edible sugar-sheet printing (JPG, PNG, WEBP, max 5 MB).
                </p>
                {photoUrl ? (
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-[#FAF7F2] border border-[#477A5B]/40">
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#E8DFD5]">
                        <Image src={photoUrl} alt="Reference upload" fill className="object-cover" unoptimized />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#477A5B]">Image Uploaded Securely</p>
                        <p className="text-[11px] text-[#82756D]">Attached to your custom cake specification</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPhotoUrl(null)}
                      className="text-xs text-[#B65353] font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-4 h-4" /> Remove
                    </button>
                  </div>
                ) : (
                  <div className="p-6 border-2 border-dashed border-[#E8DFD5] rounded-2xl text-center space-y-2">
                    <ImageIcon className="w-8 h-8 text-[#C5A477] mx-auto" />
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      disabled={uploading}
                      className="text-xs file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#493329] file:text-[#FAF7F2] file:text-xs file:font-semibold cursor-pointer"
                    />
                    {uploading && <p className="text-xs text-[#493329] font-semibold">Uploading securely...</p>}
                  </div>
                )}
              </div>
            )}

            {step === 8 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-serif text-[#30251F]">8. Add Celebration Extras</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addons.map((addon) => {
                    const checked = selectedAddonIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() =>
                          setSelectedAddonIds((prev) =>
                            prev.includes(addon.id) ? prev.filter((id) => id !== addon.id) : [...prev, addon.id]
                          )
                        }
                        className={`flex items-center gap-3 p-3 rounded-2xl border text-left ${
                          checked ? 'border-[#493329] bg-[#FAF7F2] ring-1 ring-[#493329]' : 'border-[#E8DFD5]'
                        }`}
                      >
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0">
                          <Image src={addon.imageUrl} alt={addon.name} fill className="object-cover" unoptimized />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-[#30251F] truncate">{addon.name}</p>
                          <p className="text-xs font-semibold text-[#493329]">+{formatPrice(addon.price)}</p>
                        </div>
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${checked ? 'bg-[#493329] border-[#493329] text-white' : 'border-[#E8DFD5]'}`}>
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 9 && (
              <div className="space-y-5">
                <h2 className="text-xl font-bold font-serif text-[#30251F]">9. Review Your Bespoke Cake</h2>
                <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD5]">
                  <SummaryContent />
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="flex-1 bg-[#493329] hover:bg-[#30251F] text-[#FAF7F2] py-3.5 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#C5A477]" />
                    <span>Add Custom Cake to Bag • {formatPrice(totalPrice)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDesign}
                    className="px-5 py-3.5 rounded-2xl border border-[#E8DFD5] bg-white hover:bg-[#F0E9DF] text-xs font-bold text-[#30251F] flex items-center justify-center gap-2"
                  >
                    <Bookmark className="w-4 h-4 text-[#C5A477]" />
                    <span>Save Design</span>
                  </button>
                </div>
              </div>
            )}

            {/* Step Navigation Footer */}
            <div className="pt-6 border-t border-[#E8DFD5] flex items-center justify-between">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E8DFD5] text-xs font-semibold disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              {step < 9 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(9, s + 1))}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#493329] text-[#FAF7F2] text-xs font-semibold"
                >
                  <span>Continue</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Sticky Summary (Desktop) */}
          <aside className="hidden lg:block lg:col-span-4 bg-white rounded-3xl border border-[#E8DFD5] p-6 shadow-sm sticky top-24 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8DFD5]">
              <h3 className="font-bold font-serif text-base text-[#30251F]">Live Configuration</h3>
              <span className="text-[10px] font-bold uppercase text-[#477A5B] bg-[#477A5B]/10 px-2 py-0.5 rounded-full">
                100% Eggless
              </span>
            </div>
            <SummaryContent />
            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full bg-[#493329] hover:bg-[#30251F] text-[#FAF7F2] py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#C5A477]" />
              <span>Add to Bag • {formatPrice(totalPrice)}</span>
            </button>
          </aside>
        </div>
      </div>

      {/* Mobile Collapsible Bottom Summary */}
      <div className="lg:hidden fixed bottom-12 inset-x-0 z-30 bg-white border-t border-[#E8DFD5] px-4 py-3 shadow-lg">
        {mobileSummaryOpen && (
          <div className="pb-3 mb-3 border-b border-[#E8DFD5]">
            <SummaryContent />
          </div>
        )}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileSummaryOpen(!mobileSummaryOpen)}
            className="flex items-center gap-1.5 text-left"
          >
            <div>
              <p className="text-[10px] text-[#82756D]">Custom Total</p>
              <p className="text-sm font-bold text-[#30251F]">{formatPrice(totalPrice)}</p>
            </div>
            {mobileSummaryOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={handleAddToCart}
            className="bg-[#493329] text-[#FAF7F2] px-5 py-2.5 rounded-xl text-xs font-bold"
          >
            Add to Bag
          </button>
        </div>
      </div>
    </AppShell>
  );
}
