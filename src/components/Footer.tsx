import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Phone, MapPin, ShieldCheck, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#30251F] text-[#FAF7F2] border-t border-[#493329] mt-20 pb-16 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[#C5A477]/70 bg-[#FAF7F2] shadow-md shrink-0">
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
            <p className="text-[#FAF7F2]/75 text-xs leading-relaxed">
              Modern luxury 100% pure vegetarian &amp; eggless patisserie in Gomti Nagar, Lucknow. Handcrafted fresh daily for meaningful celebrations.
            </p>
            <div className="flex items-center gap-2 text-[#C5A477] text-xs font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Certified 100% Eggless Facility</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#C5A477] mb-4">
              Patisserie
            </h4>
            <ul className="space-y-2.5 text-xs text-[#FAF7F2]/80">
              <li><Link href="/shop" className="hover:text-white">Shop All Cakes</Link></li>
              <li><Link href="/custom-cakes" className="hover:text-white">Custom Cake Studio</Link></li>
              <li><Link href="/shop?category=bento" className="hover:text-white">Bento &amp; Jar Cakes</Link></li>
              <li><Link href="/shop?category=wedding" className="hover:text-white">Wedding Collection</Link></li>
              <li><Link href="/track" className="hover:text-white">Track Your Order</Link></li>
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#C5A477] mb-4">
              Client Care
            </h4>
            <ul className="space-y-2.5 text-xs text-[#FAF7F2]/80">
              <li><Link href="/delivery-info" className="hover:text-white">Lucknow Delivery Zones</Link></li>
              <li><Link href="/faq" className="hover:text-white">Frequently Asked Questions</Link></li>
              <li><Link href="/refund-policy" className="hover:text-white">Cancellation &amp; Refund Policy</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#C5A477] mb-4">
              Gomti Nagar Kitchen
            </h4>
            <div className="space-y-2.5 text-xs text-[#FAF7F2]/80">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C5A477] shrink-0 mt-0.5" />
                <span>Gomti Nagar, Lucknow, Uttar Pradesh - 226010</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C5A477]" />
                <span>+91 98765 43210</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#C5A477]" />
                <span>hello@anvikabakers.in</span>
              </p>
              <div className="pt-3 flex gap-4">
                <Link href="/admin/login" className="text-[11px] text-[#C5A477] hover:text-white underline">
                  Admin Console
                </Link>
                <Link href="/admin/kitchen" className="text-[11px] text-[#C5A477] hover:text-white underline">
                  Kitchen KDS
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 text-center text-xs text-[#FAF7F2]/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Anvika Bakers, Gomti Nagar, Lucknow. All rights reserved.</p>
          <p>100% Pure Vegetarian &amp; Eggless Confectionery</p>
        </div>
      </div>
    </footer>
  );
}
