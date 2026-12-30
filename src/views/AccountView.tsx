import React, { useEffect, useState } from 'react';
import {
  Heart,
  LogOut,
  Package,
  Shield,
  ShoppingCart,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useStore } from '../lib/storeContext';
import { BD_DIVISIONS, formatBDT, formatShortDate } from '../lib/format';
import { BD_Division, OrderStatus, Product } from '../types';
import { getProductById } from '../data/catalog';
import { ProductVisual } from '../components/ProductVisual';

interface AccountViewProps {
  initialTab?: 'profile' | 'orders' | 'wishlist' | 'admin';
  onOpenProduct: (p: Product) => void;
}

const ORDER_STEPS: OrderStatus[] = ['Confirmed', 'Packed', 'Shipped', 'Delivered'];

export const AccountView: React.FC<AccountViewProps> = ({
  initialTab = 'profile',
  onOpenProduct,
}) => {
  const {
    user,
    profile,
    isAdmin,
    signInWithGoogle,
    logOut,
    saveProfile,
    wishlist,
    toggleWishlist,
    addToCart,
    orders,
    allOrdersAdmin,
    ordersLoading,
    loadUserOrders,
    loadAdminOrders,
    cancelOrder,
    updateOrderStatusAdmin,
  } = useStore();

  const [tab, setTab] = useState<'profile' | 'orders' | 'wishlist' | 'admin'>(initialTab);
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [division, setDivision] = useState<BD_Division>('Dhaka');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setPhone(profile.phone || '');
      setDivision(profile.division || 'Dhaka');
      setDefaultAddress(profile.defaultAddress || '');
      setPostalCode(profile.postalCode || '');
    } else if (user) {
      setDisplayName(user.displayName || '');
    }
  }, [profile, user]);

  useEffect(() => {
    if (tab === 'orders' && user) loadUserOrders();
    if (tab === 'admin' && isAdmin) loadAdminOrders();
  }, [tab, user, isAdmin, loadUserOrders, loadAdminOrders]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await saveProfile({ displayName, phone, division, defaultAddress, postalCode });
    } finally {
      setSavingProfile(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 md:px-6 pt-14 pb-10">
        <div className="p-8 md:p-10 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#0B1F3A] text-white flex items-center justify-center mx-auto">
            <UserIcon className="w-7 h-7" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#0B1F3A] dark:text-white">
              Your SHOPNEX BD Account
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Sign in to sync your shopping cart across devices, track nationwide orders, save wishlists, and post verified reviews.
            </p>
          </div>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full h-12 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors"
          >
            Continue with Google
          </button>
          {wishlist.length > 0 && (
            <p className="text-xs text-slate-500">
              You currently have {wishlist.length} item{wishlist.length === 1 ? '' : 's'} saved locally in your guest wishlist.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1380px] mx-auto px-4 md:px-6 pt-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Profile'}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-[#0B1F3A] text-white flex items-center justify-center font-display text-xl font-bold">
              {(user.displayName || 'U').charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#0B1F3A] dark:text-white tracking-tight">
              {profile?.displayName || user.displayName || 'Customer'}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {user.email}
              {isAdmin && ' · Store Administrator'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logOut}
          className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium inline-flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-[#131F34] w-fit max-w-full overflow-x-auto no-scrollbar">
        {[
          { id: 'profile', label: 'Profile & Address', icon: UserIcon },
          { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
          { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
          ...(isAdmin ? [{ id: 'admin', label: 'Admin Orders', icon: Shield }] : []),
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as 'profile' | 'orders' | 'wishlist' | 'admin')}
              className={`h-9 px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                tab === item.id
                  ? 'bg-white dark:bg-[#0B1F3A] text-[#0B1F3A] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Profile Tab */}
      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-2xl p-6 md:p-8 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 space-y-5"
        >
          <h2 className="font-display text-lg font-bold text-[#0B1F3A] dark:text-white">
            Default Delivery Profile
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                Phone Number (BD)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01712345678"
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                Division
              </label>
              <select
                value={division}
                onChange={(e) => setDivision(e.target.value as BD_Division)}
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {BD_DIVISIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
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
              Street Address
            </label>
            <input
              type="text"
              value={defaultAddress}
              onChange={(e) => setDefaultAddress(e.target.value)}
              placeholder="House, Road, Area, Thana"
              className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="h-10 px-6 rounded-lg bg-[#0B1F3A] dark:bg-orange-500 text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {ordersLoading && <p className="text-sm text-slate-500">Loading your orders...</p>}
          {!ordersLoading && orders.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 text-center">
              <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                No orders yet
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                When you place an order, live tracking will appear right here.
              </p>
            </div>
          ) : (
            orders.map((order) => {
              const stepIdx = ORDER_STEPS.indexOf(order.status);
              return (
                <div
                  key={order.id}
                  className="p-6 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <p className="font-mono text-sm font-bold text-[#0B1F3A] dark:text-white">
                        #{order.orderNumber}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {formatShortDate(order.createdAtMs)} · {order.paymentMethod} · {order.division}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        className={`text-xs font-semibold ${
                          order.status === 'Cancelled'
                            ? 'text-rose-500'
                            : order.status === 'Delivered'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-orange-600 dark:text-orange-400'
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className="font-mono tabular-nums text-base font-bold text-[#0B1F3A] dark:text-white">
                        {formatBDT(order.total)}
                      </span>
                    </div>
                  </div>

                  {/* Stepper */}
                  {order.status !== 'Cancelled' && (
                    <div className="grid grid-cols-4 gap-2">
                      {ORDER_STEPS.map((st, idx) => (
                        <div key={st}>
                          <div
                            className={`h-1.5 rounded-full mb-1.5 ${
                              idx <= stepIdx ? 'bg-orange-500' : 'bg-slate-200 dark:bg-slate-700'
                            }`}
                          />
                          <p
                            className={`text-[11px] font-medium ${
                              idx <= stepIdx
                                ? 'text-slate-900 dark:text-white'
                                : 'text-slate-400'
                            }`}
                          >
                            {st}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-1.5 text-sm">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between gap-4">
                        <span className="text-slate-700 dark:text-slate-300 truncate">
                          {it.quantity}× {it.title}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400 shrink-0">
                          {formatBDT(it.price * it.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.status === 'Confirmed' && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => cancelOrder(order.id)}
                        className="text-xs font-semibold text-rose-500 hover:underline"
                      >
                        Cancel Order
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Wishlist Tab */}
      {tab === 'wishlist' && (
        <div>
          {wishlist.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 text-center">
              <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Your wishlist is empty
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Tap the heart icon on any product to save it here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {wishlist.map((w) => {
                const prod = getProductById(w.productId);
                return (
                  <div
                    key={w.productId}
                    className="rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => prod && onOpenProduct(prod)}
                      className="aspect-[4/3] w-full overflow-hidden"
                    >
                      <ProductVisual
                        image={w.image || prod?.image}
                        visual={prod?.visual || { type: 'phone', accent: '#f97316', secondary: '#0b1f3a', bgTone: 'cool' }}
                        alt={w.title}
                        className="w-full h-full"
                      />
                    </button>
                    <div className="p-4 flex-1 flex flex-col">
                      <p className="text-[11px] uppercase font-semibold text-slate-400">{w.brand}</p>
                      <p className="font-display text-sm font-semibold text-slate-900 dark:text-white line-clamp-2 mt-0.5">
                        {w.title}
                      </p>
                      <p className="font-mono tabular-nums text-base font-bold text-[#0B1F3A] dark:text-white mt-2">
                        {formatBDT(w.price)}
                      </p>
                      <div className="mt-auto pt-4 flex gap-2">
                        {prod && (
                          <button
                            type="button"
                            onClick={() =>
                              addToCart(prod, prod.colors[0]?.name || '', prod.sizes[0] || '', 1, true)
                            }
                            className="flex-1 h-9 rounded-lg bg-[#0B1F3A] dark:bg-orange-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            Move to Cart
                          </button>
                        )}
                        {prod && (
                          <button
                            type="button"
                            onClick={() => toggleWishlist(prod)}
                            aria-label="Remove from wishlist"
                            className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500 flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Admin Order Management Tab */}
      {tab === 'admin' && isAdmin && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A] dark:text-white">
              All Marketplace Orders ({allOrdersAdmin.length})
            </h2>
            <button
              type="button"
              onClick={loadAdminOrders}
              className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline"
            >
              Refresh
            </button>
          </div>
          {ordersLoading && <p className="text-sm text-slate-500">Loading store orders...</p>}
          {allOrdersAdmin.length === 0 ? (
            <p className="text-sm text-slate-500">No marketplace orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E]">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-[#0B1424] text-xs font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {allOrdersAdmin.map((ord) => (
                    <tr key={ord.id}>
                      <td className="px-4 py-3 font-mono font-semibold">
                        #{ord.orderNumber}
                        <p className="text-[11px] font-sans font-normal text-slate-500">
                          {formatShortDate(ord.createdAtMs)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{ord.customerName}</p>
                        <p className="text-xs text-slate-500">
                          {ord.division} · {ord.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {ord.paymentMethod}
                        {ord.paymentRef && <p className="font-mono text-slate-400">{ord.paymentRef}</p>}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-bold">
                        {formatBDT(ord.total)}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={ord.status}
                          onChange={(e) =>
                            updateOrderStatusAdmin(ord.id, e.target.value as OrderStatus)
                          }
                          aria-label={`Update status for ${ord.orderNumber}`}
                          className="h-8 px-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1424] text-xs font-medium"
                        >
                          {(['Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'] as OrderStatus[]).map(
                            (st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            )
                          )}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
