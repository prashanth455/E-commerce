import { useEffect, useState, useCallback } from 'react';
import {
  Store,
  Package,
  TrendingUp,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  RefreshCcw,
  ShoppingBag,
  Star,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import api, { formatINR, formatDate, getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const EMPTY_FORM = {
  product_name: '',
  description: '',
  brand: '',
  price: '',
  original_price: '',
  stock_quantity: '',
  category_id: '4001',
  product_image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
};

export default function SellerDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [dRes, pRes, oRes, cRes] = await Promise.all([
        api.get('/seller/dashboard'),
        api.get('/seller/products'),
        api.get('/seller/orders'),
        api.get('/catalog/categories'),
      ]);
      setDashboard(dRes.data);
      setProducts(pRes.data.products || []);
      setOrders(oRes.data.orders || []);
      setCategories(cRes.data.categories || []);
    } catch (err) {
      toast.error(getApiError(err));
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, category_id: String(categories[0]?.category_id || 4001) });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      product_name: p.product_name,
      description: p.description,
      brand: p.brand || '',
      price: String(p.price),
      original_price: String(p.original_price || p.price),
      stock_quantity: String(p.stock_quantity),
      category_id: String(p.category_id),
      product_image: p.product_image,
    });
    setModalOpen(true);
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    try {
      setBusy(true);
      if (editing) {
        await api.put(`/seller/products/${editing.product_id}`, form);
        toast.success('Product updated successfully.');
      } else {
        await api.post('/seller/products', form);
        toast.success('New product added to catalog!');
      }
      setModalOpen(false);
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteProduct = async (pid) => {
    if (!window.confirm('Delete or archive this product?')) return;
    try {
      const res = await api.delete(`/seller/products/${pid}`);
      toast.success(res.data.message);
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const restockProduct = async (pid) => {
    const val = window.prompt('Enter quantity to add to stock:', '15');
    if (!val) return;
    try {
      const res = await api.post(`/seller/products/${pid}/restock`, { add_qty: Number(val) });
      toast.success(res.data.message);
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const stats = dashboard?.stats || {};
  const chartData = {
    labels: (dashboard?.monthlySales || []).map((m) => m.month_label),
    datasets: [
      {
        label: 'Monthly Sales Revenue (₹)',
        data: (dashboard?.monthlySales || []).map((m) => Number(m.revenue)),
        backgroundColor: '#f97316',
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white shadow-card">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-orange">
            <Store className="h-7 w-7 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-orange-300">Seller Portal</p>
            <h1 className="text-2xl font-extrabold">{user?.store_name || user?.name}</h1>
            <p className="text-xs text-slate-300">Owner: {user?.name} · Seller ID #{user?.id}</p>
          </div>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" /> Add New Product
        </button>
      </div>

      {/* KPIs */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Active Products', value: stats.total_products || 0, icon: Package, color: 'text-navy-900 bg-navy-50' },
          { label: 'Units Sold', value: stats.units_sold || 0, icon: ShoppingBag, color: 'text-blue-700 bg-blue-50' },
          { label: 'Gross Revenue', value: formatINR(stats.gross_revenue || 0), icon: TrendingUp, color: 'text-emerald-700 bg-emerald-50' },
          { label: 'Avg Store Rating', value: `${Number(stats.avg_store_rating || 0).toFixed(2)} ★`, icon: Star, color: 'text-brand-orange bg-brand-orangeLight' },
        ].map((k) => (
          <div key={k.label} className="card flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold text-slate-500">{k.label}</p>
              <p className="mt-1 text-2xl font-extrabold text-navy-900">{k.value}</p>
            </div>
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${k.color}`}>
              <k.icon className="h-6 w-6" />
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'overview', label: 'Sales Report' },
          { id: 'products', label: `My Products (${products.length})` },
          { id: 'orders', label: `Received Orders (${orders.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === t.id ? 'bg-navy-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="card p-6 lg:col-span-7">
            <h2 className="text-base font-extrabold text-navy-900">Monthly Sales Revenue</h2>
            <p className="text-xs text-slate-500">Aggregated directly from Oracle <code className="rounded bg-slate-100 px-1">ORDER_ITEM</code> &amp; <code className="rounded bg-slate-100 px-1">ORDERS</code></p>
            <div className="mt-4 h-72">
              {dashboard?.monthlySales?.length > 0 ? (
                <Bar
                  data={chartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true } },
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">No sales recorded yet.</div>
              )}
            </div>
          </div>

          <div className="card p-6 lg:col-span-5">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-navy-900">
              <AlertTriangle className="h-5 w-5 text-amber-500" /> Low Stock Alerts (&le; 10)
            </h2>
            <ul className="mt-4 space-y-2.5">
              {(dashboard?.lowStock || []).map((p) => (
                <li key={p.product_id} className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs">
                  <div>
                    <p className="font-bold text-navy-900">{p.product_name}</p>
                    <p className="text-amber-800">Only <strong>{p.stock_quantity}</strong> left</p>
                  </div>
                  <button type="button" onClick={() => restockProduct(p.product_id)} className="btn-navy px-3 py-1.5 text-xs">
                    + Restock
                  </button>
                </li>
              ))}
              {(!dashboard?.lowStock || dashboard.lowStock.length === 0) && (
                <p className="py-8 text-center text-sm text-emerald-700">All products are well stocked!</p>
              )}
            </ul>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="card mt-6 overflow-hidden">
          <div className="db-table-wrapper db-responsive-table" tabIndex={0} role="region" aria-label="Seller Products">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.product_id} className="hover:bg-slate-50/70">
                    <td data-label="Product" className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.product_image} alt={p.product_name} className="h-10 w-10 rounded-lg object-cover bg-slate-100" />
                        <div>
                          <p className="font-bold text-navy-900">{p.product_name}</p>
                          <p className="text-xs text-slate-400">#{p.product_id} · {p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td data-label="Category" className="px-4 py-3 text-xs font-medium">{p.category_name}</td>
                    <td data-label="Price" className="px-4 py-3 font-bold text-navy-900">{formatINR(p.price)}</td>
                    <td data-label="Stock" className="px-4 py-3 font-bold">{p.stock_quantity}</td>
                    <td data-label="Status" className="px-4 py-3"><StatusBadge status={p.is_active ? p.availability_status : 'Archived'} /></td>
                    <td data-label="Actions" className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button type="button" onClick={() => restockProduct(p.product_id)} title="Restock via SP" className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100">
                          <RefreshCcw className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => openEdit(p)} title="Edit product" className="rounded-lg bg-navy-50 p-1.5 text-navy-800 hover:bg-navy-100">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => deleteProduct(p.product_id)} title="Delete product" className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="card mt-6 overflow-hidden">
          <div className="db-table-wrapper db-responsive-table" tabIndex={0} role="region" aria-label="Seller Orders">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o, i) => (
                  <tr key={`${o.order_id}-${o.product_id}-${i}`} className="hover:bg-slate-50/70">
                    <td data-label="Order" className="px-4 py-3 font-bold text-navy-900">{o.order_number}</td>
                    <td data-label="Customer" className="px-4 py-3 text-xs">{o.customer_name}</td>
                    <td data-label="Product" className="px-4 py-3 font-medium">{o.product_name}</td>
                    <td data-label="Qty" className="px-4 py-3">{o.quantity}</td>
                    <td data-label="Total" className="px-4 py-3 font-bold text-emerald-700">{formatINR(o.line_total)}</td>
                    <td data-label="Date" className="px-4 py-3 text-xs text-slate-500">{formatDate(o.order_date)}</td>
                    <td data-label="Status" className="px-4 py-3"><StatusBadge status={o.order_status} /></td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No received orders yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Product' : 'Add New Product'} maxWidth="max-w-xl">
        <form onSubmit={saveProduct} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">Product Name</label>
              <input required value={form.product_name} onChange={(e) => setForm({ ...form, product_name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Category</label>
              <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input-field">
                {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Brand</label>
              <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Selling Price (₹)</label>
              <input required type="number" min="1" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">MRP / Original Price (₹)</label>
              <input type="number" min="1" step="0.01" value={form.original_price} onChange={(e) => setForm({ ...form, original_price: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Stock Quantity</label>
              <input required type="number" min="0" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Image URL</label>
              <input required type="url" value={form.product_image} onChange={(e) => setForm({ ...form, product_image: e.target.value })} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">Description</label>
              <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
