import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { formatINR, getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const FALLBACK_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#eef2f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial,sans-serif" font-size="28" fill="#182f5f" font-weight="bold">NexaMart Product</text></svg>`
  );

export default function ProductCard({ product }) {
  const { user, isAuthenticated } = useAuth();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const isWishlisted = wishlistIds.includes(product.product_id);
  const outOfStock = Number(product.stock_quantity) <= 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated || user?.role !== 'customer') {
      toast.info('Please sign in as a customer to add items to cart.');
      navigate('/auth', { state: { defaultRole: 'customer' } });
      return;
    }
    try {
      const res = await addToCart(product.product_id, 1);
      toast.success(res.message);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated || user?.role !== 'customer') {
      toast.info('Please sign in as a customer to save items to wishlist.');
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

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:border-navy-200 hover:shadow-card-hover">
      <Link to={`/products/${product.product_id}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={product.product_image}
          alt={product.product_name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMG;
          }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {/* Discount badge */}
        {Number(product.discount_percent) > 0 && (
          <span className="absolute left-3 top-3 rounded-lg bg-brand-orange px-2.5 py-1 text-xs font-bold text-white shadow-sm">
            {Math.round(product.discount_percent)}% OFF
          </span>
        )}

        {/* Wishlist button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur transition ${
            isWishlisted
              ? 'border-rose-200 bg-rose-50 text-rose-600'
              : 'border-white/70 bg-white/90 text-slate-600 hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-navy-950/60">
            <span className="rounded-lg bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-rose-700">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate font-semibold uppercase tracking-wide text-navy-600">
            {product.category_name}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
            <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />
            {Number(product.product_rating || 0).toFixed(1)}
          </span>
        </div>

        <Link
          to={`/products/${product.product_id}`}
          className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-navy-900 transition hover:text-brand-orange"
        >
          {product.product_name}
        </Link>

        <p className="mt-1 text-xs text-slate-500">
          {product.brand} · <span className="text-slate-400">{product.store_name}</span>
        </p>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-navy-900">{formatINR(product.price)}</span>
            {product.original_price && Number(product.original_price) > Number(product.price) && (
              <span className="text-xs text-slate-400 line-through">
                {formatINR(product.original_price)}
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between text-xs">
            <span
              className={`font-medium ${
                outOfStock
                  ? 'text-rose-600'
                  : Number(product.stock_quantity) <= 10
                  ? 'text-amber-600'
                  : 'text-emerald-600'
              }`}
            >
              {outOfStock
                ? 'Unavailable'
                : Number(product.stock_quantity) <= 10
                ? `Only ${product.stock_quantity} left`
                : 'In Stock'}
            </span>
            <span className="text-slate-400">{product.review_count || 0} reviews</span>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={outOfStock}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-brand-orange disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {outOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
