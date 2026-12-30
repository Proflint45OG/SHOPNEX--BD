import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../lib/storeContext';
import { FREE_DELIVERY_THRESHOLD, formatBDT } from '../lib/format';
import { ProductVisual } from './ProductVisual';
import { getProductById } from '../data/catalog';

interface Props {
  onViewCart: () => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<Props> = ({ onViewCart, onCheckout }) => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  if (!cartDrawerOpen) return null;

  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - cartSubtotal);
  const progressPct = Math.min(100, Math.round((cartSubtotal / FREE_DELIVERY_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
        onClick={() => setCartDrawerOpen(false)}
      />

      <aside
        aria-label="Shopping Cart"
        className="relative w-full max-w-md bg-white dark:bg-[#0E1729] h-full flex flex-col shadow-2xl border-l border-slate-200 dark:border-slate-800"
      >
        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-orange-500" />
            <h2 className="font-display text-lg font-bold text-[#0B1F3A] dark:text-white">
              Your Cart <span className="text-sm font-mono font-medium text-slate-400">({cartCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close cart"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-slate-50 dark:bg-[#131F34] border-b border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-700 dark:text-slate-300 mb-2">
              {remainingForFree === 0 ? (
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Unlocked free Inside Dhaka delivery!
                </span>
              ) : (
                <>
                  Add <span className="font-mono tabular-nums font-semibold text-orange-600 dark:text-orange-400">{formatBDT(remainingForFree)}</span> more for free Inside Dhaka delivery
                </>
              )}
            </p>
            <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-orange-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Item list */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-[#152238] flex items-center justify-center text-slate-400 mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-1">
                Your shopping cart is empty
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mb-6">
                Discover flagship electronics, fashion essentials, and curated daily deals across Bangladesh.
              </p>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                className="px-5 py-2.5 rounded-lg bg-[#0B1F3A] dark:bg-orange-500 text-white text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const prod = getProductById(item.productId);
              return (
                <div
                  key={item.itemId}
                  className="flex gap-3.5 pb-4 border-b border-slate-100 dark:border-slate-800/80"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 border border-slate-200/70 dark:border-slate-700/70">
                    <ProductVisual
                      image={item.image || prod?.image}
                      visual={item.visual || prod?.visual || { type: 'phone', accent: '#f97316', secondary: '#0b1f3a', bgTone: 'cool' }}
                      alt={item.title}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug">
                        {item.title}
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.itemId)}
                        aria-label={`Remove ${item.title}`}
                        className="p-1 text-slate-400 hover:text-rose-500 transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {item.variantLabel && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {item.variantLabel}
                      </p>
                    )}
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F34]">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.itemId, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-l-lg"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-mono font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.itemId, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-r-lg"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-mono tabular-nums text-sm font-bold text-[#0B1F3A] dark:text-white">
                        {formatBDT(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer totals */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1424] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">Subtotal</span>
              <span className="font-mono tabular-nums text-lg font-bold text-[#0B1F3A] dark:text-white">
                {formatBDT(cartSubtotal)}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Delivery fees & promo codes calculated at checkout.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  onViewCart();
                }}
                className="h-11 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 transition-colors"
              >
                View Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  onCheckout();
                }}
                className="h-11 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
