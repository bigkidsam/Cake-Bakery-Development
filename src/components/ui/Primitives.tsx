'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}) {
  const variants = {
    primary: 'bg-[#493329] hover:bg-[#30251F] text-[#FAF7F2] shadow-sm',
    secondary: 'bg-[#F0E9DF] hover:bg-[#E8DFD5] text-[#30251F]',
    outline: 'bg-white border border-[#E8DFD5] hover:border-[#C5A477] text-[#30251F]',
    ghost: 'bg-transparent hover:bg-[#F0E9DF]/60 text-[#30251F]',
    danger: 'bg-[#B65353] hover:bg-[#994040] text-white',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-5 py-2.5 text-xs font-semibold rounded-xl',
    lg: 'px-7 py-3.5 text-sm font-semibold rounded-full',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#C5A477]',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-white text-xs sm:text-sm text-[#30251F] placeholder-[#82756D] focus:outline-none focus:ring-2 focus:ring-[#C5A477] focus:border-[#C5A477] transition-all',
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-white text-xs sm:text-sm text-[#30251F] focus:outline-none focus:ring-2 focus:ring-[#C5A477] transition-all',
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const norm = status.toUpperCase();
  let tone = 'bg-[#F0E9DF] text-[#30251F] border-[#E8DFD5]';
  if (['DELIVERED', 'SUCCESSFUL', 'COD_COLLECTED', 'ACTIVE', 'SENT', 'APPROVED'].includes(norm)) {
    tone = 'bg-[#477A5B]/10 text-[#477A5B] border-[#477A5B]/25';
  } else if (['PENDING', 'COD_PENDING', 'BAKING', 'ORDER_CONFIRMED', 'PENDING_CONFIG', 'DECORATION', 'QUALITY_CHECK'].includes(norm)) {
    tone = 'bg-[#C58C42]/10 text-[#C58C42] border-[#C58C42]/30';
  } else if (['DISPATCHED', 'READY_FOR_DISPATCH'].includes(norm)) {
    tone = 'bg-[#493329]/10 text-[#493329] border-[#493329]/25';
  } else if (['CANCELLED', 'FAILED', 'REFUNDED', 'INACTIVE'].includes(norm)) {
    tone = 'bg-[#B65353]/10 text-[#B65353] border-[#B65353]/30';
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border',
        tone,
        className
      )}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse bg-[#F0E9DF] rounded-2xl', className)} />;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#E8DFD5] p-10 text-center space-y-3">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD5] text-[#82756D] flex items-center justify-center mx-auto">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-bold font-serif text-[#30251F]">{title}</h3>
      <p className="text-xs text-[#82756D] max-w-sm mx-auto leading-relaxed">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  onConfirm,
  onCancel,
}: {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl border border-[#E8DFD5] max-w-sm w-full p-6 shadow-xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#B65353]/10 text-[#B65353] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#30251F]">{title}</h3>
            <p className="text-xs text-[#82756D] mt-1 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-3 text-xs text-[#82756D]">
      <span>
        Page <strong className="text-[#30251F]">{page}</strong> of {totalPages}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="p-1.5 rounded-lg border border-[#E8DFD5] bg-white disabled:opacity-40 hover:bg-[#FAF7F2]"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="p-1.5 rounded-lg border border-[#E8DFD5] bg-white disabled:opacity-40 hover:bg-[#FAF7F2]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/** Shop-style structured content skeleton matching mobile and desktop layouts. */
export function ShopFeedSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-4 w-36 rounded-md bg-neutral-200/80" />

      <div className="space-y-3.5">
        {[1, 2].map((row) => (
          <div key={row} className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-neutral-200/80 shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-3.5 w-48 max-w-full rounded-md bg-neutral-200/80" />
              <div className="h-3 w-32 rounded-md bg-neutral-200/60" />
            </div>
          </div>
        ))}
      </div>

      <div className="h-11 w-full rounded-full bg-neutral-200/80" />

      <div className="h-4 w-36 rounded-md bg-neutral-200/80 pt-2" />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
        {[1, 2, 3].map((card) => (
          <div key={card} className="aspect-[3/4] rounded-2xl bg-neutral-200/80" />
        ))}
      </div>

      <div className="h-11 w-full rounded-full bg-neutral-200/80" />
    </div>
  );
}
