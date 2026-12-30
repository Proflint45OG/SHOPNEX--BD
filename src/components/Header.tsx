import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  Heart,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../data/catalog';
import { CategoryId, Product } from '../types';
import { useStore } from '../lib/storeContext';
import { formatBDT } from '../lib/format';
import { CategoryIcon } from './CategoryIcon';

interface HeaderProps {
  activeCategory: CategoryId | 'all';
  onGoHome: () => void;
  onSelectCategory: (cat: CategoryId | 'all') => void;
  onSearchSubmit: (query: string) => void;
  onOpenProduct: (product: Product) => void;
  onOpenAccount: (tab?: 'profile' | 'orders' | 'wishlist' | 'admin') => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeCategory,
  onGoHome,
  onSelectCategory,
  onSearchSubmit,
  onOpenProduct,
  onOpenAccount,
}) => {
  const {
    theme,
    toggleTheme,
    user,
    cartCount,
    setCartDrawerOpen,
    wishlist,
  } = useStore();

  const [promoVisible, setPromoVisible] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const suggestions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) {
      return {
        products: PRODUCTS.filter((p) => p.tags.includes('trending')).slice(0, 4),
        categories: CATEGORIES.slice(0, 4),
      };
    }
    return {
      products: PRODUCTS.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryId.toLowerCase().includes(q)
      ).slice(0, 5),
      categories: CATEGORIES.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 3),
    };
  }, [searchText]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    onSearchSubmit(searchText.trim());
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#0B1424]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
      {/* Slim Dismissible Promo Bar (<= 36px) */}
      {promoVisible && (
        <div className="bg-[#0B1F3A] text-white h-8 px-4 flex items-center justify-center relative text-xs">
          <p className="truncate pr-6">
            Free delivery inside Dhaka on orders over <span className="font-mono tabular-nums font-medium">৳5,000</span>
            <span className="mx-2 text-white/40" aria-hidden="true">·</span>
            Use code <span className="font-mono font-semibold text-orange-400">SHOPNEX10</span> for 10% off
          </p>
          <button
            type="button"
            onClick={() => setPromoVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-white/70 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Header Row */}
      <div className="max-w-[1380px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open categories menu"
            className="md:hidden p-2 -ml-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-md"
          >
            <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" aria-hidden="true">
              <rect width="28" height="28" rx="7" fill="#0B1F3A" className="dark:fill-orange-500" />
              <path d="M8 10.5H20L18.6 20H9.4L8 10.5Z" fill="#F97316" className="dark:fill-[#0B1F3A]" />
              <path d="M11 10.5V8.8C11 7.25 12.34 6 14 6C15.66 6 17 7.25 17 8.8V10.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            </svg>
            <span className="font-display text-lg md:text-xl font-extrabold tracking-tight text-[#0B1F3A] dark:text-white">
              SHOPNEX <span className="text-orange-500">BD</span>
            </span>
          </button>
        </div>

        {/* Zone 2: Large Search Bar with Live Product Suggestions */}
        <div ref={searchRef} className="hidden md:block flex-1 max-w-2xl relative">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchText}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchText(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search phones, laptops, Nike runners, Panjabi, brands..."
              aria-label="Search products"
              className="w-full h-10 pl-10 pr-24 rounded-lg bg-slate-100/90 dark:bg-[#131F34] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 border border-slate-200 dark:border-slate-700/80 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => setSearchText('')}
                aria-label="Clear search"
                className="absolute right-20 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1.5 h-7 px-3.5 rounded-md bg-[#0B1F3A] dark:bg-orange-500 text-white text-xs font-semibold hover:bg-[#16345C] dark:hover:bg-orange-600 transition-colors whitespace-nowrap"
            >
              Search
            </button>
          </form>

          {searchFocused && (
            <div className="absolute left-0 right-0 top-12 rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden z-50">
              {suggestions.categories.length > 0 && (
                <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-[11px] font-semibold text-slate-400 mb-1.5">Categories</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {suggestions.categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          onSelectCategory(cat.id);
                        }}
                        className="text-xs font-medium text-[#0B1F3A] dark:text-slate-200 hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="py-2">
                <p className="px-4 pb-1 text-[11px] font-semibold text-slate-400">
                  {searchText.trim() ? 'Matching Products' : 'Popular Right Now'}
                </p>
                {suggestions.products.length === 0 ? (
                  <p className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                    No direct matches for “{searchText}”. Press Enter to explore full catalog.
                  </p>
                ) : (
                  suggestions.products.map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => {
                        setSearchFocused(false);
                        onOpenProduct(prod);
                      }}
                      className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {prod.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {prod.brand} · {prod.rating.toFixed(1)} rating
                        </p>
                      </div>
                      <span className="font-mono tabular-nums text-sm font-semibold text-[#0B1F3A] dark:text-orange-400 shrink-0">
                        {formatBDT(prod.price)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Zone 3: Actions Cluster */}
        <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'light' ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
          </button>

          <button
            type="button"
            onClick={() => onOpenAccount('wishlist')}
            aria-label="Open wishlist"
            className="relative w-10 h-10 rounded-lg hidden sm:flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Heart className="w-[18px] h-[18px]" />
            {wishlist.length > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-orange-500 text-white text-[10px] font-mono font-semibold flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenAccount('profile')}
            aria-label="Account"
            className="h-10 px-2.5 md:px-3 rounded-lg flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Account'}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover"
              />
            ) : (
              <UserIcon className="w-[18px] h-[18px]" />
            )}
            <span className="hidden lg:inline max-w-[110px] truncate">
              {user ? user.displayName?.split(' ')[0] || 'Account' : 'Account'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            aria-label="Open shopping cart"
            className="h-10 px-3.5 rounded-lg bg-[#0B1F3A] dark:bg-orange-500 text-white text-sm font-semibold flex items-center gap-2 hover:bg-[#16345C] dark:hover:bg-orange-600 transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="font-mono tabular-nums text-xs bg-white/15 px-1.5 py-0.5 rounded">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Search Input */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search products or brands..."
            aria-label="Search products"
            className="w-full h-10 pl-9 pr-20 rounded-lg bg-slate-100 dark:bg-[#131F34] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 border border-slate-200 dark:border-slate-700/80 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <button
            type="submit"
            className="absolute right-1.5 h-7 px-3 rounded-md bg-[#0B1F3A] dark:bg-orange-500 text-white text-xs font-semibold"
          >
            Go
          </button>
        </form>
      </div>

      {/* Clean Single-Line Category Navigation Strip */}
      <nav
        aria-label="Product categories"
        className="border-t border-slate-100 dark:border-slate-800/80 bg-white dark:bg-[#0B1424]"
      >
        <div className="max-w-[1380px] mx-auto px-4 md:px-6 flex items-center gap-6 overflow-x-auto no-scrollbar h-10">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`text-xs font-semibold whitespace-nowrap shrink-0 h-full border-b-2 transition-colors ${
              activeCategory === 'all'
                ? 'border-orange-500 text-[#0B1F3A] dark:text-white'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0B1F3A] dark:hover:text-white'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`text-xs font-medium whitespace-nowrap shrink-0 h-full border-b-2 transition-colors ${
                activeCategory === cat.id
                  ? 'border-orange-500 text-[#0B1F3A] dark:text-white'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0B1F3A] dark:hover:text-white'
              }`}
            >
              {cat.shortName}
            </button>
          ))}
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white dark:bg-[#0E1729] p-5 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
              <span className="font-display text-lg font-extrabold text-[#0B1F3A] dark:text-white">
                SHOPNEX <span className="text-orange-500">BD</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-400 mb-3">Shop by Category</p>
            <div className="space-y-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat.id);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                >
                  <CategoryIcon name={cat.iconName} className="w-4 h-4 text-orange-500" />
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <button
                type="button"
                onClick={() => {
                  onOpenAccount('wishlist');
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span className="flex items-center gap-2.5">
                  <Heart className="w-4 h-4" />
                  Wishlist
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500">{wishlist.length}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
