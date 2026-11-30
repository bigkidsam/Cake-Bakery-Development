'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion';
import { X } from 'lucide-react';

function useCanTilt() {
  const prefersReduced = useReducedMotion();
  const [canTilt, setCanTilt] = useState(false);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') {
      setCanTilt(false);
      return;
    }
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => {
      const isVisible = typeof document === 'undefined' || document.visibilityState === 'visible';
      setCanTilt(mq.matches && isVisible);
    };
    update();
    mq.addEventListener?.('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      mq.removeEventListener?.('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [prefersReduced]);

  return { canTilt, prefersReduced: Boolean(prefersReduced) };
}

interface Profile3DStageProps {
  children: React.ReactNode;
}

/**
 * Provides a subtle 3D perspective stage and parallax background depth layers
 * exclusively for the customer-facing "My Anvika" dashboard experience.
 */
export function Profile3DStage({ children }: Profile3DStageProps) {
  const { canTilt, prefersReduced } = useCanTilt();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 90, damping: 24, mass: 0.8 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const bgLayer1X = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const bgLayer1Y = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const bgLayer2X = useTransform(smoothX, [-0.5, 0.5], [-20, 20]);
  const bgLayer2Y = useTransform(smoothY, [-0.5, 0.5], [-14, 14]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-x-clip min-h-[75vh] bg-[#FFF8EF]"
      style={{ perspective: '1400px' }}
    >
      {/* Subtle architectural parallax backdrop planes */}
      <motion.div
        aria-hidden="true"
        style={canTilt ? { x: bgLayer1X, y: bgLayer1Y } : undefined}
        className="pointer-events-none absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full bg-[#E8D9C7]/55 blur-3xl -z-0"
      />
      <motion.div
        aria-hidden="true"
        style={canTilt ? { x: bgLayer2X, y: bgLayer2Y } : undefined}
        className="pointer-events-none absolute top-1/3 -right-24 w-[420px] h-[420px] rounded-full bg-[#EBC4C0]/30 blur-3xl -z-0"
      />

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 relative z-10"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  onClick?: () => void;
  as?: 'div' | 'button';
  type?: 'button' | 'submit' | 'reset';
  elevated?: boolean;
}

/**
 * Interactive 3D tilting card with layered shadows and subtle champagne-gold sheen.
 * Automatically falls back to tactile press feedback on touch & reduced-motion devices.
 */
export function Tilt3DCard({
  children,
  className = '',
  intensity = 5.5,
  onClick,
  as = 'div',
  type = 'button',
  elevated = false,
}: Tilt3DCardProps) {
  const { canTilt, prefersReduced } = useCanTilt();
  const cardRef = useRef<HTMLDivElement & HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);

  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const spring = { stiffness: 260, damping: 24, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [intensity, -intensity]), spring);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-intensity, intensity]), spring);
  const sheenX = useSpring(useTransform(px, [-0.5, 0.5], [0, 100]), spring);
  const sheenY = useSpring(useTransform(py, [-0.5, 0.5], [0, 100]), spring);

  const sheenBg = useTransform(
    [sheenX, sheenY],
    ([x, y]) =>
      `radial-gradient(circle at ${x}% ${y}%, rgba(255, 248, 239, 0.65) 0%, rgba(198, 161, 91, 0.14) 38%, transparent 70%)`
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!canTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseEnter = () => {
    if (canTilt) setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    px.set(0);
    py.set(0);
  };

  const Component = as === 'button' ? motion.button : motion.div;

  return (
    <Component
      ref={cardRef as any}
      type={as === 'button' ? type : undefined}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      animate={
        prefersReduced
          ? undefined
          : elevated
          ? { scale: 1.008, y: -2 }
          : { scale: 1, y: 0 }
      }
      whileHover={
        prefersReduced
          ? undefined
          : {
              y: -3,
              scale: 1.012,
              transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
            }
      }
      whileTap={
        prefersReduced
          ? undefined
          : {
              scale: 0.985,
              y: 0,
              transition: { duration: 0.12 },
            }
      }
      style={{
        transformStyle: 'preserve-3d',
        rotateX: canTilt ? rotateX : 0,
        rotateY: canTilt ? rotateY : 0,
        willChange: canTilt ? 'transform' : undefined,
        boxShadow:
          hovered || elevated
            ? '0 22px 42px -14px rgba(56, 37, 31, 0.16), 0 8px 18px -6px rgba(198, 161, 91, 0.2)'
            : '0 8px 22px -12px rgba(56, 37, 31, 0.09), 0 2px 6px -2px rgba(56, 37, 31, 0.05)',
      }}
      className={`relative transition-colors duration-200 ${className}`}
    >
      {canTilt && (
        <motion.div
          aria-hidden="true"
          style={{ background: sheenBg }}
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] z-0"
        />
      )}
      <div className="relative z-10" style={{ transform: 'translateZ(10px)' }}>
        {children}
      </div>
    </Component>
  );
}

