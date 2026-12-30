import React from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Product } from '../types';
import { formatBDT, getDiscountPercent } from '../lib/format';
import { useStore } from '../lib/storeContext';
import { ProductVisual } from './ProductVisual';

interface Props {
  product: Product;
  onOpen: (product: Product) => void;
  showFlashProgress?: boolean;
}

export const ProductCard: React.FC<Props> = ({ product, onOpen, showFlashProgress = false }) => {
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const wished = isWishlisted(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, product.colors[0]?.name || '', product.sizes[0] || '', 1, true);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <article
      onClick={() => onOpen(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(product);
        }
      }}
      className="group flex flex-col h-full rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-800/80 overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-900/5 dark:hover:shadow-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
    >
      {/* Visual container (strict 4:3 ratio) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <ProductVisual
          image={product.image}
          visual={product.visual}
          alt={product.title}
          className="w-full h-full"
          imgClassName="object-cover group-hover:scale-105"
        />

        {/* Single subtle text discount indicator (no badge clusters) */}
        {discount > 0 && (
          <span className="absolute top-3 left-3 text-[11px] font-mono font-semibold text-white bg-[#0B1F3A]/90 dark:bg-orange-500 px-2 py-0.5 rounded">
            -{discount}%
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors ${
            wished
              ? 'bg-orange-500 text-white'
              : 'bg-white/90 dark:bg-[#0B1424]/80 text-slate-600 dark:text-slate-300 hover:text-orange-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${wished ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4">
        <p className="text-[11px] font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-400 mb-1">
          {product.brand}
        </p>

        <h3 className="font-display text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 min-h-[2.6rem] group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
          {product.title}
        </h3>

        {/* Unboxed inline metadata */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-2">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
          <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
            {product.rating.toFixed(1)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{product.soldCount} sold</span>
        </div>

        {showFlashProgress && typeof product.flashSoldPercent === 'number' && (
          <div className="mt-3">
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              <span>Claimed</span>
              <span className="font-mono tabular-nums font-medium text-orange-600 dark:text-orange-400">
                {product.flashSoldPercent}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-orange-500"
                style={{ width: `${product.flashSoldPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Baseline-aligned Price & Action */}
        <div className="mt-auto pt-4 flex items-end justify-between gap-2">
          <div>
            <p className="font-mono tabular-nums text-base font-bold text-[#0B1F3A] dark:text-white leading-none">
              {formatBDT(product.price)}
            </p>
            {product.originalPrice > product.price && (
              <p className="font-mono tabular-nums text-xs text-slate-400 line-through mt-1 leading-none">
                {formatBDT(product.originalPrice)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Add ${product.title} to cart`}
            className="h-9 px-3 rounded-lg bg-slate-100 dark:bg-[#192842] text-[#0B1F3A] dark:text-slate-100 text-xs font-semibold flex items-center gap-1.5 hover:bg-[#0B1F3A] hover:text-white dark:hover:bg-orange-500 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
};
