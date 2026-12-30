import React, { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../lib/storeContext';
import {
  FREE_DELIVERY_THRESHOLD,
  applyPromoCode,
  calculateShipping,
  formatBDT,
} from '../lib/format';
import { DeliveryZone, Product } from '../types';
import { getProductById } from '../data/catalog';
import { ProductVisual } from '../components/ProductVisual';

interface CartViewProps {
  deliveryZone: DeliveryZone;
  promoCode: string;
  onChangeZone: (z: DeliveryZone) => void;
  onApplyPromo: (code: string) => void;
  onCheckout: () => void;
  onContinueShopping: () => void;
  onOpenProduct: (p: Product) => void;
}

export const CartView: React.FC<CartViewProps> = ({
  deliveryZone,
  promoCode,
  onChangeZone,
  onApplyPromo,
  onCheckout,
  onContinueShopping,
  onOpenProduct,
}) => {
  const { cart, cartSubtotal, updateCartQuantity, removeFromCart } = useStore();
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const promoResult = promoCode ? applyPromoCode(promoCode, cartSubtotal) : null;
  const discount = promoResult?.valid ? promoResult.discount : 0;
  const shippingFee = calculateShipping(deliveryZone, cartSubtotal);
  const total = Math.max(0, cartSubtotal - discount + shippingFee);
  const remainingFree = Math.max(0, FREE_DELIVERY_THRESHOLD - cartSubtotal);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput, cartSubtotal);
    setPromoFeedback(res.message);
    if (res.valid) {
      onApplyPromo(res.code);
    } else {
      onApplyPromo('');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-[1380px] mx-auto px-4 md:px-6 pt-16 pb-12 text-center">
        <div className="max-w-md mx-auto p-10 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-[#192842] text-slate-400 flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A] dark:text-white mb-2">
            Your Cart Is Empty
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Add smartphones, ultrabooks, footwear, or lifestyle essentials to start checking out.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="h-11 px-6 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors"
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1380px] mx-auto px-4 md:px-6 pt-8">
      <div className="flex items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800 mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-[#0B1F3A] dark:text-white tracking-tight">
            Shopping Cart
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {remainingFree === 0
              ? 'You qualify for free Inside Dhaka delivery.'
              : `Add ${formatBDT(remainingFree)} more to unlock free Inside Dhaka delivery.`}
          </p>
        </div>
        <button
          type="button"
          onClick={onContinueShopping}
          className="text-sm font-semibold text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap"
        >
          Continue Shopping
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Items Table */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => {
            const product = getProductById(item.productId);
            return (
              <div
                key={item.itemId}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-800/80"
              >
                <button
                  type="button"
                  onClick={() => product && onOpenProduct(product)}
                  className="w-24 h-20 rounded-lg overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700"
                >
                  <ProductVisual
                    image={item.image || product?.image}
                    visual={item.visual || product?.visual || { type: 'phone', accent: '#f97316', secondary: '#0b1f3a', bgTone: 'cool' }}
                    alt={item.title}
                    className="w-full h-full"
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    {item.brand}
                  </p>
                  <button
                    type="button"
                    onClick={() => product && onOpenProduct(product)}
                    className="font-display text-base font-semibold text-slate-900 dark:text-white hover:text-orange-500 text-left line-clamp-1"
                  >
                    {item.title}
                  </button>
                  {item.variantLabel && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.variantLabel}
                    </p>
                  )}
                  <p className="font-mono tabular-nums text-xs text-slate-500 mt-1">
                    {formatBDT(item.price)} each
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                  <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.itemId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-l-lg"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center font-mono tabular-nums text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.itemId, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="w-8 h-8 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-r-lg"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="font-mono tabular-nums text-base font-bold text-[#0B1F3A] dark:text-white min-w-[90px] text-right">
                    {formatBDT(item.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.itemId)}
                    aria-label={`Remove ${item.title}`}
                    className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-32 p-6 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 space-y-5">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A] dark:text-white">
            Order Summary
          </h2>

          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
              Delivery Zone
            </label>
            <select
              value={deliveryZone}
              onChange={(e) => onChangeZone(e.target.value as DeliveryZone)}
              className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="Inside Dhaka">Inside Dhaka ({cartSubtotal >= FREE_DELIVERY_THRESHOLD ? 'Free' : '৳70'})</option>
              <option value="Dhaka Suburbs">Dhaka Suburbs (৳110)</option>
              <option value="Outside Dhaka">Outside Dhaka (৳130)</option>
            </select>
          </div>

          <form onSubmit={handleApplyPromo} className="space-y-2">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-orange-500" />
              Promo Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="SHOPNEX10"
                className="flex-1 h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-[#0B1F3A] dark:bg-[#1E3557] text-white text-xs font-semibold hover:opacity-90"
              >
                Apply
              </button>
            </div>
            {(promoFeedback || promoResult?.message) && (
              <p
                className={`text-xs ${
                  promoResult?.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'
                }`}
              >
                {promoFeedback || promoResult?.message}
              </p>
            )}
          </form>

          <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Subtotal</span>
              <span className="font-mono tabular-nums font-medium">{formatBDT(cartSubtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount ({promoCode})</span>
                <span className="font-mono tabular-nums font-medium">-{formatBDT(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Delivery</span>
              <span className="font-mono tabular-nums font-medium">
                {shippingFee === 0 ? 'FREE' : formatBDT(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-800 text-base font-bold text-[#0B1F3A] dark:text-white">
              <span>Total</span>
              <span className="font-mono tabular-nums text-lg">{formatBDT(total)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCheckout}
            className="w-full h-12 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
            Cash on Delivery, bKash, Nagad, Rocket & Cards accepted
          </p>
        </aside>
      </div>
    </div>
  );
};
