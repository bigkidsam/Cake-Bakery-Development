'use client';

import React, { useMemo, useRef } from 'react';
import { Calendar } from 'lucide-react';

interface SlotOption {
  id: string;
  slotWindow: string;
  remaining?: number;
  isFull?: boolean;
}

interface DeliveryDatePickerProps {
  slotDate: string;
  onDateChange: (dateStr: string) => void;
  slotWindow: string;
  onSlotChange: (slotWindow: string) => void;
  slots: SlotOption[];
  isDateBlocked: boolean;
}

function toIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatShortDay(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  const dayNum = String(d).padStart(2, '0');
  const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
  return `${dayNum} ${weekday}`;
}

/** Gojek-style schedule picker with Today / Tomorrow / Select date pills and 2-column date & slot wheel. */
export default function DeliveryDatePicker({
  slotDate,
  onDateChange,
  slotWindow,
  onSlotChange,
  slots,
  isDateBlocked,
}: DeliveryDatePickerProps) {
  const dateInputRef = useRef<HTMLInputElement>(null);

  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const tomorrowIso = useMemo(() => {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    return toIsoDate(t);
  }, []);

  const upcomingDates = useMemo(() => {
    const list: string[] = [];
    const base = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      list.push(toIsoDate(d));
    }
    if (slotDate && !list.includes(slotDate)) {
      list.unshift(slotDate);
    }
    return list;
  }, [slotDate]);

  const fallbackSlots: SlotOption[] = [
    { id: 'morning', slotWindow: '10:00 AM - 1:00 PM' },
    { id: 'afternoon', slotWindow: '2:00 PM - 5:00 PM' },
    { id: 'evening', slotWindow: '6:00 PM - 9:00 PM' },
  ];
  const displaySlots = slots.length > 0 ? slots : fallbackSlots;

  const isToday = slotDate === todayIso;
  const isTomorrow = slotDate === tomorrowIso;
  const isCustomDate = !isToday && !isTomorrow;

  return (
    <div className="space-y-3">
      {/* Top Pills: Today | Tomorrow | Select date */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onDateChange(todayIso)}
          className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
            isToday
              ? 'border-[#1B7A43] bg-[#EAF6EE] text-[#1B7A43]'
              : 'border-neutral-200 bg-white text-[#111111] hover:border-neutral-300'
          }`}
        >
          Today
        </button>

        <button
          type="button"
          onClick={() => onDateChange(tomorrowIso)}
          className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
            isTomorrow
              ? 'border-[#1B7A43] bg-[#EAF6EE] text-[#1B7A43]'
              : 'border-neutral-200 bg-white text-[#111111] hover:border-neutral-300'
          }`}
        >
          Tomorrow
        </button>

        <button
          type="button"
          onClick={() => dateInputRef.current?.showPicker?.() ?? dateInputRef.current?.click()}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
            isCustomDate
              ? 'border-[#1B7A43] bg-[#EAF6EE] text-[#1B7A43]'
              : 'border-neutral-200 bg-white text-[#111111] hover:border-neutral-300'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Select date</span>
        </button>

        <input
          ref={dateInputRef}
          type="date"
          value={slotDate}
          min={todayIso}
          onChange={(e) => {
            if (e.target.value) onDateChange(e.target.value);
          }}
          className="sr-only"
          aria-label="Choose custom delivery date"
        />
      </div>

      {/* Summary Banner */}
      <div className="bg-[#F6F6F8] rounded-2xl px-4 py-3 text-center space-y-0.5">
        <p className="text-[11px] font-medium text-neutral-500">Estimated delivery slot</p>
        <p className="text-sm font-bold text-[#111111]">
          {formatShortDay(slotDate)}
          <span className="mx-2 text-neutral-300">|</span>
          {slotWindow}
        </p>
      </div>

      {/* 2-Column Scrollable Date & Slot Wheel */}
      {isDateBlocked ? (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-600 font-semibold text-center">
          This date is blocked for deliveries. Please choose another date.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-neutral-200/80 p-3 grid grid-cols-12 gap-3 items-stretch">
          {/* Left Column: Dates */}
          <div className="col-span-5 max-h-36 overflow-y-auto pr-1 space-y-1">
            {upcomingDates.map((iso) => {
              const active = iso === slotDate;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => onDateChange(iso)}
                  className={`w-full py-2 px-2.5 rounded-xl text-xs transition-all flex items-center justify-between ${
                    active
                      ? 'bg-[#EAF6EE] text-[#111111] font-bold border-l-4 border-[#1B7A43]'
                      : 'text-neutral-400 hover:text-neutral-700 hover:bg-neutral-50 font-medium'
                  }`}
                >
                  <span>{formatShortDay(iso)}</span>
                  {iso === todayIso && (
                    <span className="text-[10px] font-semibold text-[#1B7A43]">Today</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Column: Time Slots */}
          <div className="col-span-7 border-l border-neutral-100 pl-3 flex flex-col justify-center space-y-1.5">
            {displaySlots.map((slot) => {
              const active = slot.slotWindow === slotWindow;
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={slot.isFull}
                  onClick={() => onSlotChange(slot.slotWindow)}
                  className={`w-full py-2 px-3 rounded-xl text-left transition-all flex items-center justify-between gap-2 ${
                    slot.isFull
                      ? 'opacity-40 cursor-not-allowed text-neutral-400 bg-neutral-50'
                      : active
                      ? 'bg-[#F6F6F8] text-[#111111] font-bold ring-1 ring-[#1B7A43]'
                      : 'text-neutral-500 hover:text-[#111111] hover:bg-neutral-50 font-medium'
                  }`}
                >
                  <span className="text-xs truncate">{slot.slotWindow}</span>
                  {slot.remaining !== undefined && (
                    <span
                      className={`text-[10px] font-semibold shrink-0 ${
                        slot.isFull ? 'text-red-500' : 'text-[#1B7A43]'
                      }`}
                    >
                      {slot.isFull ? 'Full' : `${slot.remaining} left`}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
