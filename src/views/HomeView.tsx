import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  CreditCard,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  CATEGORIES,
  FEATURED_BRANDS,
  HERO_BANNER_IMAGE,
  PRODUCTS,
  getProductById,
} from '../data/catalog';
import { CategoryId, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { useStore } from '../lib/storeContext';

interface HomeViewProps {
  onSelectCategory: (cat: CategoryId | 'all', filterTag?: 'flash' | 'offer') => void;
  onSelectBrand: (brand: string) => void;
  onOpenProduct: (product: Product) => void;
}

type CollectionTab = 'trending' | 'bestseller' | 'recommended' | 'offer';

const TAB_LABELS: { id: CollectionTab; label: string }[] = [
  { id: 'trending', label: 'Trending' },
  { id: 'bestseller', label: 'Best Sellers' },
  { id: 'recommended', label: 'Recommended' },
  { id: 'offer', label: 'Special Offers' },
];

export const HomeView: React.FC<HomeViewProps> = ({
  onSelectCategory,
  onSelectBrand,
  onOpenProduct,
}) => {
  const { recentlyViewedIds } = useStore();
  const [activeTab, setActiveTab] = useState<CollectionTab>('trending');
  const [heroImgError, setHeroImgError] = useState(false);

  // Real ticking Flash Sale countdown (resets cleanly to end of daily window)
  const [secondsLeft, setSecondsLeft] = useState(() => 5 * 3600 + 42 * 60 + 18);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 6 * 3600));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const flashProducts = useMemo(
    () => PRODUCTS.filter((p) => p.tags.includes('flash')).slice(0, 4),
    []
  );

  const tabProducts = useMemo(
    () => PRODUCTS.filter((p) => p.tags.includes(activeTab)).slice(0, 8),
    [activeTab]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => getProductById(id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 4),
    [recentlyViewedIds]
  );

  return (
    <div className="space-y-16 md:space-y-20">
      {/* 1. Hero Campaign Section */}
      <section className="max-w-[1380px] mx-auto px-4 md:px-6 pt-6 md:pt-8">
        <div className="rounded-2xl overflow-hidden bg-[#0B1F3A] text-white grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-xl shadow-slate-900/10">
          {/* Left copy column */}
          <div className="lg:col-span-5 p-8 md:p-12 lg:p-14 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wider uppercase text-orange-400 mb-3">
              Flagship Tech & Lifestyle Marketplace
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.1] tracking-tight text-white [text-wrap:balance]">
              Smart Shopping, Better Living.
            </h1>
            <p className="text-sm md:text-base text-slate-300 mt-4 leading-relaxed max-w-md">
              Discover authentic smartphones, ultrabooks, footwear, and home essentials priced in Bangladeshi Taka with express nationwide delivery and Cash on Delivery.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onSelectCategory('all', 'flash')}
                className="h-12 px-6 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                Shop Flash Deals
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="h-12 px-6 rounded-lg border border-white/25 hover:bg-white/10 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Explore Catalog
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-6">
              Official Warranty · Code <span className="font-mono text-orange-300">SHOPNEX10</span> for 10% off first order
            </p>
          </div>

          {/* Right studio photograph column */}
          <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[340px] lg:min-h-[440px]">
            {!heroImgError ? (
              <img
                src={HERO_BANNER_IMAGE}
                alt="Flagship smartphone, dark navy ultrabook, and wireless studio headphones on slate"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#0E2747] via-[#0B1F3A] to-[#061121]" />
            )}
            <div className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#0B1F3A] to-transparent pointer-events-none" />
          </div>
        </div>

        {/* 4-Column Trust Strip */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: ShieldCheck, title: '100% Authentic', desc: 'Official BTRC & brand warranty' },
            { icon: Truck, title: 'Nationwide Delivery', desc: '24h Dhaka · 2–4 days 64 districts' },
            { icon: CreditCard, title: 'Flexible Payment', desc: 'Cash on Delivery, bKash & Nagad' },
            { icon: RotateCcw, title: '7-Day Easy Returns', desc: 'Hassle-free replacement guarantee' },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-start gap-3.5 p-4 rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-800/80"
            >
              <div className="w-10 h-10 rounded-lg bg-[#0B1F3A]/5 dark:bg-orange-500/10 text-[#0B1F3A] dark:text-orange-400 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  {title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Shop by Category (All 12 Requested Categories) */}
      <section className="max-w-[1380px] mx-auto px-4 md:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0B1F3A] dark:text-white tracking-tight">
              Shop by Category
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Twelve curated departments built for everyday Bangladesh
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="text-sm font-semibold text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap shrink-0"
          >
            View all
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="group p-4 rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-800/80 text-left hover:border-orange-500/60 dark:hover:border-orange-500/60 hover:-translate-y-0.5 transition-all"
            >
              <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-[#182640] text-[#0B1F3A] dark:text-orange-400 group-hover:bg-orange-500 group-hover:text-white flex items-center justify-center transition-colors mb-3">
                <CategoryIcon name={cat.iconName} className="w-5 h-5" />
              </div>
              <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight line-clamp-1">
                {cat.shortName}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                {cat.itemCountLabel}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Flash Sale Section with Countdown Timer */}
      <section className="max-w-[1380px] mx-auto px-4 md:px-6">
        <div className="rounded-2xl bg-[#0B1F3A] dark:bg-[#0D182B] p-6 md:p-8 border border-[#1a3458] dark:border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                  Flash Sale
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Limited-stock flagship drops at exclusive Dhaka prices
                </p>
              </div>
              <div
                aria-label="Flash sale countdown"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 text-white"
              >
                <Clock className="w-4 h-4 text-orange-400" />
                <span className="font-mono tabular-nums text-sm font-semibold tracking-wider">
                  {hours}:{mins}:{secs}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectCategory('all', 'flash')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-400 hover:text-orange-300 whitespace-nowrap"
            >
              See all flash deals
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {flashProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={onOpenProduct}
                showFlashProgress
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Curated Collection Showcase (Tabbed: Trending / Best Sellers / Recommended / Special Offers) */}
      <section className="max-w-[1380px] mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0B1F3A] dark:text-white tracking-tight">
              Marketplace Highlights
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Curated selections updated weekly from top-rated sellers
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Product highlights"
            className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-[#131F34] overflow-x-auto no-scrollbar max-w-full"
          >
            {TAB_LABELS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-[#0B1F3A] text-[#0B1F3A] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {tabProducts.map((product) => (
            <ProductCard key={product.id} product={product} onOpen={onOpenProduct} />
          ))}
        </div>
      </section>

      {/* 5. Dual Editorial Promo Banners */}
      <section className="max-w-[1380px] mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl p-8 bg-gradient-to-br from-[#102A4C] to-[#081529] text-white flex flex-col justify-between min-h-[220px]">
            <div>
              <p className="text-xs font-semibold text-orange-400 uppercase tracking-wider mb-2">
                Upgrade Your Desk
              </p>
              <h3 className="font-display text-2xl font-bold leading-snug max-w-sm">
                Ultrabooks, 4K Monitors & ANC Audio
              </h3>
              <p className="text-sm text-slate-300 mt-2 max-w-sm">
                Save up to ৳16,000 with official warranty and 0% EMI-ready invoicing.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onSelectCategory('computers-laptops')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-orange-400 transition-colors"
              >
                Shop Computers & Laptops
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl p-8 bg-gradient-to-br from-[#EA580C] to-[#C2410C] text-white flex flex-col justify-between min-h-[220px]">
            <div>
              <p className="text-xs font-semibold text-orange-100 uppercase tracking-wider mb-2">
                Festival & Street Style
              </p>
              <h3 className="font-display text-2xl font-bold leading-snug max-w-sm">
                Artisan Panjabi, Footwear & Daily Carry
              </h3>
              <p className="text-sm text-orange-50/90 mt-2 max-w-sm">
                Use voucher code <span className="font-mono font-semibold">DHAKA200</span> for ৳200 off orders above ৳1,500.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onSelectCategory('fashion-clothing')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-navy-950 transition-colors"
              >
                Explore Fashion & Shoes
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Recently Viewed Products */}
      {recentlyViewedProducts.length > 0 && (
        <section className="max-w-[1380px] mx-auto px-4 md:px-6">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0B1F3A] dark:text-white tracking-tight">
                Recently Viewed
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Pick up right where you left off
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentlyViewedProducts.map((product) => (
              <ProductCard key={product.id} product={product} onOpen={onOpenProduct} />
            ))}
          </div>
        </section>
      )}

      {/* 7. Featured Brands */}
      <section className="max-w-[1380px] mx-auto px-4 md:px-6">
        <div className="mb-6">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A] dark:text-white tracking-tight">
            Featured Brands
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Official partners and trusted local labels
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
          {FEATURED_BRANDS.map((b) => (
            <button
              key={b.name}
              type="button"
              onClick={() => onSelectBrand(b.name)}
              className="group p-4 rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-800/80 text-center hover:border-orange-500/60 transition-colors"
            >
              <p className="font-display text-base font-extrabold tracking-tight text-[#0B1F3A] dark:text-white group-hover:text-orange-500 transition-colors">
                {b.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{b.origin}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
