import React, { useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, FEATURED_BRANDS, PRODUCTS, getCategoryById } from '../data/catalog';
import { CategoryId, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { getDiscountPercent } from '../lib/format';

interface CatalogViewProps {
  selectedCategory: CategoryId | 'all';
  searchQuery: string;
  brandFilter: string;
  tagFilter: 'all' | 'flash' | 'offer';
  onChangeCategory: (cat: CategoryId | 'all') => void;
  onChangeSearch: (q: string) => void;
  onChangeBrand: (b: string) => void;
  onChangeTag: (t: 'all' | 'flash' | 'offer') => void;
  onOpenProduct: (p: Product) => void;
}

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

export const CatalogView: React.FC<CatalogViewProps> = ({
  selectedCategory,
  searchQuery,
  brandFilter,
  tagFilter,
  onChangeCategory,
  onChangeSearch,
  onChangeBrand,
  onChangeTag,
  onOpenProduct,
}) => {
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(200000);
  const [minRating, setMinRating] = useState<number>(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      if (brandFilter && p.brand.toLowerCase() !== brandFilter.toLowerCase()) return false;
      if (tagFilter !== 'all' && !p.tags.includes(tagFilter)) return false;
      if (p.price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (q) {
        const hay = `${p.title} ${p.brand} ${p.description} ${p.categoryId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        sorted.sort(
          (a, b) =>
            getDiscountPercent(b.price, b.originalPrice) -
            getDiscountPercent(a.price, a.originalPrice)
        );
        break;
      default:
        break;
    }
    return sorted;
  }, [selectedCategory, searchQuery, brandFilter, tagFilter, maxPrice, minRating, sortBy]);

  const activeCategoryMeta = selectedCategory !== 'all' ? getCategoryById(selectedCategory) : undefined;

  const resetAll = () => {
    onChangeCategory('all');
    onChangeSearch('');
    onChangeBrand('');
    onChangeTag('all');
    setMaxPrice(200000);
    setMinRating(0);
    setSortBy('featured');
  };

  const FiltersPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Category
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onChangeCategory('all')}
            className={`w-full text-left px-2.5 py-1.5 rounded-md text-sm transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#0B1F3A] dark:bg-orange-500 text-white font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onChangeCategory(cat.id)}
              className={`w-full text-left px-2.5 py-1.5 rounded-md text-sm transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#0B1F3A] dark:bg-orange-500 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
        <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Deal Type
        </h3>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'flash', label: 'Flash Sale' },
            { id: 'offer', label: 'Special Offers' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeTag(opt.id as 'all' | 'flash' | 'offer')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                tagFilter === opt.id
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-100 dark:bg-[#192842] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400">
            Max Price
          </h3>
          <span className="font-mono tabular-nums text-xs font-semibold text-[#0B1F3A] dark:text-orange-400">
            ৳{maxPrice.toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min={2000}
          max={200000}
          step={2000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum price filter"
          className="w-full accent-orange-500"
        />
        <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
          <span>৳2,000</span>
          <span>৳2,00,000</span>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
        <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Brand
        </h3>
        <select
          value={brandFilter}
          onChange={(e) => onChangeBrand(e.target.value)}
          aria-label="Filter by brand"
          className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#131F34] border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="">All Brands</option>
          {FEATURED_BRANDS.map((b) => (
            <option key={b.name} value={b.name}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
        <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Minimum Rating
        </h3>
        <div className="space-y-1.5">
          {[0, 4.5, 4.8].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setMinRating(r)}
              className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                minRating === r
                  ? 'bg-[#0B1F3A] dark:bg-orange-500 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {r === 0 ? 'Any rating' : `${r.toFixed(1)} stars & up`}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={resetAll}
        className="w-full py-2 text-xs font-semibold text-orange-600 dark:text-orange-400 border border-orange-500/30 rounded-lg hover:bg-orange-500/10 transition-colors"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-[1380px] mx-auto px-4 md:px-6 pt-8">
      {/* Page Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800 mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-[#0B1F3A] dark:text-white tracking-tight">
            {activeCategoryMeta
              ? activeCategoryMeta.name
              : tagFilter === 'flash'
              ? 'Flash Sale Drops'
              : tagFilter === 'offer'
              ? 'Special Offers'
              : searchQuery
              ? `Results for “${searchQuery}”`
              : brandFilter
              ? `${brandFilter} Official Store`
              : 'All Products'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Showing {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                className="ml-3 text-orange-600 dark:text-orange-400 font-semibold hover:underline"
              >
                Clear search
              </button>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm font-medium flex items-center gap-2"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Sort products"
            className="h-10 px-3 rounded-lg bg-white dark:bg-[#111B2E] border border-slate-300 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-32 p-5 rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-800/80">
            {FiltersPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="p-12 rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 text-center">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                No products match your filters
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Try broadening your price ceiling or clearing a category filter.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="px-5 py-2.5 rounded-lg bg-[#0B1F3A] dark:bg-orange-500 text-white text-sm font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpen={onOpenProduct}
                  showFlashProgress={tagFilter === 'flash'}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white dark:bg-[#0E1729] h-full p-6 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-lg font-bold text-[#0B1F3A] dark:text-white">
                Filter Products
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FiltersPanel}
          </div>
        </div>
      )}
    </div>
  );
};
