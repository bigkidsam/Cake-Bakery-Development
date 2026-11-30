'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, CheckCircle, XCircle, X } from 'lucide-react';

interface PincodeCheckerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectZone: (zoneName: string) => void;
}

export default function PincodeChecker({
  isOpen,
  onClose,
  onSelectZone,
}: PincodeCheckerProps) {
  const [query, setQuery] = useState('');
  const [zones, setZones] = useState<any[]>([]);
  const [status, setStatus] = useState<'idle' | 'eligible' | 'ineligible'>('idle');
  const [matchedZone, setMatchedZone] = useState<any | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/delivery/zones')
        .then((r) => r.json())
        .then((d) => {
          if (d.zones) setZones(d.zones);
        })
        .catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    try {
      const res = await fetch(`/api/delivery/zones?q=${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      if (data.eligible && data.zone) {
        setStatus('eligible');
        setMatchedZone(data.zone);
        onSelectZone(`${data.zone.name} (${data.zone.pincodes.split(',')[0]})`);
      } else {
        setStatus('ineligible');
        setMatchedZone(null);
      }
    } catch {
      setStatus('ineligible');
    }
  };

  const handleSelectQuick = (zone: any) => {
    setStatus('eligible');
    setMatchedZone(zone);
    onSelectZone(`${zone.name} (${zone.pincodes.split(',')[0]})`);
    setTimeout(() => onClose(), 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-bakery-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-full"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-blush text-chocolate flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-charcoal font-serif">
              Lucknow Delivery Zone Checker
            </h3>
            <p className="text-xs text-chocolate/80">
              Freshly dispatched from our Gomti Nagar kitchen
            </p>
          </div>
        </div>

        <form onSubmit={handleCheck} className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setStatus('idle');
            }}
            placeholder="Enter PIN (e.g. 226010) or Locality"
            className="flex-1 px-4 py-2.5 rounded-xl border border-bakery-200 text-sm focus:outline-none focus:ring-2 focus:ring-rosegold"
            autoFocus
          />
          <button
            type="submit"
            className="bg-chocolate hover:bg-bakery-800 text-cream px-5 py-2.5 rounded-xl text-sm font-semibold"
          >
            Check
          </button>
        </form>

        {status === 'eligible' && matchedZone && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 text-sm">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-semibold">Delivery Available in {matchedZone.name}!</p>
              <p className="text-xs text-emerald-700">
                Delivery Charge: {matchedZone.deliveryCharge === 0 ? 'FREE' : `₹${matchedZone.deliveryCharge}`} • Min Order: ₹{matchedZone.minOrderAmount}
              </p>
            </div>
          </div>
        )}

        {status === 'ineligible' && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2 text-amber-800 text-sm">
            <XCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="font-semibold">Area Outside Active Delivery Zones</p>
              <p className="text-xs text-amber-700">
                We currently serve Gomti Nagar, Gomti Nagar Ext., Indira Nagar, and Chinhat.
              </p>
            </div>
          </div>
        )}

        <div className="mt-5">
          <p className="text-xs font-semibold text-chocolate uppercase tracking-wider mb-2">
            Active Delivery Zones:
          </p>
          <div className="flex flex-wrap gap-2">
            {zones.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => handleSelectQuick(zone)}
                className="text-xs bg-cream hover:bg-blush/60 text-charcoal border border-bakery-200 px-3 py-1.5 rounded-xl font-medium"
              >
                {zone.name} ({zone.pincodes.split(',')[0]})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
