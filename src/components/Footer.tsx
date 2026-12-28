import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Phone, MapPin, ShieldCheck, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#F3F4F6] text-[#111111] border-t border-neutral-200 mt-20 pb-16 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border border-neutral-300 bg-white shadow-sm shrink-0">
                <Image
                  src="/images/anvika-logo.jpg"
                  alt="Anvika Bakers Logo"
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <span className="text-xl font-bold font-serif">Anvika Bakers</span>
              <span className="veg-indicator bg-white">
                <span className="veg-indicator-dot" />
              </span>
            </div>
            <p className="text-neutral-600 text-xs leading-relaxed">
              Modern luxury 100% pure vegetarian &amp; eggless patisserie in Gomti Nagar, Lucknow. Handcrafted fresh daily for meaningful celebrations.
            </p>
            <div className="flex items-center gap-2 text-[#15803D] text-xs font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Certified 100% Eggless Facility</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-4">
              Patisserie
            </h4>
            <ul className="space-y-2.5 text-xs text-neutral-600">
              <li><Link href="/shop" className="hover:text-[#111111]">Shop All Cakes</Link></li>
              <li><Link href="/custom-cakes" className="hover:text-[#111111]">Custom Cake Studio</Link></li>
              <li><Link href="/shop?category=bento" className="hover:text-[#111111]">Bento &amp; Jar Cakes</Link></li>
              <li><Link href="/shop?category=wedding" className="hover:text-[#111111]">Wedding Collection</Link></li>
              <li><Link href="/track" className="hover:text-[#111111]">Track Your Order</Link></li>
              <li><Link href="/about" className="hover:text-[#111111]">About Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-4">
              Client Care
            </h4>
            <ul className="space-y-2.5 text-xs text-neutral-600">
              <li><Link href="/delivery-info" className="hover:text-[#111111]">Lucknow Delivery Zones</Link></li>
              <li><Link href="/faq" className="hover:text-[#111111]">Frequently Asked Questions</Link></li>
              <li><Link href="/refund-policy" className="hover:text-[#111111]">Cancellation &amp; Refund Policy</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-[#111111]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#111111]">Terms &amp; Conditions</Link></li>
              <li><Link href="/contact" className="hover:text-[#111111]">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-4">
              Gomti Nagar Kitchen
            </h4>
            <div className="space-y-2.5 text-xs text-neutral-600">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" />
                <span>Gomti Nagar, Lucknow, Uttar Pradesh - 226010</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#E11D48]" />
                <span>+91 98765 43210</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#E11D48]" />
                <span>hello@anvikabakers.in</span>
              </p>
              <div className="pt-3 flex gap-4">
                <Link href="/admin/login" className="text-[11px] font-semibold text-[#111111] hover:text-[#E11D48] underline">
                  Admin Console
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-neutral-200 mt-10 pt-6 text-center text-xs text-neutral-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Anvika Bakers, Gomti Nagar, Lucknow. All rights reserved.</p>
          <p>100% Pure Vegetarian &amp; Eggless Confectionery</p>
        </div>
      </div>
    </footer>
  );
}
