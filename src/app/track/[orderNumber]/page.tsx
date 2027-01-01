'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  Clock,
  Truck,
  Package,
  MapPin,
  Calendar,
  MessageCircle,
  Phone,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import BakingChefAnimation from '@/components/ui/BakingChefAnimation';
import CakeLoader from '@/components/ui/CakeLoader';
import DeliveryMapCard from '@/components/ui/DeliveryMapCard';

export default function OrderTrackingPage({
  params,
}: {
  params: { orderNumber: string };
}) {
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelPhone, setCancelPhone] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [complaintOpen, setComplaintOpen] = useState(false);
  const [complaintPhone, setComplaintPhone] = useState('');
  const [issueType, setIssueType] = useState('Damaged Cake in Transit');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submittingComplaint, setSubmittingComplaint] = useState(false);
  const [complaintError, setComplaintError] = useState('');
  const [complaintSuccess, setComplaintSuccess] = useState('');

  const canCancel = Boolean(
    order && ['PENDING', 'ORDER_PLACED', 'ORDER_CONFIRMED'].includes(order.orderStatus)
  );
  const canComplain = Boolean(
    order && ['DELIVERED', 'DISPATCHED'].includes(order.orderStatus)
  );

  const handleUploadProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setComplaintError('');
    setUploadingProof(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setComplaintError(data.error || 'Could not upload photo proof.');
        return;
      }
      if (data.url) setProofUrl(data.url);
    } catch {
      setComplaintError('Network error uploading photo.');
    } finally {
      setUploadingProof(false);
      e.target.value = '';
    }
  };

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setComplaintError('');
    setSubmittingComplaint(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.orderNumber)}/complaint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: complaintPhone,
          issueType,
          description: complaintDesc,
          proofImageUrl: proofUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setComplaintError(data.error || 'Could not submit complaint.');
        return;
      }
      setOrder(data.order);
      setComplaintOpen(false);
      setComplaintSuccess(data.message || 'Complaint & refund request submitted!');
    } catch {
      setComplaintError('Network error while submitting complaint.');
    } finally {
      setSubmittingComplaint(false);
    }
  };

  const handleCancelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setCancelError('');
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.orderNumber)}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cancelPhone, reason: cancelReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCancelError(data.error || 'Could not cancel order.');
        return;
      }
      setOrder(data.order);
      setCancelOpen(false);
      try {
        if (localStorage.getItem('anvika_active_order') === order.orderNumber) {
          localStorage.removeItem('anvika_active_order');
          window.dispatchEvent(new Event('anvika-active-order-updated'));
        }
      } catch {}
    } catch {
      setCancelError('Network error while cancelling order.');
    } finally {
      setCancelling(false);
    }
  };

  useEffect(() => {
    let active = true;
    async function fetchOrder(isInitial = false) {
      try {
        if (isInitial) setLoading(true);
        const res = await fetch(`/api/orders/${params.orderNumber}`, {
          cache: 'no-store',
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Order not found');
        if (!active) return;
        setOrder(data.order);

        try {
          const st = data.order?.orderStatus;
          if (st && st !== 'DELIVERED' && st !== 'CANCELLED') {
            localStorage.setItem('anvika_active_order', data.order.orderNumber);
            window.dispatchEvent(new Event('anvika-active-order-updated'));
          } else if (
            (st === 'DELIVERED' || st === 'CANCELLED') &&
            localStorage.getItem('anvika_active_order') === data.order.orderNumber
          ) {
            localStorage.removeItem('anvika_active_order');
            window.dispatchEvent(new Event('anvika-active-order-updated'));
          }
        } catch {}

        // Fire festive celebration confetti once on initial load
        if (isInitial) {
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#ea5f1f', '#16a34a', '#b87d86', '#ffd700'],
          });
        }
      } catch (err: any) {
        if (isInitial && active) setError(err.message || 'Failed to load order');
      } finally {
        if (isInitial && active) setLoading(false);
      }
    }

    fetchOrder(true);

    // Poll every 5 seconds while tab is visible so KDS updates appear live
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        fetchOrder(false);
      }
    }, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [params.orderNumber]);

  if (loading) {
    return (
      <div className="min-h-screen bg-bakery-50/50 flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-3xl border border-bakery-200 shadow-xl max-w-sm w-full">
          <CakeLoader label={`Locating Order #${params.orderNumber}...`} compact />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-bakery-50/50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl border border-bakery-200 shadow-xl max-w-md w-full text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-xl font-bold text-bakery-950 font-serif">Order Not Found</h2>
          <p className="text-xs text-bakery-700">
            We could not find an order matching #{params.orderNumber}. Please check the number or contact our kitchen.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-bakery-600 text-white px-6 py-2.5 rounded-full text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Bakery Store</span>
          </Link>
        </div>
      </div>
    );
  }

  const STAGE_INDEX_MAP: Record<string, number> = {
    PENDING: 0,
    ORDER_PLACED: 0,
    ORDER_CONFIRMED: 0,
    BAKING: 1,
    DECORATION: 1,
    QUALITY_CHECK: 1,
    READY_FOR_DISPATCH: 1,
    DISPATCHED: 2,
    DELIVERED: 3,
  };

  const STAGE_LABELS: Record<string, string> = {
    PENDING: 'Order Received',
    ORDER_PLACED: 'Order Placed',
    ORDER_CONFIRMED: 'Order Confirmed by Kitchen',
    BAKING: 'Baking in Gomti Nagar',
    DECORATION: 'Decoration in Progress',
    QUALITY_CHECK: 'Final Quality Check',
    READY_FOR_DISPATCH: 'Packed & Ready for Dispatch',
    DISPATCHED: 'Out for Delivery',
    DELIVERED: 'Delivered Fresh',
    CANCELLED: 'Order Cancelled',
  };

  const steps = [
    { key: 'PENDING', label: 'Order Received', icon: Clock },
    { key: 'BAKING', label: 'Baking & Crafting', icon: Package },
    { key: 'DISPATCHED', label: 'Out for Delivery', icon: Truck },
    { key: 'DELIVERED', label: 'Delivered Fresh', icon: CheckCircle },
  ];

  const currentIndex = STAGE_INDEX_MAP[order.orderStatus] ?? -1;
  const currentStageText =
    STAGE_LABELS[order.orderStatus] || order.orderStatus.replace(/_/g, ' ');

  // Pre-fill WhatsApp message
  const whatsappText = encodeURIComponent(
    `Hello Anvika Bakers, I am inquiring about my Order #${order.orderNumber} (${order.items?.[0]?.productName || 'Cake'}) scheduled for ${order.slotDate} (${order.slotWindow}).`
  );

  return (
    <div className="min-h-screen bg-bakery-50/40 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-bakery-700 hover:text-bakery-950 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Storefront</span>
        </Link>

        {/* Order Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white p-6 sm:p-8 rounded-3xl border border-bakery-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="bg-[#4D081D] rounded-2xl p-1.5 shrink-0 hidden sm:block">
              <BakingChefAnimation size="sm" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-bakery-600 bg-bakery-100 px-3 py-1 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Order Confirmed</span>
                </span>
                <span className="veg-indicator bg-white">
                  <span className="veg-indicator-dot" />
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black font-serif text-bakery-950 mt-2">
                Order #{order.orderNumber}
              </h1>
              <p className="text-xs text-bakery-700 mt-1">
                Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
              </p>
            </div>
          </div>

          {/* Gojek-style Circular Green Call & Chat Buttons with Red Notification Badge */}
          <div className="flex items-center gap-3 self-end sm:self-center">
            <a
              href="tel:+919876543210"
              aria-label="Call kitchen"
              title="Call Anvika Bakers Kitchen"
              className="w-11 h-11 rounded-full bg-[#15803D] hover:bg-[#166534] text-white flex items-center justify-center shadow-md transition-transform active:scale-95"
            >
              <Phone className="w-5 h-5" />
            </a>

            <motion.a
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.03 }}
              href={`https://wa.me/919876543210?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with kitchen on WhatsApp"
              title="Chat with Kitchen (1 update)"
              className="relative w-11 h-11 rounded-full bg-[#15803D] hover:bg-[#166534] text-white flex items-center justify-center shadow-md transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                1
              </span>
            </motion.a>
          </div>
        </motion.div>

        {/* DoorDash-style Live Delivery Route Map with Pins */}
        <DeliveryMapCard
          customerName={order.customerName || 'You'}
          locality={order.locality || 'Gomti Nagar'}
          stageIdx={currentIndex}
          assignedFleet={order.assignedFleet}
          riderName={order.riderName}
          riderPhone={order.riderPhone}
          trackingUrl={order.trackingUrl}
        />

        {/* Visual Progress Timeline with Animated Delivery Milestone */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white p-6 sm:p-8 rounded-3xl border border-bakery-200 shadow-sm space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-bakery-900">
                Live Preparation &amp; Delivery Progress
              </h2>
              <p className="text-xs font-semibold text-bakery-600 mt-0.5">
                Current Kitchen Status: {currentStageText}
              </p>
            </div>
            <span className="text-xs font-bold text-bakery-600 bg-bakery-50 px-2.5 py-1 rounded-full border border-bakery-200">
              {order.slotWindow}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isDone = currentIndex >= idx;
              const isCurrent = currentIndex === idx;

              return (
                <div
                  key={step.key}
                  className={`p-3.5 sm:p-4 rounded-2xl border text-center flex flex-col items-center justify-center space-y-2 transition-all ${
                    isCurrent
                      ? 'border-bakery-600 bg-bakery-50 text-bakery-950 ring-2 ring-bakery-500 shadow-sm'
                      : isDone
                      ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900'
                      : 'border-gray-200 bg-gray-50/50 text-gray-400'
                  }`}
                >
                  <motion.div
                    animate={isCurrent ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      isCurrent
                        ? 'bg-bakery-600 text-white'
                        : isDone
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </motion.div>
                  <p className="text-xs font-bold">{step.label}</p>
                </div>
              );
            })}
          </div>

          {/* Rider Details (If Dispatched) */}
          {order.orderStatus === 'DISPATCHED' && order.riderName && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 bg-bakery-50 border border-bakery-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-bakery-600 text-white flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-bakery-950">
                    Assigned Fleet: {order.assignedFleet || 'Hyper-local Delivery Partner'}
                  </p>
                  <p className="text-xs text-bakery-700">
                    Driver: {order.riderName} {order.riderPhone && `(${order.riderPhone})`}
                  </p>
                </div>
              </div>
              {order.trackingUrl && (
                <a
                  href={order.trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-bakery-600 underline"
                >
                  View Live Map Tracking
                </a>
              )}
            </motion.div>
          )}
        </motion.div>

        {/* Order Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Items & Customizations */}
          <div className="bg-white p-6 rounded-3xl border border-bakery-200 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-bakery-900">
              Cake Items &amp; Customizations
            </h3>

            <div className="space-y-4">
              {order.items?.map((item: any) => (
                <div key={item.id} className="space-y-1.5 pb-3 border-b border-bakery-100 last:border-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-bold text-bakery-950 font-serif">
                        {item.productName}
                      </p>
                      <p className="text-xs text-bakery-600 font-semibold">
                        Weight: {item.weight} • Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-bakery-900 font-sans">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </div>

                  {item.addonsJson && (
                    <div className="text-[11px] text-bakery-600 bg-bakery-50/70 p-2 rounded-xl">
                      <span className="font-semibold">Add-ons:</span>{' '}
                      {JSON.parse(item.addonsJson).map((a: any) => a.name).join(', ')}
                    </div>
                  )}
                </div>
              ))}

              {order.cakeMessage && (
                <div className="p-3 bg-roseGold-50 border border-roseGold-200 rounded-2xl">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-roseGold-900 mb-1">
                    Message Piped on Cake:
                  </p>
                  <p className="text-sm font-serif italic text-roseGold-950 font-bold">
                    &ldquo;{order.cakeMessage}&rdquo;
                  </p>
                </div>
              )}

              {order.photoUrl && (
                <div className="p-3 bg-bakery-50 border border-bakery-200 rounded-2xl flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-bakery-300 shrink-0">
                    <Image
                      src={order.photoUrl}
                      alt="Photo Cake Print"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-bakery-950">Edible Photo Cake Print</p>
                    <p className="text-[10px] text-bakery-600">Attached for kitchen printing</p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-bakery-100 flex justify-between items-center text-sm font-bold">
              <span>Total Paid:</span>
              <span className="text-lg text-bakery-950 font-sans">
                {formatPrice(order.totalAmount)} ({order.paymentMethod})
              </span>
            </div>

            {canCancel && (
              <div className="pt-3 border-t border-bakery-100">
                {!cancelOpen ? (
                  <button
                    type="button"
                    onClick={() => setCancelOpen(true)}
                    className="w-full py-2.5 rounded-xl border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-700 text-xs font-bold transition cursor-pointer"
                  >
                    Cancel Order
                  </button>
                ) : (
                  <form onSubmit={handleCancelOrder} className="p-3.5 rounded-2xl bg-red-50/70 border border-red-200 space-y-2.5">
                    <p className="text-xs font-bold text-red-900">
                      Cancel Order #{order.orderNumber}
                    </p>
                    {cancelError && (
                      <p className="text-[11px] font-semibold text-red-700">{cancelError}</p>
                    )}
                    <input
                      type="tel"
                      maxLength={10}
                      required
                      value={cancelPhone}
                      onChange={(e) => setCancelPhone(e.target.value)}
                      placeholder="Confirm 10-digit order mobile number"
                      className="w-full px-3 py-2 rounded-xl border border-red-200 bg-white text-xs focus:outline-none"
                    />
                    <input
                      type="text"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Reason for cancellation (optional)"
                      className="w-full px-3 py-2 rounded-xl border border-red-200 bg-white text-xs focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={cancelling}
                        className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
                      >
                        {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCancelOpen(false);
                          setCancelError('');
                        }}
                        className="px-4 py-2 rounded-xl bg-white border border-neutral-200 text-xs font-semibold text-neutral-700 cursor-pointer"
                      >
                        Keep Order
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {canComplain && (
              <div className="pt-3 border-t border-bakery-100 space-y-2.5">
                {complaintSuccess && (
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                    {complaintSuccess}
                  </div>
                )}

                {!complaintOpen ? (
                  <button
                    type="button"
                    onClick={() => setComplaintOpen(true)}
                    className="w-full py-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold transition cursor-pointer"
                  >
                    Report Issue / Request Refund
                  </button>
                ) : (
                  <form onSubmit={handleSubmitComplaint} className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-amber-950">
                        Report Issue / Refund (#{order.orderNumber})
                      </p>
                      <Link href="/refund-policy" className="text-[11px] font-semibold underline text-amber-900">
                        Refund Policy
                      </Link>
                    </div>
                    {complaintError && (
                      <p className="text-[11px] font-semibold text-red-700">{complaintError}</p>
                    )}
                    <select
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs font-medium focus:outline-none"
                    >
                      <option value="Damaged Cake in Transit">Damaged Cake in Transit</option>
                      <option value="Wrong Cake / Flavor Delivered">Wrong Cake / Flavor Delivered</option>
                      <option value="Missing Add-on / Candles">Missing Add-on / Candles</option>
                      <option value="Quality / Freshness Issue">Quality / Freshness Issue</option>
                    </select>
                    <input
                      type="tel"
                      maxLength={10}
                      required
                      value={complaintPhone}
                      onChange={(e) => setComplaintPhone(e.target.value)}
                      placeholder="Confirm 10-digit order mobile number"
                      className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      required
                      minLength={10}
                      value={complaintDesc}
                      onChange={(e) => setComplaintDesc(e.target.value)}
                      placeholder="Describe the issue (e.g. icing melted on delivery)..."
                      className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-[11px] font-bold text-amber-900 cursor-pointer">
                        <span>{uploadingProof ? 'Uploading...' : proofUrl ? '✓ Photo Uploaded (Change)' : 'Upload Photo Proof'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          onChange={handleUploadProof}
                          disabled={uploadingProof}
                          className="hidden"
                        />
                      </label>
                      {proofUrl && (
                        <a href={proofUrl} target="_blank" rel="noopener noreferrer" className="text-[11px] underline text-amber-900 font-semibold">
                          Preview
                        </a>
                      )}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={submittingComplaint || uploadingProof}
                        className="flex-1 py-2 rounded-xl bg-[#111111] hover:bg-black text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
                      >
                        {submittingComplaint ? 'Submitting...' : 'Submit Refund Request'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setComplaintOpen(false);
                          setComplaintError('');
                        }}
                        className="px-4 py-2 rounded-xl bg-white border border-neutral-200 text-xs font-semibold text-neutral-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Delivery Slot & Address */}
          <div className="bg-white p-6 rounded-3xl border border-bakery-200 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-bakery-900">
              Delivery Logistics (Lucknow)
            </h3>

            <div className="space-y-3 text-xs text-bakery-800">
              <div className="p-3.5 bg-bakery-50 rounded-2xl border border-bakery-200 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-bakery-950">
                  <Calendar className="w-4 h-4 text-bakery-600" />
                  <span>Scheduled Date &amp; Slot:</span>
                </div>
                <p className="text-sm font-semibold text-bakery-900 pl-5">
                  {order.slotDate} • {order.slotWindow}
                </p>
              </div>

              <div className="p-3.5 bg-bakery-50 rounded-2xl border border-bakery-200 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-bakery-950">
                  <MapPin className="w-4 h-4 text-bakery-600" />
                  <span>Delivery Address:</span>
                </div>
                <p className="pl-5 leading-relaxed">
                  <strong className="text-bakery-950">{order.customerName}</strong> ({order.customerPhone})<br />
                  {order.address}<br />
                  {order.locality}, Lucknow - {order.pincode}
                </p>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-emerald-800 text-[11px]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Payment Mode: {order.paymentMethod} • Status: {order.paymentStatus}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
