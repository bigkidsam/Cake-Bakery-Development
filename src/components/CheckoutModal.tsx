'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  X,
  MapPin,
  Clock,
  CreditCard,
  Banknote,
  AlertCircle,
  QrCode,
  ArrowRight,
  Tag,
  CheckCircle2,
  Lock,
  Check,
  Trophy,
  HelpCircle,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { CartItem } from './CakeCustomizerModal';
import DeliveryDatePicker from './ui/DeliveryDatePicker';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onOrderSuccess: () => void;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  items,
  onOrderSuccess,
}: CheckoutModalProps) {
  const router = useRouter();
  const { fulfillmentMode, setFulfillmentMode } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');
  const [locality, setLocality] = useState('Gomti Nagar');
  const [pincode, setPincode] = useState('226010');
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);

  const [zones, setZones] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);
  const [isDateBlocked, setIsDateBlocked] = useState(false);

  const [slotDate, setSlotDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [slotWindow, setSlotWindow] = useState('10:00 AM - 1:00 PM');
  const [paymentMethod, setPaymentMethod] = useState<'PAYTM_UPI' | 'COD'>('COD');

  // Coupon states
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [paytmNotice, setPaytmNotice] = useState('');
  const [activeTooltip, setActiveTooltip] = useState<'delivery' | 'tax' | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/delivery/zones')
      .then((r) => r.json())
      .then((d) => {
        if (d.zones?.length) setZones(d.zones);
      })
      .catch(() => {});

    fetch('/api/customer/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.customer) {
          setCustomerName((prev) => prev || d.customer.fullName);
          setCustomerPhone((prev) => prev || d.customer.phone);
          setCustomerEmail((prev) => prev || d.customer.email);
          if (d.customer.addresses?.length) {
            setSavedAddresses(d.customer.addresses);
            const def = d.customer.addresses.find((a: any) => a.isDefault) || d.customer.addresses[0];
            if (def && !address) {
              setAddress(`${def.houseNumber}, ${def.street}${def.landmark ? `, Near ${def.landmark}` : ''}`);
              setLocality(def.area);
              setPincode(def.pincode);
            }
          }
        }
      })
      .catch(() => {});
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !slotDate) return;
    fetch(`/api/slots?date=${slotDate}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.slots) {
          setSlots(d.slots);
          setIsDateBlocked(Boolean(d.isDateBlocked));
          const firstAvail = d.slots.find((s: any) => !s.isFull);
          if (firstAvail) setSlotWindow(firstAvail.slotWindow);
        }
      })
      .catch(() => {});
  }, [isOpen, slotDate]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, i) => sum + i.totalPrice, 0);
  const matchedZone = zones.find((z) => z.name === locality);
  const deliveryCharge = fulfillmentMode === 'pickup' ? 0 : matchedZone ? matchedZone.deliveryCharge : 0;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const totalAmount = Math.max(0, subtotal + deliveryCharge - discountAmount);

  const handleApplyCoupon = async (codeOverride?: string) => {
    setCouponMsg('');
    const codeToUse = (codeOverride ?? couponInput).trim().toUpperCase();
    if (!codeToUse) return;
    if (codeOverride) setCouponInput(codeToUse);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeToUse, cartSubtotal: subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCoupon(null);
        setCouponMsg(data.error || 'Invalid coupon');
      } else {
        setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount });
        setCouponMsg(data.message);
      }
    } catch {
      setCouponMsg('Could not validate coupon.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setPaytmNotice('');

    if (isDateBlocked) {
      setErrorMsg('Selected date is closed for deliveries. Please pick another date.');
      return;
    }

    const isPickup = fulfillmentMode === 'pickup';
    if (!customerName.trim() || customerPhone.replace(/\D/g, '').length < 10 || (!isPickup && !address.trim())) {
      setErrorMsg(
        isPickup
          ? 'Please enter recipient name and 10-digit mobile number.'
          : 'Please complete recipient name, 10-digit mobile number, and full address.'
      );
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          address: isPickup ? 'Self-Pickup at Anvika Bakers Kitchen, Gomti Nagar' : address.trim(),
          locality: isPickup ? 'Gomti Nagar' : locality,
          pincode: isPickup ? '226010' : pincode,
          slotDate,
          slotWindow,
          paymentMethod,
          couponCode: appliedCoupon?.code || null,
          items,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.details ? `${data.error}: ${data.details}` : data.error || 'Failed to place order'
        );
      }

      if (data.order?.orderNumber) {
        try {
          localStorage.setItem('anvika_active_order', data.order.orderNumber);
          window.dispatchEvent(new Event('anvika-active-order-updated'));
        } catch {}
      }

      // If Paytm UPI selected, check server-side gateway configuration honestly
      if (paymentMethod === 'PAYTM_UPI') {
        const payRes = await fetch('/api/payments/paytm/initiate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderNumber: data.order.orderNumber }),
        });
        const payData = await payRes.json();
        if (!payRes.ok || !payData.configured) {
          setPaytmNotice(
            `Order #${data.order.orderNumber} saved as Payment Pending. ${payData.message || 'Paytm keys pending configuration.'}`
          );
          onOrderSuccess();
          setTimeout(() => {
            onClose();
            router.push(`/track/${data.order.orderNumber}`);
          }, 2200);
          return;
        }
      }

      onOrderSuccess();
      onClose();
      router.push(`/track/${data.order.orderNumber}`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error processing order');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl relative border border-bakery-200 flex flex-col">
        <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 pt-4 pb-3 border-b border-neutral-200 z-10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-[#111111]">
                ANVIKA BAKERS
              </span>
              <span className="text-neutral-300">|</span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600">
                <Lock className="w-3.5 h-3.5" />
                Secure checkout
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close checkout"
              className="text-neutral-400 hover:text-[#111111] p-1 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-[11px] font-semibold">
            <div className="space-y-1">
              <span className="text-[#111111]">1. Delivery</span>
              <div className="h-0.5 bg-[#111111] rounded-full" />
            </div>
            <div className="space-y-1">
              <span className="text-neutral-500">2. Schedule</span>
              <div className="h-0.5 bg-neutral-200 rounded-full" />
            </div>
            <div className="space-y-1">
              <span className="text-neutral-500">3. Payment</span>
              <div className="h-0.5 bg-neutral-200 rounded-full" />
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {paytmNotice && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs font-medium">
              {paytmNotice}
            </div>
          )}

          {/* Saved Address Quick Selector */}
          {savedAddresses.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-chocolate">
                Quick-Fill Saved Address:
              </label>
              <div className="flex flex-wrap gap-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      setCustomerName(addr.fullName);
                      setCustomerPhone(addr.phone);
                      setAddress(`${addr.houseNumber}, ${addr.street}${addr.landmark ? `, Near ${addr.landmark}` : ''}`);
                      setLocality(addr.area);
                      setPincode(addr.pincode);
                    }}
                    className="text-xs bg-cream hover:bg-blush/50 border border-bakery-200 px-3 py-1.5 rounded-xl font-semibold text-charcoal"
                  >
                    {addr.addressType}: {addr.area} ({addr.pincode})
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 1. Customer & Address (Farfetch-style Text Fields with Validation Checkmarks) */}
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-[#111111]">
                  {fulfillmentMode === 'pickup' ? 'Self-Pickup Details' : 'Add your delivery address'}
                </h3>
                <p className="text-[11px] text-neutral-500 mt-0.5">* Required fields</p>
              </div>

              <div className="bg-[#EDEDED] p-1 rounded-full grid grid-cols-2 w-40">
                {(['delivery', 'pickup'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setFulfillmentMode(m)}
                    className={`py-1 rounded-full text-xs font-semibold capitalize transition-all ${
                      fulfillmentMode === m ? 'bg-[#111111] text-white shadow-sm' : 'text-[#111111]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-medium text-[#111111] block mb-1">
                  Recipient full name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Priya Verma"
                    className="w-full h-11 px-3.5 pr-9 rounded-lg border border-neutral-300 focus:border-[#111111] text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none transition-colors"
                  />
                  {customerName.trim().length >= 2 && (
                    <Check className="w-4 h-4 text-[#0F766E] stroke-[2.5] absolute right-3 top-1/2 -translate-y-1/2" />
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#111111] block mb-1">
                  Mobile number (WhatsApp) *
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full h-11 px-3.5 pr-9 rounded-lg border border-neutral-300 focus:border-[#111111] text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none transition-colors"
                  />
                  {/^\d{10}$/.test(customerPhone.trim()) && (
                    <Check className="w-4 h-4 text-[#0F766E] stroke-[2.5] absolute right-3 top-1/2 -translate-y-1/2" />
                  )}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#111111] block mb-1">
                  Email address (for receipt &amp; delivery updates)
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="e.g. name@gmail.com"
                    className="w-full h-11 px-3.5 pr-9 rounded-lg border border-neutral-300 focus:border-[#111111] text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none transition-colors"
                  />
                  {customerEmail.includes('@') && customerEmail.includes('.') && (
                    <Check className="w-4 h-4 text-[#0F766E] stroke-[2.5] absolute right-3 top-1/2 -translate-y-1/2" />
                  )}
                </div>
              </div>
            </div>

            {fulfillmentMode === 'pickup' ? (
              <div className="p-4 rounded-2xl bg-[#EAF6EE] border border-[#BBF7D0] text-xs space-y-1">
                <p className="font-bold text-[#15803D]">Self-Pickup at Anvika Bakers Kitchen</p>
                <p className="text-neutral-700">Gomti Nagar, Lucknow - 226010 • Free pickup in your selected slot</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-xs font-medium text-[#111111] block mb-1">
                      Locality / Delivery area *
                    </label>
                    <select
                      value={locality}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLocality(val);
                        const z = zones.find((item) => item.name === val);
                        if (z) setPincode(z.pincodes.split(',')[0].trim());
                      }}
                      className="w-full h-11 px-3.5 rounded-lg border border-neutral-300 focus:border-[#111111] text-sm bg-white font-medium text-[#111111] focus:outline-none"
                    >
                      {(zones.length > 0 ? zones : [{ name: 'Gomti Nagar' }, { name: 'Indira Nagar' }, { name: 'Chinhat' }]).map((z) => (
                        <option key={z.name} value={z.name}>
                          {z.name} {z.deliveryCharge > 0 ? `(+₹${z.deliveryCharge})` : '(Free Delivery)'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-[#111111] block mb-1">
                      Lucknow PIN code *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="226010"
                        className="w-full h-11 px-3.5 pr-9 rounded-lg border border-neutral-300 focus:border-[#111111] text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none transition-colors"
                      />
                      {/^\d{6}$/.test(pincode.trim()) && (
                        <Check className="w-4 h-4 text-[#0F766E] stroke-[2.5] absolute right-3 top-1/2 -translate-y-1/2" />
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#111111] block mb-1">
                    Address *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Start typing house/flat no., street, landmark"
                      className="w-full h-11 px-3.5 pr-9 rounded-lg border border-neutral-300 focus:border-[#111111] text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none transition-colors"
                    />
                    {address.trim().length >= 6 && (
                      <Check className="w-4 h-4 text-[#0F766E] stroke-[2.5] absolute right-3 top-1/2 -translate-y-1/2" />
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* 2. Delivery Date & Live Capacity Slots */}
          <div className="space-y-3 pt-2 border-t border-bakery-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-chocolate" />
              <span>2. Schedule Delivery Date &amp; Slot</span>
            </h3>

            <DeliveryDatePicker
              slotDate={slotDate}
              onDateChange={setSlotDate}
              slotWindow={slotWindow}
              onSlotChange={setSlotWindow}
              slots={slots}
              isDateBlocked={isDateBlocked}
            />
          </div>

          {/* 3. Gojek-style Vouchers & Promo Code */}
          <div className="space-y-3 pt-2 border-t border-neutral-100">
            <label className="text-xs font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-[#15803D]" />
              <span>3. Vouchers &amp; Promo Code</span>
            </label>

            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Have a promo code? Enter it here..."
                className="flex-1 h-10 px-4 rounded-full border border-neutral-200 bg-neutral-50 text-xs uppercase font-bold focus:outline-none focus:border-[#111111]"
              />
              <button
                type="button"
                onClick={() => handleApplyCoupon()}
                className="px-5 h-10 rounded-full bg-[#111111] text-white text-xs font-bold hover:bg-black"
              >
                Apply
              </button>
            </div>

            {couponMsg && (
              <p className={`text-xs font-semibold ${appliedCoupon ? 'text-[#15803D]' : 'text-red-600'}`}>
                {couponMsg}
              </p>
            )}

            {/* Gojek-style Voucher Cards with Most Saving Badge */}
            <div className="space-y-2.5 pt-1">
              {[
                {
                  code: 'WELCOME10',
                  title: '10% off (up to ₹150)',
                  sub: 'Min. order ₹499',
                  best: true,
                  tags: ['Delivery', 'Pickup'],
                },
                {
                  code: 'LUCKNOW100',
                  title: '₹100 instant discount',
                  sub: 'Min. order ₹899',
                  best: false,
                  tags: ['Lucknow', '3-hr slot'],
                },
              ].map((v) => {
                const isApplied = appliedCoupon?.code === v.code;
                return (
                  <div
                    key={v.code}
                    className={`relative rounded-2xl border p-4 transition-all ${
                      isApplied
                        ? 'border-[#15803D] bg-[#F2FBF5]'
                        : 'border-neutral-200 bg-white'
                    }`}
                  >
                    {v.best && (
                      <span className="absolute -top-2.5 right-3 inline-flex items-center gap-1 bg-[#15803D] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
                        <Trophy className="w-3 h-3" />
                        <span>Most saving</span>
                      </span>
                    )}

                    <div className="flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold text-[#111111]">{v.title}</p>
                        <p className="text-xs font-semibold text-[#15803D]">
                          Code: {v.code} • {v.sub}
                        </p>
                      </div>

                      {isApplied ? (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedCoupon(null);
                            setCouponMsg('');
                          }}
                          className="px-4 py-1.5 rounded-full border border-[#B91C1C] text-[#B91C1C] hover:bg-red-50 text-xs font-bold shrink-0"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleApplyCoupon(v.code)}
                          className="px-4 py-1.5 rounded-full border border-[#15803D] text-[#15803D] hover:bg-[#EAF6EE] text-xs font-bold shrink-0"
                        >
                          Apply
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-dashed border-neutral-200">
                      {v.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-md bg-[#F2FBF5] border border-[#D1FAE5] text-[10px] font-semibold text-[#15803D]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Payment Mode */}
          <div className="space-y-2.5 pt-2 border-t border-bakery-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-chocolate" />
              <span>4. Payment Method</span>
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`p-3 rounded-2xl border flex items-center gap-2.5 text-left ${
                  paymentMethod === 'COD'
                    ? 'border-chocolate bg-blush/40 ring-1 ring-chocolate'
                    : 'border-bakery-200 bg-white'
                }`}
              >
                <Banknote className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <p className="text-xs font-bold">Cash on Delivery</p>
                  <p className="text-[10px] text-gray-500">Pay via Cash/UPI at door</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('PAYTM_UPI')}
                className={`p-3 rounded-2xl border flex items-center gap-2.5 text-left ${
                  paymentMethod === 'PAYTM_UPI'
                    ? 'border-chocolate bg-blush/40 ring-1 ring-chocolate'
                    : 'border-bakery-200 bg-white'
                }`}
              >
                <QrCode className="w-5 h-5 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold">Paytm / UPI Gateway</p>
                  <p className="text-[10px] text-gray-500">GPay, PhonePe, Paytm</p>
                </div>
              </button>
            </div>
          </div>

          {/* Order Summary Breakdown with Shop-style Tooltips */}
          <div className="p-4 bg-[#F7F7F9] rounded-2xl border border-neutral-200/80 space-y-2 text-xs">
            <div className="flex justify-between text-neutral-700">
              <span>Items Subtotal</span>
              <span className="font-semibold text-[#111111]">{formatPrice(subtotal)}</span>
            </div>

            <div className="flex justify-between items-center text-neutral-700">
              <div className="relative inline-flex items-center gap-1.5">
                <span>{fulfillmentMode === 'pickup' ? 'Self-Pickup (Gomti Nagar)' : `Delivery (${locality})`}</span>
                <button
                  type="button"
                  onClick={() => setActiveTooltip((t) => (t === 'delivery' ? null : 'delivery'))}
                  onMouseEnter={() => setActiveTooltip('delivery')}
                  onMouseLeave={() => setActiveTooltip(null)}
                  aria-label="Delivery fee details"
                  className="text-neutral-500 hover:text-[#111111]"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
                {activeTooltip === 'delivery' && (
                  <div
                    role="tooltip"
                    className="absolute bottom-full left-0 mb-2 z-30 w-56 bg-[#1F1F24] text-white text-[11px] leading-relaxed rounded-2xl p-3 shadow-2xl"
                  >
                    Free delivery in Gomti Nagar; ₹30–₹50 for Indira Nagar &amp; Chinhat 3-hr slots.
                    <div className="absolute -bottom-1 left-4 w-2.5 h-2.5 rotate-45 bg-[#1F1F24]" />
                  </div>
                )}
              </div>
              <span className="font-semibold text-[#111111]">
                {deliveryCharge === 0 ? 'FREE' : formatPrice(deliveryCharge)}
              </span>
            </div>

            <div className="flex justify-between items-center text-neutral-700">
              <div className="relative inline-flex items-center gap-1.5">
                <span>Estimated taxes</span>
                <button
                  type="button"
                  onClick={() => setActiveTooltip((t) => (t === 'tax' ? null : 'tax'))}
                  onMouseEnter={() => setActiveTooltip('tax')}
                  onMouseLeave={() => setActiveTooltip(null)}
                  aria-label="Tax details"
                  className="text-neutral-500 hover:text-[#111111]"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
                {activeTooltip === 'tax' && (
                  <div
                    role="tooltip"
                    className="absolute bottom-full left-0 mb-2 z-30 w-56 bg-[#1F1F24] text-white text-[11px] leading-relaxed rounded-2xl p-3 shadow-2xl"
                  >
                    The final total includes all ingredients &amp; packaging—0% extra GST charged.
                    <div className="absolute -bottom-1 left-4 w-2.5 h-2.5 rotate-45 bg-[#1F1F24]" />
                  </div>
                )}
              </div>
              <span className="font-semibold text-[#111111]">₹0 (No GST)</span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-[#15803D] font-bold">
                <span>Coupon Discount ({appliedCoupon?.code})</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between pt-2 border-t border-neutral-200 text-sm font-black text-[#111111]">
              <span>Total</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isDateBlocked}
            className="w-full bg-chocolate hover:bg-bakery-800 disabled:opacity-50 text-cream py-3.5 px-6 rounded-2xl font-bold text-sm shadow-lg flex items-center justify-center gap-2"
          >
            <span>{isSubmitting ? 'Placing Order...' : `Confirm Order • ${formatPrice(totalAmount)}`}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
