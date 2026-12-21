import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Truck, CheckCircle2, MapPin, PackageCheck, Box, Home, XCircle } from 'lucide-react';
import api, { formatDate, formatINR, getApiError } from '../api/client';
import StatusBadge from '../components/StatusBadge';

const STEP_ICONS = [PackageCheck, CheckCircle2, Box, Truck, MapPin, Home];

export default function TrackShipmentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const [queryText, setQueryText] = useState(initialQ);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const track = useCallback(async (val) => {
    const q = val.trim();
    if (!q) return;
    try {
      setLoading(true);
      setError('');
      const res = await api.get(`/shipments/track/${encodeURIComponent(q)}`);
      setResult(res.data);
    } catch (err) {
      setResult(null);
      setError(getApiError(err, 'Shipment not found.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQ) {
      setQueryText(initialQ);
      track(initialQ);
    }
  }, [initialQ, track]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!queryText.trim()) return;
    setSearchParams({ q: queryText.trim() });
  };

  const sampleNumbers = ['TRK-NXM-100007', 'TRK-NXM-100008', 'TRK-NXM-100009', 'TRK-NXM-100001'];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl bg-gradient-to-r from-navy-900 to-navy-800 p-8 text-white shadow-card">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">Real-Time Logistics</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Track Your Shipment</h1>
        <p className="mt-1.5 text-sm text-slate-300">
          Enter your Tracking Number (e.g. <code className="text-orange-300">TRK-NXM-100007</code>) or Order Number (e.g. <code className="text-orange-300">NXM-2026-7007</code>).
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Enter tracking number or order ID..."
              className="w-full rounded-xl bg-white py-3 pl-10 pr-4 text-sm font-medium text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-orange"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary px-7 py-3">
            {loading ? 'Searching...' : 'Track Order'}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400">Try sample:</span>
          {sampleNumbers.map((sn) => (
            <button
              key={sn}
              type="button"
              onClick={() => setSearchParams({ q: sn })}
              className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[11px] text-orange-200 transition hover:bg-brand-orange hover:text-white"
            >
              {sn}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-8 space-y-6">
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs text-slate-500">Tracking Number</p>
                <p className="text-xl font-extrabold text-navy-900">{result.shipment.tracking_number}</p>
                <p className="text-xs text-slate-500">Order: <strong>{result.shipment.order_number}</strong> · Carrier: <strong>{result.shipment.carrier_name}</strong></p>
              </div>
              <StatusBadge status={result.shipment.shipment_status} />
            </div>

            {/* 6-Step Progress Timeline */}
            {result.shipment.shipment_status === 'Cancelled' ? (
              <div className="mt-6 flex items-center gap-3 rounded-2xl bg-rose-50 p-5 text-rose-800">
                <XCircle className="h-8 w-8 shrink-0" />
                <div>
                  <p className="font-bold">Shipment Cancelled</p>
                  <p className="text-xs">This order was cancelled and shipment halted by Oracle trigger <code>trg_order_cancel_shipment</code>.</p>
                </div>
              </div>
            ) : (
              <div className="mt-8">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {result.steps.map((step, idx) => {
                    const Icon = STEP_ICONS[idx] || Truck;
                    const done = idx <= result.currentStepIndex;
                    const active = idx === result.currentStepIndex;
                    return (
                      <div key={step} className="relative flex flex-col items-center text-center">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-full border-2 transition ${
                            active
                              ? 'border-brand-orange bg-brand-orange text-white shadow-lg ring-4 ring-brand-orange/20'
                              : done
                              ? 'border-navy-900 bg-navy-900 text-white'
                              : 'border-slate-200 bg-slate-50 text-slate-400'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <p className={`mt-2.5 text-xs font-bold ${done ? 'text-navy-900' : 'text-slate-400'}`}>
                          {step}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <dl className="mt-8 grid gap-4 rounded-2xl bg-slate-50 p-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div><dt className="text-xs text-slate-500">Current Location</dt><dd className="font-bold text-navy-900">{result.shipment.current_location}</dd></div>
              <div><dt className="text-xs text-slate-500">Shipping Date</dt><dd className="font-bold text-navy-900">{formatDate(result.shipment.shipping_date)}</dd></div>
              <div><dt className="text-xs text-slate-500">Estimated Delivery</dt><dd className="font-bold text-navy-900">{formatDate(result.shipment.estimated_date)}</dd></div>
              <div><dt className="text-xs text-slate-500">Delivered On</dt><dd className="font-bold text-emerald-700">{formatDate(result.shipment.delivery_date)}</dd></div>
            </dl>
          </div>

          <div className="card p-6">
            <h2 className="text-base font-extrabold text-navy-900">Package Contents ({result.items.length} item{result.items.length === 1 ? '' : 's'})</h2>
            <ul className="mt-3 divide-y divide-slate-100">
              {result.items.map((it) => (
                <li key={it.product_id} className="flex items-center gap-3 py-3 text-sm">
                  <img src={it.product_image} alt={it.product_name} className="h-12 w-12 rounded-lg object-cover bg-slate-100" />
                  <div className="flex-1">
                    <p className="font-bold text-navy-900">{it.product_name}</p>
                    <p className="text-xs text-slate-500">Qty: {it.quantity}</p>
                  </div>
                  <strong className="text-navy-900">{formatINR(it.unit_price * it.quantity)}</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
