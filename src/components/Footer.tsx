import React, { useState } from 'react';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useStore } from '../lib/storeContext';
import { CategoryId } from '../types';
import { CATEGORIES } from '../data/catalog';

interface FooterProps {
  onSelectCategory: (cat: CategoryId | 'all') => void;
  onOpenAccount: (tab?: 'profile' | 'orders' | 'wishlist' | 'admin') => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectCategory, onOpenAccount }) => {
  const { subscribeNewsletter } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      await subscribeNewsletter(email);
      setEmail('');
      setFeedback('Thanks for subscribing. Watch your inbox for flash drop alerts.');
    } catch (err: unknown) {
      setFeedback(err instanceof Error ? err.message : 'Unable to subscribe.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#0B1F3A] text-slate-300 mt-20">
      {/* Newsletter Band */}
      <div className="border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-4 md:px-6 py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-lg">
            <h3 className="font-display text-2xl font-bold text-white tracking-tight">
              Get early access to Flash Deals
            </h3>
            <p className="text-sm text-slate-300 mt-2">
              Join shoppers across Dhaka, Chattogram, and Sylhet receiving weekly voucher drops and new flagship arrivals.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="w-full lg:max-w-md">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Newsletter email address"
                className="flex-1 h-11 px-4 rounded-lg bg-white/10 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button
                type="submit"
                disabled={submitting}
                className="h-11 px-6 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold whitespace-nowrap disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Joining...' : 'Subscribe'}
              </button>
            </div>
            {feedback && (
              <p className="text-xs text-orange-300 mt-2">{feedback}</p>
            )}
          </form>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-[1380px] mx-auto px-4 md:px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="font-display text-xl font-extrabold text-white tracking-tight mb-3">
            SHOPNEX <span className="text-orange-500">BD</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed mb-5">
            Smart Shopping, Better Living. Authentic tech, fashion, and home essentials delivered reliably to all 64 districts of Bangladesh.
          </p>
          <div className="space-y-2 text-xs text-slate-400">
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              Road 11, Banani, Dhaka 1213, Bangladesh
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              +880 9612-000888 (9 AM – 10 PM)
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              support@shopnexbd.com
            </p>
          </div>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold text-white mb-4">Top Categories</h4>
          <ul className="space-y-2.5 text-sm">
            {CATEGORIES.slice(0, 6).map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold text-white mb-4">Customer Care</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => onOpenAccount('orders')}
                className="text-slate-400 hover:text-white transition-colors"
              >
                Track Your Order
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenAccount('wishlist')}
                className="text-slate-400 hover:text-white transition-colors"
              >
                Saved Wishlist
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="text-slate-400 hover:text-white transition-colors"
              >
                Browse Full Catalog
              </button>
            </li>
            <li className="text-slate-400">7-Day Easy Return Policy</li>
            <li className="text-slate-400">Official Warranty Claims</li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold text-white mb-4">Accepted Payments</h4>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-200 mb-6">
            <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10">Cash on Delivery</div>
            <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10">bKash</div>
            <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10">Nagad</div>
            <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10">Rocket</div>
            <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 col-span-2">Visa / Mastercard / Amex</div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>100% Authentic Verified Marketplace</span>
          </div>
        </div>
      </div>

      {/* Bottom copyright */}
      <div className="border-t border-white/10">
        <div className="max-w-[1380px] mx-auto px-4 md:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} SHOPNEX BD. All rights reserved.</p>
          <p>Dhaka, Bangladesh · Currency: Bangladeshi Taka (৳)</p>
        </div>
      </div>
    </footer>
  );
};