interface Profile3DSectionProps {
  sectionKey: string;
  children: React.ReactNode;
}

/**
 * Smooth 3D perspective transition wrapper when switching between customer dashboard sections.
 */
export function Profile3DSection({ sectionKey, children }: Profile3DSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={sectionKey}
        initial={
          prefersReduced
            ? { opacity: 0 }
            : {
                opacity: 0,
                rotateX: 4,
                rotateY: -3,
                y: 16,
                scale: 0.982,
              }
        }
        animate={
          prefersReduced
            ? { opacity: 1 }
            : {
                opacity: 1,
                rotateX: 0,
                rotateY: 0,
                y: 0,
                scale: 1,
              }
        }
        exit={
          prefersReduced
            ? { opacity: 0 }
            : {
                opacity: 0,
                rotateX: -3,
                rotateY: 3,
                y: -10,
                scale: 0.985,
              }
        }
        transition={{
          duration: prefersReduced ? 0.15 : 0.32,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{
          transformStyle: 'preserve-3d',
          transformOrigin: 'center top',
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

interface DepthExpandPanelProps {
  isOpen: boolean;
  children: React.ReactNode;
}

/**
 * Smooth layered panel reveal when clicking Edit, Manage, or View Details.
 */
export function DepthExpandPanel({ isOpen, children }: DepthExpandPanelProps) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.985 }}
          transition={{ duration: prefersReduced ? 0.12 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface DepthPillButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  active?: boolean;
  layoutId?: string;
}

/**
 * Navigation item with smooth 3D hover lift and shared-layout elevated active panel.
 */
export function DepthNavItem({
  children,
  onClick,
  className = '',
  active = false,
  layoutId = 'anvika-profile-nav-pill',
}: DepthPillButtonProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={
        prefersReduced
          ? undefined
          : {
              x: active ? 0 : 4,
              scale: 1.015,
              transition: { duration: 0.18 },
            }
      }
      whileTap={prefersReduced ? undefined : { scale: 0.975 }}
      className={`relative whitespace-nowrap flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors w-full text-left ${
        active ? 'text-[#FFF8EF]' : 'text-[#38251F] hover:bg-[#FFF8EF]/90'
      } ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {active && (
        <motion.span
          layoutId={layoutId}
          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          className="absolute inset-0 rounded-xl bg-[#38251F] -z-0"
          style={{
            boxShadow:
              '0 10px 22px -8px rgba(56, 37, 31, 0.45), 0 2px 6px -2px rgba(198, 161, 91, 0.3)',
          }}
        />
      )}
      <span className="relative z-10 flex items-center gap-2.5 w-full">{children}</span>
    </motion.button>
  );
}

interface Mobile3DNavDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

/**
 * Elegant animated navigation drawer for mobile/tablet viewports.
 */
export function Mobile3DNavDrawer({
  open,
  onClose,
  title,
  children,
}: Mobile3DNavDrawerProps) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#38251F]/40 backdrop-blur-xs"
          />
          <motion.aside
            initial={prefersReduced ? { opacity: 0 } : { x: '-100%', rotateY: 8 }}
            animate={prefersReduced ? { opacity: 1 } : { x: 0, rotateY: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: '-100%', rotateY: 8 }}
            transition={{ duration: prefersReduced ? 0.15 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
            className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#FFF8EF] border-r border-[#E8D9C7] p-5 overflow-y-auto shadow-2xl flex flex-col gap-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E8D9C7]">
              <p className="font-serif font-bold text-base text-[#38251F]">{title}</p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="p-2 rounded-xl bg-white border border-[#E8D9C7] text-[#38251F]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {children}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
