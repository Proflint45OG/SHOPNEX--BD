import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { Product, ProductReview } from '../types';
import { getCategoryById, getRelatedProducts } from '../data/catalog';
import { formatBDT, formatShortDate, getDiscountPercent } from '../lib/format';
import { useStore } from '../lib/storeContext';
import { ProductVisual } from '../components/ProductVisual';
import { ProductCard } from '../components/ProductCard';
import { OperationType, db, handleFirestoreError, sanitizeId } from '../lib/firebase';

interface Props {
  product: Product;
  onBackToCatalog: () => void;
  onSelectCategory: (catId: Product['categoryId']) => void;
  onOpenProduct: (p: Product) => void;
  onBuyNow: () => void;
}

export const ProductDetailView: React.FC<Props> = ({
  product,
  onBackToCatalog,
  onSelectCategory,
  onOpenProduct,
  onBuyNow,
}) => {
  const {
    user,
    signInWithGoogle,
    addToCart,
    isWishlisted,
    toggleWishlist,
    recordRecentlyViewed,
    showToast,
  } = useStore();

  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || '');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || '');
  const [quantity, setQuantity] = useState(1);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);

  // Reviews loaded from Firestore + initial catalog seed reviews
  const [liveReviews, setLiveReviews] = useState<ProductReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setSelectedColor(product.colors[0]?.name || '');
    setSelectedSize(product.sizes[0] || '');
    setQuantity(1);
    setActiveGalleryIdx(0);
    recordRecentlyViewed(product.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product, recordRecentlyViewed]);

  useEffect(() => {
    let cancelled = false;
    const fetchReviews = async () => {
      setReviewsLoading(true);
      const path = `products/${product.id}/reviews`;
      try {
        const q = query(
          collection(db, 'products', product.id, 'reviews'),
          orderBy('createdAt', 'desc'),
          limit(25)
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const rows: ProductReview[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            productId: data.productId,
            userId: data.userId,
            authorName: data.authorName,
            rating: data.rating,
            title: data.title,
            comment: data.comment,
            verifiedPurchase: Boolean(data.verifiedPurchase),
            createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
          };
        });
        setLiveReviews(rows);
      } catch (error) {
        console.error('Review load skipped:', error);
      } finally {
        if (!cancelled) setReviewsLoading(false);
      }
    };
    fetchReviews();
    return () => {
      cancelled = true;
    };
  }, [product.id]);

  const gallery = useMemo(() => {
    if (product.gallery && product.gallery.length > 0) return product.gallery;
    return [
      { label: 'Front View', image: product.image, note: 'Primary studio silhouette' },
      { label: 'Detail View', image: product.image, scale: 'scale-115', note: 'Finish & material texture' },
      { label: 'Studio Contrast', image: product.image, filter: 'contrast-105 brightness-95', note: 'Alternate lighting frame' },
    ];
  }, [product]);

  const category = getCategoryById(product.categoryId);
  const related = useMemo(() => getRelatedProducts(product, 4), [product]);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const wished = isWishlisted(product.id);
  const totalReviewCount = product.reviewCount + liveReviews.length;

  const handleAddToCart = async () => {
    await addToCart(product, selectedColor, selectedSize, quantity, true);
  };

  const handleBuyNow = async () => {
    await addToCart(product, selectedColor, selectedSize, quantity, false);
    onBuyNow();
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      await signInWithGoogle();
      return;
    }
    if (reviewTitle.trim().length < 2 || reviewComment.trim().length < 5) {
      showToast('Please write a short title and review comment.', 'error');
      return;
    }
    setSubmittingReview(true);
    const reviewId = sanitizeId(`rev_${user.uid}_${Date.now()}`);
    const path = `products/${product.id}/reviews/${reviewId}`;
    try {
      await setDoc(doc(db, 'products', product.id, 'reviews', reviewId), {
        productId: product.id,
        userId: user.uid,
        authorName: (user.displayName || 'Verified Shopper').slice(0, 80),
        rating: reviewRating,
        title: reviewTitle.trim().slice(0, 120),
        comment: reviewComment.trim().slice(0, 1000),
        verifiedPurchase: true,
        createdAt: serverTimestamp(),
      });
      setLiveReviews((prev) => [
        {
          id: reviewId,
          productId: product.id,
          userId: user.uid,
          authorName: user.displayName || 'Verified Shopper',
          rating: reviewRating,
          title: reviewTitle.trim(),
          comment: reviewComment.trim(),
          verifiedPurchase: true,
          createdAtMs: Date.now(),
        },
        ...prev,
      ]);
      setReviewTitle('');
      setReviewComment('');
      setReviewRating(5);
      showToast('Thank you! Your review is now live.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setSubmittingReview(false);
    }
  };

  const activeFrame = gallery[activeGalleryIdx] || gallery[0];

  return (
    <div className="max-w-[1380px] mx-auto px-4 md:px-6 pt-6 md:pt-8 space-y-14">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 overflow-x-auto no-scrollbar">
        <button type="button" onClick={onBackToCatalog} className="hover:text-orange-500 whitespace-nowrap">
          Catalog
        </button>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        {category && (
          <>
            <button
              type="button"
              onClick={() => onSelectCategory(category.id)}
              className="hover:text-orange-500 whitespace-nowrap"
            >
              {category.name}
            </button>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </>
        )}
        <span className="text-slate-800 dark:text-slate-200 font-medium truncate">{product.title}</span>
      </nav>

      {/* Main Contiguous Purchase Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Sticky Multi-Image Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-32 space-y-3.5">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-white dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-800/80">
            <ProductVisual
              image={activeFrame.image || product.image}
              visual={product.visual}
              alt={`${product.title} - ${activeFrame.label}`}
              className="w-full h-full"
              imgClassName={`object-cover ${activeFrame.scale || ''} ${activeFrame.filter || ''}`}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {gallery.map((frame, idx) => (
              <button
                key={frame.label}
                type="button"
                onClick={() => setActiveGalleryIdx(idx)}
                className={`rounded-xl overflow-hidden border-2 text-left transition-all ${
                  idx === activeGalleryIdx
                    ? 'border-orange-500 ring-2 ring-orange-500/20'
                    : 'border-slate-200 dark:border-slate-800 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="aspect-[4/3]">
                  <ProductVisual
                    image={frame.image || product.image}
                    visual={product.visual}
                    alt={frame.label}
                    className="w-full h-full"
                    imgClassName={`object-cover ${frame.scale || ''} ${frame.filter || ''}`}
                  />
                </div>
                <p className="px-2.5 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate bg-white dark:bg-[#111B2E]">
                  {frame.label}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
              <span className="font-semibold uppercase tracking-wide text-orange-600 dark:text-orange-400">
                {product.brand}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">SKU: {product.sku}</span>
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold text-[#0B1F3A] dark:text-white tracking-tight leading-tight">
              {product.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5 mt-3 text-sm text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-900 dark:text-white">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{totalReviewCount} ratings</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.soldCount} sold</span>
              <span aria-hidden="true">·</span>
              <span className={product.stock > 5 ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-orange-600 font-medium'}>
                {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
              </span>
            </div>
          </div>

          {/* Pricing Block */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-800/80">
            <div className="flex items-baseline gap-3">
              <span className="font-mono tabular-nums text-3xl font-bold text-[#0B1F3A] dark:text-white">
                {formatBDT(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="font-mono tabular-nums text-base text-slate-400 line-through">
                    {formatBDT(product.originalPrice)}
                  </span>
                  <span className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                    Save {formatBDT(product.originalPrice - product.price)} ({discount}%)
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Inclusive of all taxes · Eligible for voucher <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">SHOPNEX10</span>
            </p>
          </div>

          {/* Color Variants */}
          {product.colors.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
                Color: <span className="text-slate-900 dark:text-white">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-2 transition-all ${
                      selectedColor === c.name
                        ? 'border-orange-500 bg-orange-500/10 text-[#0B1F3A] dark:text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size / Storage Variants */}
          {product.sizes.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
                {product.sizeLabel}: <span className="text-slate-900 dark:text-white">{selectedSize}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`h-9 px-4 rounded-lg border text-xs font-semibold transition-all ${
                      selectedSize === s
                        ? 'border-[#0B1F3A] dark:border-orange-500 bg-[#0B1F3A] dark:bg-orange-500 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center h-12 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B2E]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-l-lg"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-mono tabular-nums text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-r-lg"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 h-12 px-5 rounded-lg bg-[#0B1F3A] dark:bg-[#1B355B] hover:bg-[#153159] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`w-12 h-12 rounded-lg border flex items-center justify-center transition-colors ${
                  wished
                    ? 'border-orange-500 bg-orange-500 text-white'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-slate-600 dark:text-slate-300 hover:border-orange-500 hover:text-orange-500'
                }`}
              >
                <Heart className={`w-5 h-5 ${wished ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full h-12 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors"
            >
              Buy Now · {formatBDT(product.price * quantity)}
            </button>
          </div>

          {/* Delivery & Warranty */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3 text-sm text-slate-600 dark:text-slate-400">
            <div className="flex items-start gap-3">
              <Truck className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
              <p>
                <span className="font-semibold text-slate-900 dark:text-white">Delivery:</span>{' '}
                Inside Dhaka ৳70 (free over ৳5,000) · Outside Dhaka ৳130 nationwide.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
              <p>
                <span className="font-semibold text-slate-900 dark:text-white">Protection:</span>{' '}
                {product.warranty} · Cash on Delivery & 7-Day Easy Return.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Description, Highlights & Specifications */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A] dark:text-white">
            Product Overview
          </h2>
          <p className="text-sm md:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            {product.description}
          </p>
          <ul className="space-y-2.5 pt-2">
            {product.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A] dark:text-white mb-4">
            Specifications
          </h2>
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E]">
            {product.specs.map((spec, i) => (
              <div
                key={spec.label}
                className={`flex justify-between gap-4 px-4 py-3 text-sm ${
                  i !== product.specs.length - 1 ? 'border-b border-slate-100 dark:border-slate-800' : ''
                }`}
              >
                <span className="text-slate-500 dark:text-slate-400">{spec.label}</span>
                <span className="font-medium text-slate-900 dark:text-slate-100 text-right tabular-nums">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews (Firestore + Seeded Reviews) */}
      <section className="pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A] dark:text-white mb-2">
            Customer Reviews
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Average <span className="font-mono font-semibold text-slate-900 dark:text-white">{product.rating.toFixed(1)}</span> out of 5 across <span className="tabular-nums">{totalReviewCount}</span> ratings.
          </p>

          <form
            onSubmit={handleSubmitReview}
            className="p-5 rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 space-y-4"
          >
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Write a Review
            </h3>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                  className="p-1"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= reviewRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
            <input
              type="text"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Headline (e.g. Fast delivery to Dhaka)"
              maxLength={120}
              required
              className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your honest experience with build quality, battery, or fit..."
              rows={3}
              maxLength={1000}
              required
              className="w-full p-3 rounded-lg bg-slate-50 dark:bg-[#0B1424] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full h-10 rounded-lg bg-[#0B1F3A] dark:bg-orange-500 text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
            >
              {user
                ? submittingReview
                  ? 'Posting...'
                  : 'Submit Review'
                : 'Sign in with Google to Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviewsLoading && (
            <p className="text-xs text-slate-500">Loading latest customer reviews...</p>
          )}
          {liveReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-5 rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-800/80"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  ))}
                  <span className="ml-2 font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {rev.title}
                  </span>
                </div>
                <span className="text-xs text-slate-400 shrink-0">
                  {formatShortDate(rev.createdAtMs)}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {rev.comment}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                {rev.authorName} · Verified Buyer
              </p>
            </div>
          ))}
          {product.seedReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-5 rounded-xl bg-white dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-800/80"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  ))}
                  <span className="ml-2 font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {rev.title}
                  </span>
                </div>
                <span className="text-xs text-slate-400 shrink-0">{rev.dateLabel}</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {rev.comment}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                {rev.authorName} · Verified Buyer
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Products */}
      <section className="pt-8 border-t border-slate-200 dark:border-slate-800">
        <h2 className="font-display text-xl font-bold text-[#0B1F3A] dark:text-white mb-6">
          Related Products
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} onOpen={onOpenProduct} />
          ))}
        </div>
      </section>
    </div>
  );
};
