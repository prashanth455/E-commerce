import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, XCircle, Eye, RotateCcw, CreditCard } from 'lucide-react';
import api, { formatINR, formatDateTime, getApiError } from '../api/client';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [refundOrder, setRefundOrder] = useState(null);
  const [refundReason, setRefundReason] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders/my');
      setOrders(res.data.orders || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openDetails = async (orderId) => {
    try {
      const res = await api.get(`/orders/${orderId}`);
      setDetail(res.data);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleCancel = async (orderId) => {
    if (!window.confirm('Cancel this order? Stock will be restored automatically via Oracle procedure sp_cancel_order.')) return;
    try {
      setBusy(true);
      const res = await api.post(`/orders/${orderId}/cancel`, { reason: 'Cancelled by customer from Orders page' });
      toast.success(res.data.message);
      setDetail(null);
      loadOrders();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const handlePayNow = async (orderId) => {
    try {
      setBusy(true);
      const res = await api.post('/payments/simulate', { order_id: orderId, payment_method: 'UPI', payment_meta: 'UPI Simulated Instant' });
      toast.success(res.data.message);
      loadOrders();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const submitRefund = async (e) => {
    e.preventDefault();
    try {
      setBusy(true);
      const res = await api.post('/refunds', { order_id: refundOrder.order_id, refund_reason: refundReason });
      toast.success(res.data.message);
      setRefundOrder(null);
      setRefundReason('');
      loadOrders();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="border-b border-slate-200 pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">Order Management</p>
        <h1 className="mt-1 text-2xl font-extrabold text-navy-900 sm:text-3xl">My Orders ({orders.length})</h1>
      </div>

      {loading ? (
        <div className="mt-6 space-y-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-200" />)}
        </div>
      ) : orders.length === 0 ? (
        <div className="card mt-8 p-14 text-center">
          <Package className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-3 text-lg font-bold text-navy-900">No orders yet</h2>
          <p className="mt-1 text-sm text-slate-500">When you place an order, it will appear here with live tracking.</p>
          <Link to="/products" className="btn-primary mt-5">Start Shopping</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((ord) => (
            <div key={ord.order_id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                  <div>
                    <span className="block text-slate-400">Order #</span>
                    <strong className="text-sm text-navy-900">{ord.order_number}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-400">Placed On</span>
                    <strong className="text-slate-700">{formatDateTime(ord.order_date)}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-400">Total</span>
                    <strong className="text-sm text-brand-orange">{formatINR(ord.total_amount)}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-400">Payment</span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                      {ord.payment_method || 'N/A'} <StatusBadge status={ord.payment_status || 'Pending'} />
                    </span>
                  </div>
                </div>
                <StatusBadge status={ord.order_status} />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  <p><strong>{ord.total_items}</strong> item(s) · Tracking: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-navy-900">{ord.tracking_number || 'Pending'}</code></p>
                  <p className="mt-0.5 text-slate-500">Ship to: {ord.shipping_address}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => openDetails(ord.order_id)} className="btn-outline px-3 py-1.5 text-xs">
                    <Eye className="h-3.5 w-3.5" /> Details
                  </button>
                  {ord.tracking_number && (
                    <Link to={`/track?q=${encodeURIComponent(ord.tracking_number)}`} className="btn-navy px-3 py-1.5 text-xs">
                      <Truck className="h-3.5 w-3.5" /> Track
                    </Link>
                  )}
                  {ord.payment_status === 'Pending' && ord.order_status !== 'Cancelled' && (
                    <button type="button" disabled={busy} onClick={() => handlePayNow(ord.order_id)} className="btn-primary px-3 py-1.5 text-xs">
                      <CreditCard className="h-3.5 w-3.5" /> Pay Now
                    </button>
                  )}
                  {!['Delivered', 'Cancelled'].includes(ord.order_status) && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleCancel(ord.order_id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                  {ord.order_status === 'Delivered' && (
                    <button
                      type="button"
                      onClick={() => setRefundOrder(ord)}
                      className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Refund
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Detail Modal */}
      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={`Order ${detail?.order?.order_number || ''}`} maxWidth="max-w-2xl">
        {detail && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 text-xs">
              <div><span className="text-slate-400">Status:</span> <div className="mt-1"><StatusBadge status={detail.order.order_status} /></div></div>
              <div><span className="text-slate-400">Shipment:</span> <div className="mt-1"><StatusBadge status={detail.order.shipment_status || 'Order Placed'} /></div></div>
              <div><span className="text-slate-400">Tracking #:</span> <p className="font-bold text-navy-900">{detail.order.tracking_number}</p></div>
              <div><span className="text-slate-400">Payment Ref:</span> <p className="font-bold text-navy-900">{detail.order.transaction_ref || '—'}</p></div>
            </div>

            <div>
              <h3 className="font-bold text-navy-900">Items Ordered</h3>
              <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {detail.items.map((it) => (
                  <li key={it.order_item_id} className="flex items-center gap-3 p-3">
                    <img src={it.product_image} alt={it.product_name} className="h-12 w-12 rounded-lg object-cover bg-slate-100" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-navy-900">{it.product_name}</p>
                      <p className="text-xs text-slate-500">{it.store_name} · Qty {it.quantity} × {formatINR(it.unit_price)}</p>
                    </div>
                    <strong className="text-navy-900">{formatINR(it.line_total)}</strong>
                  </li>
                ))}
              </ul>
            </div>

            {detail.auditLog?.length > 0 && (
              <div>
                <h3 className="font-bold text-navy-900">Database Audit Trail (ORDER_AUDIT_LOG Trigger)</h3>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {detail.auditLog.map((a, idx) => (
                    <li key={idx} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                      <span>
                        {a.old_status ? <><strong>{a.old_status}</strong> → </> : null}
                        <strong className="text-brand-orange">{a.new_status}</strong>
                        <span className="ml-2 text-slate-500">{a.remarks}</span>
                      </span>
                      <span className="text-slate-400">{formatDateTime(a.changed_at)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Refund Request Modal */}
      <Modal open={Boolean(refundOrder)} onClose={() => setRefundOrder(null)} title="Request Order Refund">
        <form onSubmit={submitRefund} className="space-y-4">
          <p className="text-sm text-slate-600">
            Requesting refund of <strong className="text-navy-900">{formatINR(refundOrder?.total_amount)}</strong> for order <strong>{refundOrder?.order_number}</strong>.
          </p>
          <div>
            <label htmlFor="refund-reason" className="mb-1 block text-xs font-bold text-slate-700">Reason for Refund</label>
            <textarea
              id="refund-reason"
              rows={3}
              required
              minLength={5}
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              placeholder="Explain why you'd like to return or refund this order..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRefundOrder(null)} className="btn-outline">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary">Submit Request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
