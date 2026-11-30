'use client';

import React, { useMemo, useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import { Product } from '@/components/CakeCustomizerModal';
import { formatPrice } from '@/lib/utils';
import {
  BakeryIngredient,
  scoreSimilarByIngredients,
} from '@/lib/ingredients';
import { Sparkles, ShoppingBag, ArrowRight, ChevronLeft, ChevronRight, ChefHat } from 'lucide-react';

interface SimilarProducts3DSectionProps {
  currentProduct: Product;
  allProducts: Product[];
  onQuickAdd: (product: Product) => void;
}

type FilterKey = 'ALL' | 'INGREDIENTS' | 'CATEGORY' | 'BESTSELLER' | 'BUDGET';

function useFinePointer() {
  const prefersReduced = useReducedMotion();
  const [fine, setFine] = useState(false);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') {
      setFine(false);
      return;
    }
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, [prefersReduced]);

  return { fine, prefersReduced: Boolean(prefersReduced) };
}

function SimilarCake3DCard({
  item,
  sharedIngredients,
  index,
  onQuickAdd,
}: {
  item: Product;
  sharedIngredients: BakeryIngredient[];
  index: number;
  onQuickAdd: (p: Product) => void;
}) {
  const { fine, prefersReduced } = useFinePointer();
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 260, damping: 22, mass: 0.55 };
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), spring);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), spring);
  const sheenX = useSpring(useTransform(px, [-0.5, 0.5], [0, 100]), spring);
  const sheenY = useSpring(useTransform(py, [-0.5, 0.5], [0, 100]), spring);

  const sheenBg = useTransform(
    [sheenX, sheenY],
    ([x, y]) =>
      `radial-gradient(circle at ${x}% ${y}%, rgba(255, 248, 239, 0.55) 0%, rgba(198, 161, 91, 0.16) 40%, transparent 72%)`
  );

  const startPrice =
    item.variants && item.variants.length > 0
      ? Math.min(...item.variants.map((v) => v.price))
      : 0;

  return (
    <motion.div
      layout={!prefersReduced}
      initial={
        prefersReduced
          ? { opacity: 0 }
          : { opacity: 0, y: 22, rotateX: 8, scale: 0.95 }
      }
      whileInView={
        prefersReduced
          ? { opacity: 1 }
          : { opacity: 1, y: 0, rotateX: 0, scale: 1 }
      }
      exit={
        prefersReduced
          ? { opacity: 0 }
          : { opacity: 0, y: -12, scale: 0.96 }
      }
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: prefersReduced ? 0.15 : 0.38,
        delay: prefersReduced ? 0 : Math.min(index * 0.06, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: '1000px' }}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={(e) => {
          if (!fine || !cardRef.current) return;
          const rect = cardRef.current.getBoundingClientRect();
          px.set((e.clientX - rect.left) / rect.width - 0.5);
          py.set((e.clientY - rect.top) / rect.height - 0.5);
        }}
        onMouseEnter={() => fine && setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          px.set(0);
          py.set(0);
        }}
        whileHover={
          prefersReduced
            ? undefined
            : { y: -6, scale: 1.015, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }
        }
        whileTap={prefersReduced ? undefined : { scale: 0.985 }}
        style={{
          transformStyle: 'preserve-3d',
          rotateX: fine ? rotateX : 0,
          rotateY: fine ? rotateY : 0,
          boxShadow: hovered
            ? '0 24px 44px -14px rgba(56, 37, 31, 0.2), 0 8px 18px -6px rgba(198, 161, 91, 0.24)'
            : '0 10px 24px -14px rgba(56, 37, 31, 0.12), 0 3px 8px -3px rgba(56, 37, 31, 0.06)',
        }}
        className="group relative bg-white rounded-3xl border border-[#E8D9C7] hover:border-[#C6A15B] overflow-hidden flex flex-col justify-between transition-colors duration-200"
      >
        {fine && (
          <motion.div
            aria-hidden="true"
            style={{ background: sheenBg }}
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute inset-0 z-20 rounded-3xl"
          />
        )}

        <Link href={`/product/${item.slug}`} className="block relative">
          <div
            className="relative aspect-[4/3] w-full overflow-hidden bg-[#FFF8EF]"
            style={{ transform: 'translateZ(12px)' }}
          >
            <Image
              src={item.imageUrl}
              alt={item.name}
              fill
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-108"
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#38251F]/45 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

            {/* Floating 3D Badges */}
            <div
              className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2"
              style={{ transform: 'translateZ(20px)' }}
            >
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFF8EF]/95 backdrop-blur-sm text-[10px] font-bold text-[#38251F] border border-[#E8D9C7] shadow-sm">
                <span className="veg-indicator bg-white scale-75">
                  <span className="veg-indicator-dot" />
                </span>
                Eggless
              </span>
              {item.isBestseller && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#38251F]/90 text-[#C6A15B] text-[10px] font-bold shadow-sm">
                  <Sparkles className="w-3 h-3" /> Bestseller
                </span>
              )}
            </div>

            {item.category && (
              <span
                className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-[#38251F]/80 backdrop-blur-sm text-[#FFF8EF] text-[10px] font-semibold tracking-wide"
                style={{ transform: 'translateZ(18px)' }}
              >
                {item.category}
              </span>
            )}
          </div>
        </Link>

        <div
          className="p-4 space-y-3 relative z-10 bg-white"
          style={{ transform: 'translateZ(14px)' }}
        >
          <div>
            <Link href={`/product/${item.slug}`}>
              <h3 className="font-serif font-bold text-base text-[#38251F] line-clamp-1 group-hover:text-[#493329] transition-colors">
                {item.name}
              </h3>
            </Link>
            <p className="text-[11px] text-[#82756D] line-clamp-2 mt-1 leading-relaxed">
              {item.description}
            </p>
            {sharedIngredients.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#8C6D3B]">
                  <ChefHat className="w-3 h-3" />
                </span>
                {sharedIngredients
                  .slice()
                  .sort((a, b) => b.weight - a.weight)
                  .slice(0, 2)
                  .map((ing) => (
                    <span
                      key={ing.name}
                      className="px-1.5 py-0.5 rounded-md bg-[#FFF8EF] border border-[#E8D9C7] text-[10px] font-medium text-[#493329]"
                    >
                      {ing.name}
                    </span>
                  ))}
                {sharedIngredients.length > 2 && (
                  <span className="text-[10px] font-medium text-[#82756D]">
                    +{sharedIngredients.length - 2}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8D9C7]/70">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#82756D]">Starting from</p>
              <p className="text-base font-bold text-[#38251F]">{formatPrice(startPrice)}</p>
            </div>
            <motion.button
              type="button"
              whileHover={prefersReduced ? undefined : { y: -1.5, scale: 1.03 }}
              whileTap={prefersReduced ? undefined : { scale: 0.96 }}
              onClick={() => onQuickAdd(item)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#38251F] hover:bg-[#493329] text-[#FFF8EF] text-xs font-bold shadow-sm transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#C6A15B]" />
              <span>Quick Add</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function SimilarProducts3DSection({
  currentProduct,
  allProducts,
  onQuickAdd,
}: SimilarProducts3DSectionProps) {
  const [filter, setFilter] = useState<FilterKey>('ALL');
  const [page, setPage] = useState(0);
  const prefersReduced = useReducedMotion();

  const similarPool = useMemo(() => {
    return scoreSimilarByIngredients(currentProduct, allProducts);
  }, [allProducts, currentProduct]);

  const filtered = useMemo(() => {
    if (filter === 'INGREDIENTS') {
      const matched = similarPool.filter((entry) => entry.sharedSpecialtyCount > 0);
      return matched.length > 0 ? matched : similarPool;
    }
    if (filter === 'CATEGORY') {
      const same = similarPool.filter((entry) => entry.product.category === currentProduct.category);
      return same.length > 0 ? same : similarPool;
    }
    if (filter === 'BESTSELLER') {
      const best = similarPool.filter((entry) => entry.product.isBestseller);
      return best.length > 0 ? best : similarPool;
    }
    if (filter === 'BUDGET') {
      const budget = similarPool.filter(
        (entry) => entry.product.variants?.some((v) => v.price <= 999)
      );
      return budget.length > 0 ? budget : similarPool;
    }
    return similarPool;
  }, [filter, similarPool, currentProduct.category]);

  useEffect(() => {
    setPage(0);
  }, [filter]);

  if (similarPool.length === 0) return null;

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleItems = filtered.slice(page * pageSize, page * pageSize + pageSize);

  const filterTabs: { id: FilterKey; label: string }[] = [
    { id: 'ALL', label: 'All Similar' },
    { id: 'INGREDIENTS', label: 'Same Ingredients' },
    { id: 'CATEGORY', label: currentProduct.category || 'Same Collection' },
    { id: 'BESTSELLER', label: 'Bestsellers' },
    { id: 'BUDGET', label: 'Under ₹999' },
  ];

  return (
    <section
      className="pt-10 border-t border-[#E8D9C7] space-y-6"
      style={{ perspective: '1400px' }}
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#C6A15B]">
            <Sparkles className="w-3.5 h-3.5" /> Ingredient-Matched Pairings
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#38251F] mt-1">
            Explore More Similar Cakes
          </h2>
          <p className="text-xs text-[#82756D] mt-1">
            Recommended by shared bakery ingredients, fillings, creams, and flavour profiles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Dynamic Filter Pills */}
          <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-2xl bg-[#FFF8EF] border border-[#E8D9C7]">
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    active ? 'text-[#FFF8EF]' : 'text-[#38251F] hover:text-[#493329]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="similar-filter-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-[#38251F] shadow-sm -z-0"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5 ml-1">
              <button
                type="button"
                onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
                aria-label="Previous similar cakes"
                className="p-2 rounded-xl bg-white border border-[#E8D9C7] text-[#38251F] hover:border-[#C6A15B] transition-colors shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => (p + 1) % totalPages)}
                aria-label="Next similar cakes"
                className="p-2 rounded-xl bg-white border border-[#E8D9C7] text-[#38251F] hover:border-[#C6A15B] transition-colors shadow-sm"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${filter}-${page}`}
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, rotateX: 3 }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, rotateX: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, rotateX: -2 }}
          transition={{ duration: prefersReduced ? 0.12 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {visibleItems.map((entry, idx) => (
            <SimilarCake3DCard
              key={entry.product.id}
              item={entry.product}
              sharedIngredients={entry.sharedIngredients}
              index={idx}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-center pt-2">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-[#E8D9C7] bg-white hover:border-[#C6A15B] text-xs font-bold text-[#38251F] shadow-sm hover:-translate-y-0.5 transition-all"
        >
          <span>Browse Full Patisserie Menu</span>
          <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
        </Link>
      </div>
    </section>
  );
}
