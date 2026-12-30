import React from 'react';
import { CheckCircle2, PackageCheck } from 'lucide-react';
import { OrderRecord } from '../types';
import { formatBDT, formatShortDate } from '../lib/format';

interface Props {
  order: OrderRecord;
  onTrackOrders: () => void;
  onContinueShopping: () => void;
}

export const OrderSuccessView: React.FC<Props> = ({
  order,
  onTrackOrders,
  onContinueShopping,
}) => {
  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 pt-12 pb-10">
      <div className="p-8 md:p-10 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-[#0B1F3A] dark:text-white tracking-tight">
            Order #{order.orderNumber} Confirmed
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Thank you, {order.customerName}. We are preparing your shipment for {order.division}.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-[#0B1424] text-sm">
          <div>
            <p className="text-xs font-semibold text-slate-400 mb-1">Delivery Address</p>
            <p className="font-medium text-slate-900 dark:text-white">{order.customerName}</p>
            <p className="text-slate-600 dark:text-slate-300">{order.address}</p>
            <p className="text-slate-600 dark:text-slate-300">
              {order.division} {order.postalCode || ''} · {order.phone}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 mb-1">Payment & Date</p>
            <p className="font-medium text-slate-900 dark:text-white">{order.paymentMethod}</p>
            {order.paymentRef && (
              <p className="text-xs font-mono text-slate-500">Ref: {order.paymentRef}</p>
            )}
            <p className="text-slate-600 dark:text-slate-300 mt-1">
              {formatShortDate(order.createdAtMs)} · Status: {order.status}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Items Ordered
          </h2>
          {order.items.map((it, i) => (
            <div
              key={`${it.productId}-${i}`}
              className="flex justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800 text-sm"
            >
              <div>
                <p className="font-medium text-slate-900 dark:text-white">{it.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {it.variantLabel} · Qty {it.quantity}
                </p>
              </div>
              <span className="font-mono tabular-nums font-semibold shrink-0">
                {formatBDT(it.price * it.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 text-sm pt-2">
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">{formatBDT(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <span>Discount</span>
              <span className="font-mono tabular-nums">-{formatBDT(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Delivery ({order.deliveryZone})</span>
            <span className="font-mono tabular-nums">
              {order.shippingFee === 0 ? 'FREE' : formatBDT(order.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-800 text-base font-bold text-[#0B1F3A] dark:text-white">
            <span>Total</span>
            <span className="font-mono tabular-nums">{formatBDT(order.total)}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={onTrackOrders}
            className="flex-1 h-11 rounded-lg bg-[#0B1F3A] dark:bg-orange-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90"
          >
            <PackageCheck className="w-4 h-4" />
            Track My Orders
          </button>
          <button
            type="button"
            onClick={onContinueShopping}
            className="flex-1 h-11 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};
