import React from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { ShieldCheck, Clock, Camera, RefreshCw, Phone } from 'lucide-react';

export default function RefundPolicyPage() {
  return (
    <AppShell>
      <div className="max-w-3xl mx-auto px-4 py-14 space-y-6">
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#75102E]">
            Anvika Bakers • Gomti Nagar, Lucknow
          </p>
          <h1 className="text-3xl font-black font-serif text-[#111111]">
            Cancellation &amp; Refund Policy
          </h1>
          <p className="text-xs text-neutral-600">
            Transparent, customer-first guidelines for order cancellations, damaged deliveries, and refunds.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-neutral-200 shadow-sm space-y-6 text-xs sm:text-[13px] leading-relaxed text-neutral-700">
          <div className="flex gap-3.5 items-start">
            <Clock className="w-5 h-5 text-[#75102E] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-bold text-sm text-[#111111]">1. Pre-Baking Order Cancellation</h2>
              <p>
                Because our cakes are 100% eggless and baked fresh to order, you can cancel directly from your{' '}
                <Link href="/track" className="font-semibold underline text-[#111111]">
                  Live Order Tracking
                </Link>{' '}
                page while the order status is <strong>Order Placed</strong> or <strong>Order Confirmed</strong> (up to{' '}
                <strong>4 hours</strong> before your chosen delivery slot).
              </p>
              <p>
                Once your cake enters <strong>Baking</strong>, <strong>Decoration</strong>, or{' '}
                <strong>Edible Photo Printing</strong>, online cancellation is locked. For urgent changes, please call our Gomti Nagar kitchen at{' '}
                <strong>+91 98765 43210</strong>.
              </p>
            </div>
          </div>

          <div className="flex gap-3.5 items-start border-t border-neutral-100 pt-5">
            <Camera className="w-5 h-5 text-[#75102E] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-bold text-sm text-[#111111]">
                2. Damaged, Wrong, or Missing Item Complaints (Post-Delivery)
              </h2>
              <p>
                If your cake arrives damaged in transit, melted, wrong flavor/design, or missing an add-on, please raise a{' '}
                <strong>Report Issue / Request Refund</strong> ticket on your{' '}
                <Link href="/track" className="font-semibold underline text-[#111111]">
                  Order Tracking
                </Link>{' '}
                page within <strong>2 hours of delivery</strong> along with a clear <strong>photo proof</strong> of the cake and packaging.
              </p>
              <p>
                After verification, we offer either an immediate <strong>free replacement</strong> or a{' '}
                <strong>100% refund</strong> depending on your preference.
              </p>
            </div>
          </div>

          <div className="flex gap-3.5 items-start border-t border-neutral-100 pt-5">
            <RefreshCw className="w-5 h-5 text-[#0F6E2E] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-bold text-sm text-[#111111]">3. Refund Timeline &amp; Method</h2>
              <p>
                • <strong>Online / UPI / Card Payments:</strong> Approved refunds are credited back to your original payment method within{' '}
                <strong>5–7 business days</strong>, with an email confirmation sent to your registered email.
              </p>
              <p>
                • <strong>Cash on Delivery (COD):</strong> Refunds for approved post-delivery complaints are transferred via UPI within{' '}
                <strong>24–48 hours</strong>.
              </p>
            </div>
          </div>

          <div className="flex gap-3.5 items-start border-t border-neutral-100 pt-5">
            <ShieldCheck className="w-5 h-5 text-[#0F6E2E] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-bold text-sm text-[#111111]">4. Privacy of Complaint Photos &amp; Order Data</h2>
              <p>
                Uploaded complaint photos and contact details are used strictly to verify quality issues and process refunds, in accordance with our{' '}
                <Link href="/privacy-policy" className="font-semibold underline text-[#111111]">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="bg-[#FAF7F2] border border-[#EADBC8] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[#30251F]">
              <Phone className="w-4 h-4 text-[#75102E] shrink-0" />
              <span>Need immediate help with an order? Call <strong>+91 98765 43210</strong> or email <strong>hello@anvikabakers.in</strong></span>
            </div>
            <Link
              href="/track"
              className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-bold shrink-0"
            >
              Track / Report Order
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
