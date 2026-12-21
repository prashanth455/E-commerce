const STYLE_MAP = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-blue-50 text-blue-800 border-blue-200',
  Processing: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Packed: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Shipped: 'bg-sky-50 text-sky-800 border-sky-200',
  'Out for Delivery': 'bg-orange-50 text-orange-800 border-orange-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
  Failed: 'bg-rose-50 text-rose-800 border-rose-200',
  Refunded: 'bg-purple-50 text-purple-800 border-purple-200',
  Requested: 'bg-amber-50 text-amber-800 border-amber-200',
  Approved: 'bg-blue-50 text-blue-800 border-blue-200',
  Processed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  'Order Placed': 'bg-slate-100 text-slate-700 border-slate-200',
  'Order Confirmed': 'bg-blue-50 text-blue-800 border-blue-200',
  'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Low Stock': 'bg-amber-50 text-amber-800 border-amber-200',
  'Out of Stock': 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function StatusBadge({ status }) {
  const cls = STYLE_MAP[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}
