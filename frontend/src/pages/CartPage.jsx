import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck, Plus, Minus } from 'lucide-react';
import { formatINR, getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function CartPage() {
  const { isAuthenticated, user } = useAuth();
  const { cart, updateCartItem, removeCartItem, clearCart } = useCart();
  const toast = useToast();

  if (!isAuthenticated || user?.role !== 'customer') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="card p-10">
          <ShoppingBag className="mx-auto h-12 w-12 text-brand-orange" />
          <h1 className="mt-4 text-2xl font-extrabold text-navy-900">Sign in to view your Cart</h1>
          <p className="mt-2 text-sm text-slate-500">
            Your shopping cart is stored directly in Oracle SQL (<code className="rounded bg-slate-100 px-1">CART</code> &amp; <code className="rounded bg-slate-100 px-1">CART_ITEM</code> tables) linked to your customer account.
          </p>
          <Link to="/auth" state={{ defaultRole: 'customer' }} className="btn-primary mt-6">
            Login / Register as Customer
          </Link>
        </div>
      </div>
    );
  }

  const { items, summary } = cart;

  const handleQty = async (itemId, nextQty) => {
    if (nextQty < 1) return;
    try {
      await updateCartItem(itemId, nextQty);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleRemove = async (itemId) => {
    try {
      const res = await removeCartItem(itemId);
      toast.success(res.message);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleClear = async () => {
    try {
      await clearCart();
      toast.info('Cart cleared.');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">Shopping Cart</p>
          <h1 className="mt-1 text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Your Bag ({summary.item_count} item{summary.item_count === 1 ? '' : 's'})
          </h1>
        </div>
        {items.length > 0 && (
          <button type="button" onClick={handleClear} className="text-xs font-semibold text-rose-600 hover:underline">
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="card mt-8 flex flex-col items-center justify-center p-14 text-center">
          <ShoppingBag className="h-14 w-14 text-slate-300" />
          <h2 className="mt-4 text-xl font-bold text-navy-900">Your shopping cart is empty</h2>
          <p className="mt-1 text-sm text-slate-500">Explore our categories and add your favorite products.</p>
          <Link to="/products" className="btn-primary mt-6">
            Start Shopping <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div key={item.cart_item_id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <Link to={`/products/${item.product_id}`} className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  <img src={item.product_image} alt={item.product_name} className="h-full w-full object-cover" />
                </Link>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-navy-600">{item.category_name}</p>
                  <Link to={`/products/${item.product_id}`} className="mt-0.5 block truncate text-sm font-bold text-navy-900 hover:text-brand-orange">
                    {item.product_name}
                  </Link>
                  <p className="text-xs text-slate-500">Seller: {item.store_name} · Stock: {item.stock_quantity}</p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-base font-extrabold text-navy-900">{formatINR(item.price)}</span>
                    {Number(item.original_price) > Number(item.price) && (
                      <span className="text-xs text-slate-400 line-through">{formatINR(item.original_price)}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      onClick={() => handleQty(item.cart_item_id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      aria-label="Decrease quantity"
                      className="p-2 text-navy-900 hover:bg-slate-200 disabled:opacity-40 rounded-l-xl"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[2.2rem] text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => handleQty(item.cart_item_id, item.quantity + 1)}
                      disabled={item.quantity >= item.stock_quantity}
                      aria-label="Increase quantity"
                      className="p-2 text-navy-900 hover:bg-slate-200 disabled:opacity-40 rounded-r-xl"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-navy-900">{formatINR(item.line_total)}</span>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.cart_item_id)}
                      aria-label={`Remove ${item.product_name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-4">
            <div className="card sticky top-36 p-6">
              <h2 className="text-lg font-extrabold text-navy-900">Order Summary</h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Subtotal computed via Oracle function <code className="rounded bg-slate-100 px-1">fn_calculate_cart_total()</code>
              </p>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600">Subtotal ({summary.item_count} items)</dt>
                  <dd className="font-semibold text-navy-900">{formatINR(summary.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Estimated GST (18%)</dt>
                  <dd className="font-semibold text-navy-900">{formatINR(summary.tax_amount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Shipping Fee</dt>
                  <dd className={`font-semibold ${summary.shipping_fee === 0 ? 'text-emerald-600' : 'text-navy-900'}`}>
                    {summary.shipping_fee === 0 ? 'FREE' : formatINR(summary.shipping_fee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
                  <dt className="font-extrabold text-navy-900">Total Amount</dt>
                  <dd className="font-extrabold text-brand-orange">{formatINR(summary.total_amount)}</dd>
                </div>
              </dl>

              {summary.subtotal < 999 && (
                <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  Add {formatINR(999 - summary.subtotal)} more for <strong>FREE shipping</strong>!
                </p>
              )}

              <Link to="/checkout" className="btn-primary mt-6 w-full py-3 text-sm">
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/products" className="btn-outline mt-2.5 w-full">
                Continue Shopping
              </Link>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Atomic Oracle TCL Checkout (SAVEPOINT / COMMIT)
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
