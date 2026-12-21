import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  Smartphone,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  Info,
} from 'lucide-react';
import api, { formatINR, getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI (GPay / PhonePe / BHIM)', icon: Smartphone, hint: 'Instant simulated UPI payment' },
  { id: 'Credit Card', label: 'Credit Card', icon: CreditCard, hint: 'Visa / MasterCard / Amex (Simulated)' },
  { id: 'Debit Card', label: 'Debit Card', icon: CreditCard, hint: 'RuPay / Visa Debit (Simulated)' },
  { id: 'Cash on Delivery', label: 'Cash on Delivery', icon: Banknote, hint: 'Pay upon delivery doorstep' },
];

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, fetchCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('demo@okicici');
  const [cardLast4, setCardLast4] = useState('4242');
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    api.get('/customer/addresses')
      .then((res) => {
        const list = res.data.addresses || [];
        setAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.is_default) || list[0];
          setSelectedAddress(`${def.recipient_name}, ${def.street_address}, ${def.city}, ${def.state} - ${def.postal_code} (${def.phone_number})`);
        } else if (user?.address) {
          setSelectedAddress(user.address);
        }
      })
      .catch(() => {
        if (user?.address) setSelectedAddress(user.address);
      });
  }, [user]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!selectedAddress.trim()) {
      toast.error('Please enter or select a delivery address.');
      return;
    }

    const paymentMeta =
      paymentMethod === 'UPI'
        ? `UPI: ${upiId || 'demo@upi'}`
        : paymentMethod === 'Cash on Delivery'
        ? 'Pay at doorstep'
        : `${paymentMethod} **** ${cardLast4.slice(-4) || '4242'}`;

    try {
      setPlacing(true);
      const res = await api.post('/orders', {
        shipping_address: selectedAddress,
        payment_method: paymentMethod,
        payment_meta: paymentMeta,
        notes,
      });
      setPlacedOrder(res.data.order);
      await fetchCart();
      toast.success('Order placed and Oracle transaction committed!');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setPlacing(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="card p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-navy-900">Order Placed Successfully!</h1>
          <p className="mt-1 text-sm text-slate-600">
            Your order, payment, and shipment rows were created inside a single atomic Oracle TCL transaction.
          </p>

          <dl className="mt-6 grid gap-3 rounded-2xl bg-slate-50 p-5 text-left text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Order Number</dt>
              <dd className="font-bold text-navy-900">{placedOrder.order_number}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Tracking Number</dt>
              <dd className="font-bold text-brand-orange">{placedOrder.tracking_number}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Transaction Ref</dt>
              <dd className="font-semibold text-navy-900">{placedOrder.transaction_ref}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Total Paid / Due</dt>
              <dd className="font-extrabold text-navy-900">{formatINR(placedOrder.total_amount)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={`/track?q=${encodeURIComponent(placedOrder.tracking_number)}`} className="btn-primary">
              Track Shipment
            </Link>
            <Link to="/orders" className="btn-navy">
              View My Orders
            </Link>
            <button type="button" onClick={() => navigate('/products')} className="btn-outline">
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { items, summary } = cart;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="card p-10">
          <h1 className="text-xl font-bold text-navy-900">Your cart is empty</h1>
          <p className="mt-2 text-sm text-slate-500">Add items before proceeding to checkout.</p>
          <Link to="/products" className="btn-primary mt-5">Browse Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link to="/cart" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-brand-orange">
        <ArrowLeft className="h-4 w-4" /> Back to Cart
      </Link>

      <h1 className="mt-3 text-2xl font-extrabold text-navy-900 sm:text-3xl">Checkout &amp; Payment</h1>

      <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
        <Info className="h-4 w-4 shrink-0 text-amber-600" />
        Academic Demonstration: Payments use a <strong>simulated gateway</strong>. Never enter real bank or card numbers.
      </div>

      <form onSubmit={handlePlaceOrder} className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Delivery Address */}
          <section className="card p-6">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-navy-900">
              <MapPin className="h-5 w-5 text-brand-orange" /> 1. Delivery Address
            </h2>

            {addresses.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => {
                  const full = `${addr.recipient_name}, ${addr.street_address}, ${addr.city}, ${addr.state} - ${addr.postal_code} (${addr.phone_number})`;
                  const active = selectedAddress === full;
                  return (
                    <button
                      type="button"
                      key={addr.address_id}
                      onClick={() => setSelectedAddress(full)}
                      className={`rounded-xl border p-3.5 text-left text-xs transition ${
                        active ? 'border-brand-orange bg-brand-orangeLight ring-2 ring-brand-orange/25' : 'border-slate-200 hover:border-navy-300'
                      }`}
                    >
                      <span className="inline-block rounded bg-navy-900 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                        {addr.label}
                      </span>
                      <p className="mt-1.5 font-bold text-navy-900">{addr.recipient_name}</p>
                      <p className="mt-0.5 text-slate-600">{addr.street_address}, {addr.city}, {addr.state} - {addr.postal_code}</p>
                      <p className="mt-0.5 text-slate-500">Phone: {addr.phone_number}</p>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-4">
              <label htmlFor="shipping-addr" className="mb-1 block text-xs font-bold text-slate-700">Full Shipping Address</label>
              <textarea
                id="shipping-addr"
                rows={2}
                required
                minLength={10}
                value={selectedAddress}
                onChange={(e) => setSelectedAddress(e.target.value)}
                placeholder="Name, Street, City, State, PIN Code, Phone"
                className="input-field"
              />
            </div>

            <div className="mt-3">
              <label htmlFor="order-notes" className="mb-1 block text-xs font-bold text-slate-700">Delivery Instructions (optional)</label>
              <input
                id="order-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Ring bell, call upon arrival"
                className="input-field"
              />
            </div>
          </section>

          {/* Payment Gateway */}
          <section className="card p-6">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-navy-900">
              <CreditCard className="h-5 w-5 text-brand-orange" /> 2. Payment Method (Simulated)
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {PAYMENT_METHODS.map((pm) => (
                <button
                  type="button"
                  key={pm.id}
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    paymentMethod === pm.id
                      ? 'border-brand-orange bg-brand-orangeLight ring-2 ring-brand-orange/25'
                      : 'border-slate-200 hover:border-navy-300'
                  }`}
                >
                  <pm.icon className={`mt-0.5 h-5 w-5 shrink-0 ${paymentMethod === pm.id ? 'text-brand-orange' : 'text-navy-700'}`} />
                  <div>
                    <p className="text-sm font-bold text-navy-900">{pm.label}</p>
                    <p className="text-xs text-slate-500">{pm.hint}</p>
                  </div>
                </button>
              ))}
            </div>

            {paymentMethod === 'UPI' && (
              <div className="mt-4 max-w-sm">
                <label htmlFor="upi-id" className="mb-1 block text-xs font-bold text-slate-700">Simulated UPI ID</label>
                <input id="upi-id" type="text" value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@okicici" className="input-field" />
              </div>
            )}

            {(paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') && (
              <div className="mt-4 grid max-w-md gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="card-name" className="mb-1 block text-xs font-bold text-slate-700">Name on Card (Demo)</label>
                  <input id="card-name" type="text" defaultValue={user?.name} className="input-field" />
                </div>
                <div>
                  <label htmlFor="card-last4" className="mb-1 block text-xs font-bold text-slate-700">Demo Card Last 4</label>
                  <input id="card-last4" type="text" maxLength={4} value={cardLast4} onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))} className="input-field" />
                </div>
                <div>
                  <label htmlFor="card-exp" className="mb-1 block text-xs font-bold text-slate-700">Expiry (MM/YY)</label>
                  <input id="card-exp" type="text" defaultValue="08/29" className="input-field" />
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="card sticky top-36 p-6">
            <h2 className="text-base font-extrabold text-navy-900">Items in Order ({summary.item_count})</h2>
            <ul className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.cart_item_id} className="flex items-center gap-3 text-xs">
                  <img src={item.product_image} alt={item.product_name} className="h-11 w-11 rounded-lg object-cover bg-slate-100" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-navy-900">{item.product_name}</p>
                    <p className="text-slate-500">Qty: {item.quantity} × {formatINR(item.price)}</p>
                  </div>
                  <span className="font-bold text-navy-900">{formatINR(item.line_total)}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-slate-600">Subtotal</dt><dd className="font-semibold">{formatINR(summary.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-600">GST (18%)</dt><dd className="font-semibold">{formatINR(summary.tax_amount)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-600">Shipping</dt><dd className="font-semibold text-emerald-600">{summary.shipping_fee === 0 ? 'FREE' : formatINR(summary.shipping_fee)}</dd></div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold">
                <dt className="text-navy-900">Payable Total</dt>
                <dd className="text-brand-orange">{formatINR(summary.total_amount)}</dd>
              </div>
            </dl>

            <button type="submit" disabled={placing} className="btn-primary mt-6 w-full py-3">
              <ShieldCheck className="h-4 w-4" />
              {placing ? 'Processing Transaction...' : `Place Order (${formatINR(summary.total_amount)})`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
