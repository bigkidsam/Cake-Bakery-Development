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
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { CartItem } from './CakeCustomizerModal';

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
  const deliveryCharge = matchedZone ? matchedZone.deliveryCharge : 0;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const totalAmount = Math.max(0, subtotal + deliveryCharge - discountAmount);

  const handleApplyCoupon = async () => {
    setCouponMsg('');
    if (!couponInput.trim()) return;
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput.trim(), cartSubtotal: subtotal }),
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

    if (!customerName.trim() || customerPhone.replace(/\D/g, '').length < 10 || !address.trim()) {
      setErrorMsg('Please complete recipient name, 10-digit mobile number, and full address.');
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
          address: address.trim(),
          locality,
          pincode,
          slotDate,
          slotWindow,
          paymentMethod,
          couponCode: appliedCoupon?.code || null,
          items,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to place order');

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
        <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-bakery-100 flex items-center justify-between z-10">
          <div>
            <h2 className="text-lg font-bold text-charcoal font-serif">
              Secure Checkout — Anvika Bakers
            </h2>
            <p className="text-xs text-chocolate/80">
              100% Eggless • Fresh Delivery from Gomti Nagar, Lucknow
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 p-1 rounded-full">
            <X className="w-5 h-5" />
          </button>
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

          {/* 1. Customer & Address */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-chocolate" />
              <span>1. Recipient &amp; Delivery Address</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Recipient Full Name *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-bakery-200 text-xs"
              />
              <input
                type="tel"
                required
                maxLength={10}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="10-Digit Mobile (WhatsApp) *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-bakery-200 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <select
                value={locality}
                onChange={(e) => {
                  const val = e.target.value;
                  setLocality(val);
                  const z = zones.find((item) => item.name === val);
                  if (z) setPincode(z.pincodes.split(',')[0].trim());
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-bakery-200 text-xs bg-white font-semibold"
              >
                {(zones.length > 0 ? zones : [{ name: 'Gomti Nagar' }, { name: 'Indira Nagar' }, { name: 'Chinhat' }]).map((z) => (
                  <option key={z.name} value={z.name}>
                    {z.name} {z.deliveryCharge > 0 ? `(+₹${z.deliveryCharge})` : '(Free Delivery)'}
                  </option>
                ))}
              </select>

              <input
                type="text"
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="PIN Code *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-bakery-200 text-xs bg-cream/40 font-semibold"
              />
            </div>

            <textarea
              required
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House/Flat No., Street, Landmark *"
              className="w-full px-3.5 py-2 rounded-xl border border-bakery-200 text-xs"
            />
          </div>

          {/* 2. Delivery Date & Live Capacity Slots */}
          <div className="space-y-3 pt-2 border-t border-bakery-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-chocolate" />
              <span>2. Delivery Date &amp; Slot</span>
            </h3>

            <input
              type="date"
              required
              value={slotDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setSlotDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-bakery-200 text-xs bg-white font-semibold"
            />

            {isDateBlocked ? (
              <p className="text-xs text-red-600 font-semibold">
                This date is blocked for deliveries. Please choose another date.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {slots.map((slot) => {
                  const isSelected = slot.slotWindow === slotWindow;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={slot.isFull}
                      onClick={() => setSlotWindow(slot.slotWindow)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        slot.isFull
                          ? 'opacity-45 bg-gray-100 border-gray-200 cursor-not-allowed'
                          : isSelected
                          ? 'border-chocolate bg-blush/40 text-charcoal ring-1 ring-chocolate'
                          : 'border-bakery-200 bg-white hover:border-rosegold'
                      }`}
                    >
                      <p className="text-xs font-bold">{slot.slotWindow}</p>
                      <p className="text-[10px] font-semibold mt-0.5 text-emerald-700">
                        {slot.isFull ? 'Slot Full' : `${slot.remaining} left`}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Coupon Code */}
          <div className="space-y-2 pt-2 border-t border-bakery-100">
            <label className="text-xs font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-chocolate" />
              <span>3. Apply Coupon (Try WELCOME10 or LUCKNOW100)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="flex-1 px-3.5 py-2 rounded-xl border border-bakery-200 text-xs uppercase font-bold"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2 rounded-xl bg-charcoal text-cream text-xs font-bold hover:bg-chocolate"
              >
                Apply
              </button>
            </div>
            {couponMsg && (
              <p className={`text-xs font-semibold ${appliedCoupon ? 'text-emerald-700' : 'text-red-600'}`}>
                {couponMsg}
              </p>
            )}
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

          {/* Order Summary Breakdown */}
          <div className="p-3.5 bg-cream rounded-2xl border border-bakery-200 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span>Items Subtotal</span>
              <span className="font-semibold">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Charge ({locality})</span>
              <span className="font-semibold">{deliveryCharge === 0 ? 'FREE' : formatPrice(deliveryCharge)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Coupon Discount ({appliedCoupon?.code})</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between pt-1.5 border-t border-bakery-200 text-sm font-black text-charcoal">
              <span>Total Payable (No GST)</span>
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
