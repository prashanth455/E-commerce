import { useEffect, useState, useCallback } from 'react';
import {
  ShieldCheck,
  Users,
  Package,
  Store,
  ShoppingCart,
  IndianRupee,
  Clock,
  BarChart3,
  Database,
  Play,
  Trash2,
  Plus,
  Truck,
  CreditCard,
  MessageSquare,
  RotateCcw,
  Tag,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';
import api, { formatINR, formatDate, getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

const TABS = [
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'sellers', label: 'Sellers', icon: Store },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: Tag },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'shipments', label: 'Shipments', icon: Truck },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
  { id: 'refunds', label: 'Refunds', icon: RotateCcw },
  { id: 'dbms', label: 'DBMS Explorer', icon: Database },
];

const NAVY_PALETTE = ['#0b1f3a', '#f97316', '#2563eb', '#10b981', '#8b5cf6', '#f59e0b'];

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('analytics');
  const [dashboard, setDashboard] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [dbms, setDbms] = useState(null);
  const [demoResult, setDemoResult] = useState(null);

  // Add category modal
  const [catModal, setCatModal] = useState(false);
  const [catForm, setCatForm] = useState({ category_name: '', description: '', icon_name: 'Tag' });

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.get('/admin/dashboard');
      setDashboard(res.data);
    } catch (err) {
      toast.error(getApiError(err));
    }
  }, [toast]);

  const loadTab = useCallback(async (t) => {
    try {
      if (t === 'analytics') await loadDashboard();
      else if (t === 'customers') setCustomers((await api.get('/admin/customers')).data.customers);
      else if (t === 'sellers') setSellers((await api.get('/admin/sellers')).data.sellers);
      else if (t === 'products') setProducts((await api.get('/admin/products')).data.products);
      else if (t === 'categories') setCategories((await api.get('/admin/categories')).data.categories);
      else if (t === 'orders') setOrders((await api.get('/admin/orders')).data.orders);
      else if (t === 'payments') setPayments((await api.get('/admin/payments')).data.payments);
      else if (t === 'shipments') setShipments((await api.get('/admin/shipments')).data.shipments);
      else if (t === 'reviews') setReviews((await api.get('/admin/reviews')).data.reviews);
      else if (t === 'refunds') setRefunds((await api.get('/admin/refunds')).data.refunds);
      else if (t === 'dbms') setDbms((await api.get('/dbms/overview')).data);
    } catch (err) {
      toast.error(getApiError(err));
    }
  }, [loadDashboard, toast]);

  useEffect(() => {
    loadTab(tab);
  }, [tab, loadTab]);

  const runDemoQuery = async (key) => {
    try {
      const res = await api.get(`/dbms/demo/${key}`);
      setDemoResult(res.data);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const k = dashboard?.kpis || {};

  // Chart datasets
  const monthlyChart = {
    labels: (dashboard?.monthlySales || []).map((m) => m.month_label),
    datasets: [
      {
        label: 'Monthly Revenue (₹)',
        data: (dashboard?.monthlySales || []).map((m) => Number(m.revenue)),
        borderColor: '#f97316',
        backgroundColor: 'rgba(249, 115, 22, 0.14)',
        tension: 0.35,
        fill: true,
      },
    ],
  };

  const orderStatusChart = {
    labels: (dashboard?.orderStatusStats || []).map((s) => s.order_status),
    datasets: [
      {
        data: (dashboard?.orderStatusStats || []).map((s) => Number(s.cnt)),
        backgroundColor: NAVY_PALETTE,
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const categoryDistChart = {
    labels: (dashboard?.categorySales || []).map((c) => c.category_name),
    datasets: [
      {
        label: 'Revenue (₹)',
        data: (dashboard?.categorySales || []).map((c) => Number(c.total_revenue)),
        backgroundColor: '#0b1f3a',
        borderRadius: 8,
      },
    ],
  };

  const paymentMethodChart = {
    labels: (dashboard?.paymentMethodStats || []).map((p) => p.payment_method),
    datasets: [
      {
        data: (dashboard?.paymentMethodStats || []).map((p) => Number(p.total_amt)),
        backgroundColor: ['#f97316', '#0b1f3a', '#2563eb', '#10b981'],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const createCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', catForm);
      toast.success('Category created!');
      setCatModal(false);
      setCatForm({ category_name: '', description: '', icon_name: 'Tag' });
      loadTab('categories');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 p-6 text-white shadow-card">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-orange">
            <ShieldCheck className="h-7 w-7 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-orange-300">Admin &amp; DBMS Control Center</p>
            <h1 className="text-2xl font-extrabold">NexaMart Management Console</h1>
            <p className="text-xs text-slate-300">Signed in as {user?.name} ({user?.role_title || 'Admin'}) · Live Oracle SQL</p>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Customers', value: k.total_customers ?? 0, icon: Users, cls: 'text-blue-700 bg-blue-50' },
          { label: 'Products', value: k.total_products ?? 0, icon: Package, cls: 'text-indigo-700 bg-indigo-50' },
          { label: 'Sellers', value: k.total_sellers ?? 0, icon: Store, cls: 'text-purple-700 bg-purple-50' },
          { label: 'Total Orders', value: k.total_orders ?? 0, icon: ShoppingCart, cls: 'text-navy-800 bg-navy-50' },
          { label: 'Revenue', value: formatINR(k.total_revenue ?? 0), icon: IndianRupee, cls: 'text-emerald-700 bg-emerald-50' },
          { label: 'Pending Orders', value: k.pending_orders ?? 0, icon: Clock, cls: 'text-brand-orange bg-brand-orangeLight' },
        ].map((item) => (
          <div key={item.label} className="card p-4">
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.cls}`}>
              <item.icon className="h-4.5 w-4.5" />
            </div>
            <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{item.label}</p>
            <p className="mt-0.5 truncate text-lg font-extrabold text-navy-900">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto border-b border-slate-200 pb-3 no-scrollbar">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              tab === t.id ? 'bg-navy-900 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="card p-6">
                <h2 className="text-base font-extrabold text-navy-900">Monthly Sales Revenue Trend</h2>
                <p className="text-xs text-slate-500">Oracle View: <code>vw_monthly_revenue</code></p>
                <div className="mt-4 h-64">
                  <Line data={monthlyChart} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                </div>
              </div>
              <div className="card p-6">
                <h2 className="text-base font-extrabold text-navy-900">Revenue by Product Category</h2>
                <p className="text-xs text-slate-500">Oracle View: <code>vw_category_sales</code></p>
                <div className="mt-4 h-64">
                  <Bar data={categoryDistChart} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                </div>
              </div>
              <div className="card p-6">
                <h2 className="text-base font-extrabold text-navy-900">Order Status Distribution</h2>
                <p className="text-xs text-slate-500">Aggregate <code>GROUP BY order_status</code></p>
                <div className="mt-4 h-64 flex justify-center">
                  <Doughnut data={orderStatusChart} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </div>
              <div className="card p-6">
                <h2 className="text-base font-extrabold text-navy-900">Revenue by Payment Method</h2>
                <p className="text-xs text-slate-500">Aggregate <code>GROUP BY payment_method</code></p>
                <div className="mt-4 h-64 flex justify-center">
                  <Pie data={paymentMethodChart} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="card overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-base font-extrabold text-navy-900">Recent Orders</h2>
              </div>
              <div className="db-table-wrapper db-responsive-table" tabIndex={0}>
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Order #</th><th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Amount</th><th className="px-4 py-3">Payment</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(dashboard?.recentOrders || []).map((o) => (
                      <tr key={o.order_id}>
                        <td data-label="Order" className="px-4 py-3 font-bold text-navy-900">{o.order_number}</td>
                        <td data-label="Customer" className="px-4 py-3">{o.customer_name}</td>
                        <td data-label="Amount" className="px-4 py-3 font-bold">{formatINR(o.total_amount)}</td>
                        <td data-label="Payment" className="px-4 py-3 text-xs">{o.payment_method}</td>
                        <td data-label="Status" className="px-4 py-3"><StatusBadge status={o.order_status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'customers' && (
          <div className="card overflow-hidden">
            <div className="db-table-wrapper db-responsive-table" tabIndex={0}>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">ID</th><th className="px-4 py-3">Name &amp; Email</th>
                    <th className="px-4 py-3">Phone</th><th className="px-4 py-3">Orders</th>
                    <th className="px-4 py-3">Lifetime Spend</th><th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map((c) => (
                    <tr key={c.customer_id}>
                      <td data-label="ID" className="px-4 py-3 font-mono text-xs">{c.customer_id}</td>
                      <td data-label="Customer" className="px-4 py-3"><p className="font-bold text-navy-900">{c.customer_name}</p><p className="text-xs text-slate-500">{c.email}</p></td>
                      <td data-label="Phone" className="px-4 py-3 text-xs">{c.phone_number}</td>
                      <td data-label="Orders" className="px-4 py-3 font-semibold">{c.total_orders}</td>
                      <td data-label="LTV" className="px-4 py-3 font-bold text-emerald-700">{formatINR(c.total_spent)}</td>
                      <td data-label="Status" className="px-4 py-3"><StatusBadge status={c.is_active ? 'Completed' : 'Cancelled'} /></td>
                      <td data-label="Action" className="px-4 py-3 text-right">
                        <button type="button" onClick={async () => { await api.put(`/admin/customers/${c.customer_id}/toggle-active`); loadTab('customers'); }} className="btn-outline px-3 py-1 text-xs">
                          {c.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'sellers' && (
          <div className="card overflow-hidden">
            <div className="db-table-wrapper db-responsive-table" tabIndex={0}>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">ID</th><th className="px-4 py-3">Store / Owner</th>
                    <th className="px-4 py-3">Products</th><th className="px-4 py-3">Units Sold</th>
                    <th className="px-4 py-3">Revenue</th><th className="px-4 py-3">Rating</th>
                    <th className="px-4 py-3 text-right">Verified</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sellers.map((s) => (
                    <tr key={s.seller_id}>
                      <td data-label="ID" className="px-4 py-3 font-mono text-xs">{s.seller_id}</td>
                      <td data-label="Store" className="px-4 py-3"><p className="font-bold text-navy-900">{s.store_name}</p><p className="text-xs text-slate-500">{s.seller_name} · {s.email}</p></td>
                      <td data-label="Products" className="px-4 py-3">{s.total_products}</td>
                      <td data-label="Units" className="px-4 py-3">{s.units_sold}</td>
                      <td data-label="Revenue" className="px-4 py-3 font-bold text-emerald-700">{formatINR(s.gross_revenue)}</td>
                      <td data-label="Rating" className="px-4 py-3 font-semibold">{Number(s.avg_store_rating).toFixed(2)} ★</td>
                      <td data-label="Verified" className="px-4 py-3 text-right">
                        <button type="button" onClick={async () => { await api.put(`/admin/sellers/${s.seller_id}/toggle-verify`); loadTab('sellers'); }} className="btn-outline px-3 py-1 text-xs">
                          {s.is_verified ? 'Verified ✓' : 'Verify'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div className="card overflow-hidden">
            <div className="db-table-wrapper db-responsive-table" tabIndex={0}>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Product</th><th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Seller</th><th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th><th className="px-4 py-3">Rating</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => (
                    <tr key={p.product_id}>
                      <td data-label="Product" className="px-4 py-3 font-bold text-navy-900">{p.product_name}</td>
                      <td data-label="Category" className="px-4 py-3 text-xs">{p.category_name}</td>
                      <td data-label="Seller" className="px-4 py-3 text-xs">{p.store_name}</td>
                      <td data-label="Price" className="px-4 py-3 font-bold">{formatINR(p.price)}</td>
                      <td data-label="Stock" className="px-4 py-3">{p.stock_quantity}</td>
                      <td data-label="Rating" className="px-4 py-3">{Number(p.product_rating).toFixed(1)} ★</td>
                      <td data-label="Action" className="px-4 py-3 text-right">
                        <button type="button" onClick={async () => { if (!window.confirm('Delete/deactivate product?')) return; const r = await api.delete(`/admin/products/${p.product_id}`); toast.success(r.data.message); loadTab('products'); }} className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'categories' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button type="button" onClick={() => setCatModal(true)} className="btn-primary">
                <Plus className="h-4 w-4" /> Add Category
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((c) => (
                <div key={c.category_id} className="card flex flex-col justify-between p-5">
                  <div>
                    <p className="text-xs font-mono text-slate-400">#{c.category_id} · /{c.slug}</p>
                    <h3 className="mt-1 text-lg font-extrabold text-navy-900">{c.category_name}</h3>
                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs">
                      <div><strong className="block text-navy-900">{c.product_count}</strong>Items</div>
                      <div><strong className="block text-navy-900">{c.units_sold}</strong>Sold</div>
                      <div><strong className="block text-emerald-700">{formatINR(c.total_revenue)}</strong>Rev</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="card overflow-hidden">
            <div className="db-table-wrapper db-responsive-table" tabIndex={0}>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Order #</th><th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Total</th><th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <tr key={o.order_id}>
                      <td data-label="Order" className="px-4 py-3 font-bold text-navy-900">{o.order_number}</td>
                      <td data-label="Customer" className="px-4 py-3 text-xs">{o.customer_name}</td>
                      <td data-label="Total" className="px-4 py-3 font-bold">{formatINR(o.total_amount)}</td>
                      <td data-label="Date" className="px-4 py-3 text-xs text-slate-500">{formatDate(o.order_date)}</td>
                      <td data-label="Status" className="px-4 py-3">
                        <select
                          value={o.order_status}
                          onChange={async (e) => {
                            try {
                              const r = await api.put(`/admin/orders/${o.order_id}/status`, { order_status: e.target.value });
                              toast.success(r.data.message);
                              loadTab('orders');
                              loadDashboard();
                            } catch (err) { toast.error(getApiError(err)); }
                          }}
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                        >
                          {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                            <option key={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'payments' && (
          <div className="card overflow-hidden">
            <div className="db-table-wrapper db-responsive-table" tabIndex={0}>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Txn Ref</th><th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Customer</th><th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => (
                    <tr key={p.payment_id}>
                      <td data-label="Txn" className="px-4 py-3 font-mono text-xs font-semibold">{p.transaction_ref}</td>
                      <td data-label="Order" className="px-4 py-3 font-bold text-navy-900">{p.order_number}</td>
                      <td data-label="Customer" className="px-4 py-3 text-xs">{p.customer_name}</td>
                      <td data-label="Method" className="px-4 py-3 text-xs">{p.payment_method}</td>
                      <td data-label="Amount" className="px-4 py-3 font-bold">{formatINR(p.payment_amount)}</td>
                      <td data-label="Status" className="px-4 py-3">
                        <select
                          value={p.payment_status}
                          onChange={async (e) => {
                            await api.put(`/admin/payments/${p.payment_id}/status`, { payment_status: e.target.value });
                            toast.success('Payment status updated.');
                            loadTab('payments');
                          }}
                          className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold"
                        >
                          {['Pending', 'Completed', 'Failed', 'Refunded'].map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'shipments' && (
          <div className="card overflow-hidden">
            <div className="db-table-wrapper db-responsive-table" tabIndex={0}>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Tracking #</th><th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Customer</th><th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Shipment Status (PL/SQL Sync)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shipments.map((s) => (
                    <tr key={s.shipment_id}>
                      <td data-label="Tracking" className="px-4 py-3 font-mono text-xs font-bold text-brand-orange">{s.tracking_number}</td>
                      <td data-label="Order" className="px-4 py-3 font-bold text-navy-900">{s.order_number}</td>
                      <td data-label="Customer" className="px-4 py-3 text-xs">{s.customer_name}</td>
                      <td data-label="Location" className="px-4 py-3 text-xs">{s.current_location}</td>
                      <td data-label="Status" className="px-4 py-3">
                        <select
                          value={s.shipment_status}
                          onChange={async (e) => {
                            try {
                              const r = await api.put(`/admin/shipments/${s.order_id}`, { shipment_status: e.target.value });
                              toast.success(r.data.message);
                              loadTab('shipments');
                            } catch (err) { toast.error(getApiError(err)); }
                          }}
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                        >
                          {['Order Placed', 'Order Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].map((st) => (
                            <option key={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'reviews' && (
          <div className="card overflow-hidden">
            <div className="db-table-wrapper db-responsive-table" tabIndex={0}>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Product</th><th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Rating</th><th className="px-4 py-3">Comment</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reviews.map((r) => (
                    <tr key={r.review_id}>
                      <td data-label="Product" className="px-4 py-3 font-bold text-navy-900">{r.product_name}</td>
                      <td data-label="Customer" className="px-4 py-3 text-xs">{r.customer_name}</td>
                      <td data-label="Rating" className="px-4 py-3 font-bold text-amber-600">{r.rating} ★</td>
                      <td data-label="Comment" className="max-w-md px-4 py-3 text-xs text-slate-600">{r.review_comments}</td>
                      <td data-label="Action" className="px-4 py-3 text-right">
                        <button type="button" onClick={async () => { const res = await api.delete(`/admin/reviews/${r.review_id}`); toast.success(res.data.message); loadTab('reviews'); }} className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'refunds' && (
          <div className="card overflow-hidden">
            <div className="db-table-wrapper db-responsive-table" tabIndex={0}>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Refund ID</th><th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Customer</th><th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Reason</th><th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {refunds.map((rf) => (
                    <tr key={rf.refund_id}>
                      <td data-label="ID" className="px-4 py-3 font-mono text-xs">{rf.refund_id}</td>
                      <td data-label="Order" className="px-4 py-3 font-bold text-navy-900">{rf.order_number}</td>
                      <td data-label="Customer" className="px-4 py-3 text-xs">{rf.customer_name}</td>
                      <td data-label="Amount" className="px-4 py-3 font-bold">{formatINR(rf.refund_amount)}</td>
                      <td data-label="Reason" className="px-4 py-3 text-xs text-slate-600">{rf.refund_reason}</td>
                      <td data-label="Status" className="px-4 py-3">
                        <select
                          value={rf.refund_status}
                          onChange={async (e) => {
                            const r = await api.put(`/admin/refunds/${rf.refund_id}/status`, { refund_status: e.target.value });
                            toast.success(r.data.message);
                            loadTab('refunds');
                          }}
                          className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold"
                        >
                          {['Requested', 'Approved', 'Processed', 'Rejected'].map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {refunds.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No refunds recorded.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'dbms' && dbms && (
          <div className="space-y-6">
            {/* Schema Metadata Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="card p-5">
                <h3 className="text-xs font-bold uppercase text-brand-orange">Tables ({dbms.tables.length})</h3>
                <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto text-xs">
                  {dbms.tables.map((t) => (
                    <li key={t.table_name} className="flex justify-between rounded bg-slate-50 px-2.5 py-1.5">
                      <span className="font-mono font-semibold text-navy-900">{t.table_name}</span>
                      <span className="font-bold text-slate-500">{t.row_count} rows</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card p-5">
                <h3 className="text-xs font-bold uppercase text-brand-orange">Views ({dbms.views.length})</h3>
                <ul className="mt-3 space-y-1.5 text-xs">
                  {dbms.views.map((v) => (
                    <li key={v.view_name} className="rounded bg-blue-50 px-2.5 py-1.5 font-mono font-semibold text-blue-900">{v.view_name}</li>
                  ))}
                </ul>
              </div>
              <div className="card p-5">
                <h3 className="text-xs font-bold uppercase text-brand-orange">Triggers ({dbms.triggers.length})</h3>
                <ul className="mt-3 space-y-1.5 text-xs">
                  {dbms.triggers.map((tr) => (
                    <li key={tr.trigger_name} className="rounded bg-emerald-50 px-2.5 py-1.5">
                      <p className="font-mono font-semibold text-emerald-900">{tr.trigger_name}</p>
                      <p className="text-[10px] text-emerald-700">{tr.table_name} · {tr.status}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card p-5">
                <h3 className="text-xs font-bold uppercase text-brand-orange">PL/SQL &amp; Indexes</h3>
                <p className="mt-2 text-xs text-slate-600"><strong>{dbms.routines.length}</strong> Procedures/Functions</p>
                <p className="text-xs text-slate-600"><strong>{dbms.indexes.length}</strong> Indexes</p>
                <p className="text-xs text-slate-600"><strong>{dbms.sequences.length}</strong> Sequences</p>
                <div className="mt-3 space-y-1 text-[11px]">
                  {dbms.constraints.map((c) => (
                    <div key={c.constraint_type} className="flex justify-between rounded bg-slate-50 px-2 py-1">
                      <span>{({ P: 'Primary Keys', R: 'Foreign Keys', U: 'Unique', C: 'Check/Not Null' })[c.constraint_type]}</span>
                      <strong>{c.cnt}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Live SQL Query Runner (Safe curated queries) */}
            <div className="card p-6">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-navy-900">
                <Database className="h-5 w-5 text-brand-orange" /> Live Oracle SQL Demonstration Runner
              </h2>
              <p className="mt-1 text-xs text-slate-500">Click any operation below to execute live against Oracle Database <code>FREEPDB1</code>.</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {dbms.demoQueries.map((q) => (
                  <button
                    key={q.key}
                    type="button"
                    onClick={() => runDemoQuery(q.key)}
                    className="flex flex-col items-start rounded-xl border border-slate-200 p-4 text-left transition hover:border-brand-orange hover:bg-brand-orangeLight"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-900">
                      <Play className="h-3.5 w-3.5 text-brand-orange" /> {q.title}
                    </span>
                    <span className="mt-1 text-[11px] text-slate-500">{q.description}</span>
                  </button>
                ))}
              </div>

              {demoResult && (
                <div className="mt-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-navy-900">{demoResult.title}</h3>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      {demoResult.rowCount} rows · {demoResult.durationMs} ms
                    </span>
                  </div>
                  <pre className="overflow-x-auto rounded-xl bg-navy-950 p-4 text-xs text-orange-200">
                    {demoResult.sql}
                  </pre>
                  {demoResult.rows.length > 0 && (
                    <div className="db-table-wrapper max-h-80 rounded-xl border border-slate-200" tabIndex={0}>
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-100 uppercase text-slate-600">
                          <tr>
                            {Object.keys(demoResult.rows[0]).map((col) => (
                              <th key={col} className="whitespace-nowrap px-3 py-2">{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {demoResult.rows.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50">
                              {Object.values(row).map((val, cIdx) => (
                                <td key={cIdx} className="whitespace-nowrap px-3 py-2 font-mono text-slate-800">
                                  {val === null || val === undefined ? 'NULL' : String(val)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Category Modal */}
      <Modal open={catModal} onClose={() => setCatModal(false)} title="Create Product Category">
        <form onSubmit={createCategory} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Category Name</label>
            <input required value={catForm.category_name} onChange={(e) => setCatForm({ ...catForm, category_name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Description</label>
            <textarea rows={2} value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} className="input-field" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCatModal(false)} className="btn-outline">Cancel</button>
            <button type="submit" className="btn-primary">Create Category</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
