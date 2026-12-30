import React, { useEffect, useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../lib/storeContext';
import {
  BD_DIVISIONS,
  applyPromoCode,
  calculateShipping,
  formatBDT,
  validateBDPhone,
} from '../lib/format';
import { BD_Division, DeliveryZone, OrderRecord, PaymentMethod } from '../types';

interface CheckoutViewProps {
  deliveryZone: DeliveryZone;
  promoCode: string;
  onChangeZone: (z: DeliveryZone) => void;
  onOrderSuccess: (order: OrderRecord) => void;
  onBackToCart: () => void;
}

const PAYMENT_OPTIONS: { id: PaymentMethod; title: string; subtitle: string }[] = [
  { id: 'Cash on Delivery', title: 'Cash on Delivery', subtitle: 'Pay when parcel arrives at your doorstep' },
  { id: 'bKash', title: 'bKash', subtitle: 'Merchant Wallet: 01700-000888' },
  { id: 'Nagad', title: 'Nagad', subtitle: 'Merchant Wallet: 01800-000888' },
  { id: 'Rocket', title: 'Rocket', subtitle: 'Biller Account: 01700-000888-9' },
  { id: 'Card', title: 'Debit / Credit Card', subtitle: 'Visa, Mastercard or Amex (SSL protected)' },
];

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  deliveryZone,
  promoCode,
  onChangeZone,
  onOrderSuccess,
  onBackToCart,
}) => {
  const { user, profile, cart, cartSubtotal, signInWithGoogle, placeOrder, clearCart, showToast } =
    useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [division, setDivision] = useState<BD_Division>('Dhaka');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [paymentRef, setPaymentRef] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setCustomerName((prev) => prev || profile.displayName || '');
      setPhone((prev) => prev || profile.phone || '');
      setEmail((prev) => prev || profile.email || '');
      setDivision(profile.division || 'Dhaka');
      setAddress((prev) => prev || profile.defaultAddress || '');
      setPostalCode((prev) => prev || profile.postalCode || '');
    } else if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [profile, user]);

  const promoResult = promoCode ? applyPromoCode(promoCode, cartSubtotal) : null;
  const discount = promoResult?.valid ? promoResult.discount : 0;
  const shippingFee = calculateShipping(deliveryZone, cartSubtotal);
  const total = Math.max(0, cartSubtotal - discount + shippingFee);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user || !user.emailVerified) {
      setErrorMsg('Please sign in with Google below to securely place and track your order.');
      await signInWithGoogle();
      return;
    }

    if (cart.length === 0) {
      setErrorMsg('Your cart is empty.');
      return;
    }

    if (!validateBDPhone(phone)) {
      setErrorMsg('Please enter a valid Bangladeshi mobile number (e.g. 01712345678).');
      return;
    }

    if (address.trim().length < 5) {
      setErrorMsg('Please provide your complete delivery address.');
      return;
    }

    if (
      (paymentMethod === 'bKash' || paymentMethod === 'Nagad' || paymentMethod === 'Rocket') &&
      paymentRef.trim().length < 4
    ) {
      setErrorMsg(`Please enter your ${paymentMethod} transaction ID (TrxID) or choose Cash on Delivery.`);
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        customerName,
        phone,
        email,
        division,
        address,
        postalCode,
        deliveryZone,
        paymentMethod,
        paymentRef: paymentMethod === 'Cash on Delivery' ? '' : paymentRef,
        promoCode: promoResult?.valid ? promoCode : '',
        notes,
        items: cart,
        subtotal: cartSubtotal,
        discount,
        shippingFee,
        total,
      });
      await clearCart();
      onOrderSuccess(order);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to place order.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 md:px-6 pt-8">
      <div className="flex items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800 mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-[#0B1F3A] dark:text-white tracking-tight">
            Checkout
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Fast delivery across all 8 divisions of Bangladesh
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToCart}
          className="text-sm font-semibold text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap"
        >
          Back to Cart
        </button>
      </div>

      {!user && (
        <div className="mb-6 p-5 rounded-xl bg-[#0B1F3A] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-display text-base font-bold">Sign in to confirm and track your order</p>
            <p className="text-xs text-slate-300 mt-1">
              Your shipping address, cart, and order receipts are securely saved to your account.
            </p>
          </div>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="h-10 px-5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Address */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A] dark:text-white">
              1. Delivery Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Tanvir Ahmed"
                  className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                  Mobile Number (BD) *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01712345678"
                  className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                  Division *
                </label>
                <select
                  value={division}
                  onChange={(e) => {
                    const div = e.target.value as BD_Division;
                    setDivision(div);
                    if (div === 'Dhaka') onChangeZone('Inside Dhaka');
                    else onChangeZone('Outside Dhaka');
                  }}
                  className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {BD_DIVISIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                  Street Address / House / Road *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House 14, Road 11, Banani"
                  className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="1213"
                  className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                Delivery Zone
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(['Inside Dhaka', 'Dhaka Suburbs', 'Outside Dhaka'] as DeliveryZone[]).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => onChangeZone(z)}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      deliveryZone === z
                        ? 'border-orange-500 bg-orange-500/10 text-[#0B1F3A] dark:text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <p className="text-xs font-semibold">{z}</p>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {calculateShipping(z, cartSubtotal) === 0
                        ? 'FREE'
                        : formatBDT(calculateShipping(z, cartSubtotal))}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                Delivery Note (optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Landmark, preferred delivery window..."
                maxLength={300}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A] dark:text-white">
              2. Payment Method
            </h2>
            <div className="space-y-2.5">
              {PAYMENT_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    paymentMethod === opt.id
                      ? 'border-orange-500 bg-orange-500/5'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === opt.id}
                    onChange={() => setPaymentMethod(opt.id)}
                    className="mt-1 accent-orange-500"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{opt.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{opt.subtitle}</p>
                  </div>
                </label>
              ))}
            </div>

            {(paymentMethod === 'bKash' || paymentMethod === 'Nagad' || paymentMethod === 'Rocket') && (
              <div className="pt-2">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                  {paymentMethod} Transaction ID (TrxID) *
                </label>
                <input
                  type="text"
                  required
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="e.g. BL94K82QXZ"
                  maxLength={80}
                  className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-32 p-6 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 space-y-5">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A] dark:text-white">
            Order Items ({cart.length})
          </h2>

          <div className="max-h-64 overflow-y-auto space-y-3 pr-1">
            {cart.map((item) => (
              <div key={item.itemId} className="flex justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white truncate">{item.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.variantLabel} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-mono tabular-nums font-semibold shrink-0">
                  {formatBDT(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Subtotal</span>
              <span className="font-mono tabular-nums">{formatBDT(cartSubtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Voucher ({promoCode})</span>
                <span className="font-mono tabular-nums">-{formatBDT(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Delivery ({deliveryZone})</span>
              <span className="font-mono tabular-nums">
                {shippingFee === 0 ? 'FREE' : formatBDT(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-800 text-base font-bold text-[#0B1F3A] dark:text-white">
              <span>Payable Total</span>
              <span className="font-mono tabular-nums text-xl">{formatBDT(total)}</span>
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-500/10 px-3 py-2 rounded-lg">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="w-full h-12 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60 transition-colors"
          >
            <Lock className="w-4 h-4" />
            {submitting
              ? 'Placing Order...'
              : user
              ? `Confirm Order · ${formatBDT(total)}`
              : 'Sign in & Place Order'}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Secure checkout · Instant order tracking
          </p>
        </aside>
      </form>
    </div>
  );
};
