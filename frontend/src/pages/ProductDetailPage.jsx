import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Heart,
  Store,
  ShieldCheck,
  Truck,
  ArrowLeft,
  CheckCircle2,
  MessageSquarePlus,
} from 'lucide-react';
import api, { formatINR, formatDate, getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import RatingStars from '../components/RatingStars';
import StatusBadge from '../components/StatusBadge';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComments, setReviewComments] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadProduct = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(`/catalog/products/${id}`);
      setData(res.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
    window.scrollTo(0, 0);
  }, [loadProduct]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  if (!data?.product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="card p-10">
          <h1 className="text-2xl font-bold text-navy-900">Product Not Found</h1>
          <p className="mt-2 text-sm text-slate-500">This item may have been removed or deactivated.</p>
          <Link to="/products" className="btn-primary mt-5">Back to Products</Link>
        </div>
      </div>
    );
  }

  const { product, reviews, relatedProducts } = data;
  const isWishlisted = wishlistIds.includes(product.product_id);
  const outOfStock = Number(product.stock_quantity) <= 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated || user?.role !== 'customer') {
      toast.info('Please log in as a customer to add products to your cart.');
      navigate('/auth', { state: { defaultRole: 'customer' } });
      return;
    }
    try {
      const res = await addToCart(product.product_id, qty);
      toast.success(res.message);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated || user?.role !== 'customer') {
      toast.info('Please log in as a customer to save to wishlist.');
      navigate('/auth', { state: { defaultRole: 'customer' } });
      return;
    }
    try {
      const res = await toggleWishlist(product.product_id);
      toast.success(res.message);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated || user?.role !== 'customer') {
      toast.info('Please log in as a customer to write a review.');
      navigate('/auth');
      return;
    }
    try {
      setSubmitting(true);
      const res = await api.post('/reviews', {
        product_id: product.product_id,
        rating,
        review_title: reviewTitle,
        review_comments: reviewComments,
      });
      toast.success(res.data.message);
      setReviewTitle('');
      setReviewComments('');
      setRating(5);
      loadProduct();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-brand-orange">
        <ArrowLeft className="h-4 w-4" /> Back to Products
      </Link>

      {/* Main Product Section */}
      <div className="mt-5 grid gap-8 lg:grid-cols-12">
        {/* Image */}
        <div className="lg:col-span-6">
          <div className="card relative overflow-hidden p-3">
            <img
              src={product.product_image}
              alt={product.product_name}
              className="aspect-[4/3] w-full rounded-xl object-cover"
            />
            {Number(product.discount_percent) > 0 && (
              <span className="absolute left-6 top-6 rounded-xl bg-brand-orange px-3 py-1.5 text-xs font-extrabold text-white shadow">
                SAVE {Math.round(product.discount_percent)}%
              </span>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/products?category=${encodeURIComponent(product.category_slug)}`}
              className="rounded-full bg-navy-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-navy-800 hover:bg-navy-100"
            >
              {product.category_name}
            </Link>
            <StatusBadge status={product.availability_status} />
            <span className="text-xs text-slate-400">Product ID #{product.product_id}</span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-navy-900 sm:text-3xl">
            {product.product_name}
          </h1>

          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5">
              <RatingStars rating={product.product_rating} size="md" />
              <span className="font-bold text-navy-900">{Number(product.product_rating || 0).toFixed(2)}</span>
            </div>
            <span className="text-slate-400">·</span>
            <a href="#reviews" className="font-medium text-navy-600 hover:text-brand-orange">
              {product.review_count} verified review{product.review_count === 1 ? '' : 's'}
            </a>
            <span className="text-slate-400">·</span>
            <span className="text-slate-600">Brand: <strong>{product.brand}</strong></span>
          </div>

          {/* Price Block */}
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-navy-900">{formatINR(product.price)}</span>
              {product.original_price && Number(product.original_price) > Number(product.price) && (
                <>
                  <span className="text-base text-slate-400 line-through">{formatINR(product.original_price)}</span>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    You save {formatINR(Number(product.original_price) - Number(product.price))}
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">Inclusive of demo platform pricing · 18% GST applied at checkout</p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-sm font-bold text-navy-900 hover:bg-slate-200 rounded-l-xl"
                >
                  −
                </button>
                <span className="min-w-[2.5rem] text-center text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock_quantity || 1, q + 1))}
                  className="px-3.5 py-2.5 text-sm font-bold text-navy-900 hover:bg-slate-200 rounded-r-xl"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={outOfStock}
                className="btn-primary flex-1 py-3 text-sm"
              >
                <ShoppingCart className="h-4 w-4" />
                {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                aria-label="Toggle wishlist"
                className={`flex h-11 w-11 items-center justify-center rounded-xl border transition ${
                  isWishlisted
                    ? 'border-rose-300 bg-rose-50 text-rose-600'
                    : 'border-slate-300 bg-white text-slate-600 hover:border-rose-300 hover:text-rose-500'
                }`}
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <p className="mt-3 text-xs font-medium text-slate-600">
              Available Stock: <strong className="text-navy-900">{product.stock_quantity} unit(s)</strong>
            </p>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-600">{product.description}</p>

          {/* Seller & Delivery info */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs">
              <Store className="h-4 w-4 shrink-0 text-brand-orange" />
              <div>
                <p className="text-slate-400">Sold by</p>
                <p className="font-bold text-navy-900">{product.store_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs">
              <Truck className="h-4 w-4 shrink-0 text-navy-700" />
              <div>
                <p className="text-slate-400">Delivery</p>
                <p className="font-bold text-navy-900">Free over ₹999</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <p className="text-slate-400">Warranty</p>
                <p className="font-bold text-navy-900">Verified Seller</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section id="reviews" className="mt-14 grid gap-8 lg:grid-cols-12">
        {/* Submit Review */}
        <div className="lg:col-span-5">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-navy-900">
              <MessageSquarePlus className="h-5 w-5 text-brand-orange" /> Write a Review
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Submitting updates <code className="rounded bg-slate-100 px-1">product_rating</code> automatically via Oracle compound trigger <code className="rounded bg-slate-100 px-1">trg_review_rating_sync</code>.
            </p>

            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Your Rating</label>
                <RatingStars rating={rating} size="lg" interactive onChange={setRating} />
              </div>
              <div>
                <label htmlFor="review-title" className="mb-1 block text-xs font-bold text-slate-700">Headline (optional)</label>
                <input
                  id="review-title"
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Summarize your experience"
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="review-comments" className="mb-1 block text-xs font-bold text-slate-700">Review Comments</label>
                <textarea
                  id="review-comments"
                  rows={4}
                  required
                  minLength={5}
                  value={reviewComments}
                  onChange={(e) => setReviewComments(e.target.value)}
                  placeholder="Share what you liked or disliked about this product..."
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full">
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>

        {/* Review List */}
        <div className="lg:col-span-7">
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <h2 className="text-lg font-extrabold text-navy-900">
                Customer Reviews ({reviews.length})
              </h2>
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-800">
                <span>{Number(product.product_rating || 0).toFixed(2)}</span>
                <RatingStars rating={product.product_rating} size="sm" />
              </div>
            </div>

            {reviews.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No reviews yet. Be the first customer to review this product!
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {reviews.map((rev) => (
                  <article key={rev.review_id} className="py-4 first:pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                          {rev.customer_name?.[0] || 'C'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-navy-900">{rev.customer_name}</p>
                          <p className="flex items-center gap-1 text-[11px] text-emerald-600">
                            <CheckCircle2 className="h-3 w-3" /> Verified Customer · {formatDate(rev.review_date)}
                          </p>
                        </div>
                      </div>
                      <RatingStars rating={rev.rating} size="sm" />
                    </div>
                    {rev.review_title && (
                      <h3 className="mt-2.5 text-sm font-bold text-navy-900">{rev.review_title}</h3>
                    )}
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{rev.review_comments}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts?.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-extrabold text-navy-900">Related Products</h2>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.product_id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
