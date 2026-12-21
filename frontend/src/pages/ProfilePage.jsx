import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { User, MapPin, Heart, Plus, Trash2, CheckCircle2, CreditCard } from 'lucide-react';
import api, { formatINR, formatDate, getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import StatusBadge from '../components/StatusBadge';

export default function ProfilePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';
  const { updateUser } = useAuth();
  const { fetchWishlist } = useCart();
  const toast = useToast();

  const [profile, setProfile] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [payments, setPayments] = useState([]);
  const [form, setForm] = useState({ customer_name: '', phone_number: '', address: '', date_of_birth: '' });
  const [addrForm, setAddrForm] = useState({ label: 'Home', recipient_name: '', phone_number: '', street_address: '', city: '', state: '', postal_code: '', is_default: false });
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [pRes, aRes, wRes, payRes] = await Promise.all([
        api.get('/customer/profile'),
        api.get('/customer/addresses'),
        api.get('/customer/wishlist'),
        api.get('/payments/my'),
      ]);
      const p = pRes.data.profile;
      setProfile(p);
      setForm({
        customer_name: p.customer_name || '',
        phone_number: p.phone_number || '',
        address: p.address || '',
        date_of_birth: p.date_of_birth ? new Date(p.date_of_birth).toISOString().slice(0, 10) : '',
      });
      setAddresses(aRes.data.addresses || []);
      setWishlist(wRes.data.wishlist || []);
      setPayments(payRes.data.payments || []);
    } catch (err) {
      toast.error(getApiError(err));
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await api.put('/customer/profile', form);
      updateUser({ ...res.data.profile, id: res.data.profile.customer_id, name: res.data.profile.customer_name, role: 'customer' });
      toast.success(res.data.message);
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customer/addresses', addrForm);
      toast.success('Delivery address saved.');
      setAddrForm({ label: 'Home', recipient_name: '', phone_number: '', street_address: '', city: '', state: '', postal_code: '', is_default: false });
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const deleteAddress = async (id) => {
    try {
      await api.delete(`/customer/addresses/${id}`);
      toast.info('Address deleted.');
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const setDefaultAddr = async (id) => {
    try {
      await api.put(`/customer/addresses/${id}/default`);
      toast.success('Default address updated.');
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'addresses', label: `Addresses (${addresses.length})`, icon: MapPin },
    { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
    { id: 'payments', label: `Payments (${payments.length})`, icon: CreditCard },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy-900 p-6 text-white shadow-card">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-orange text-2xl font-extrabold">
            {profile?.customer_name?.[0] || 'C'}
          </div>
          <div>
            <h1 className="text-xl font-extrabold">{profile?.customer_name || 'Customer Account'}</h1>
            <p className="text-xs text-slate-300">{profile?.email} · Customer ID #{profile?.customer_id}</p>
          </div>
        </div>
        <div className="flex gap-6 text-center text-xs">
          <div><strong className="block text-lg text-brand-orange">{profile?.total_orders || 0}</strong>Orders</div>
          <div><strong className="block text-lg text-emerald-400">{formatINR(profile?.lifetime_value || 0)}</strong>Lifetime Spend</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setSearchParams({ tab: t.id });
              if (t.id === 'wishlist') fetchWishlist().then(loadAll);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === t.id ? 'bg-navy-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
        <Link to="/orders" className="btn-outline ml-auto px-4 py-2 text-xs">View Order History →</Link>
      </div>

      <div className="mt-6">
        {activeTab === 'profile' && (
          <form onSubmit={saveProfile} className="card max-w-2xl space-y-4 p-6">
            <h2 className="text-lg font-extrabold text-navy-900">Personal Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Customer Name</label>
                <input required value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Phone Number</label>
                <input required value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Date of Birth</label>
                <input type="date" value={form.date_of_birth} onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Member Since</label>
                <input disabled value={formatDate(profile?.registration_date)} className="input-field bg-slate-100 text-slate-500" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">Primary Address</label>
                <textarea rows={2} required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" />
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        )}

        {activeTab === 'addresses' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              {addresses.map((addr) => (
                <div key={addr.address_id} className="card flex flex-wrap items-start justify-between gap-3 p-4">
                  <div className="text-sm">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-navy-900 px-2 py-0.5 text-[10px] font-bold uppercase text-white">{addr.label}</span>
                      {addr.is_default === 1 && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Default
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 font-bold text-navy-900">{addr.recipient_name}</p>
                    <p className="text-xs text-slate-600">{addr.street_address}, {addr.city}, {addr.state} - {addr.postal_code}</p>
                    <p className="text-xs text-slate-500">Phone: {addr.phone_number}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {!addr.is_default && (
                      <button type="button" onClick={() => setDefaultAddr(addr.address_id)} className="btn-outline px-2.5 py-1 text-xs">
                        Set Default
                      </button>
                    )}
                    <button type="button" onClick={() => deleteAddress(addr.address_id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
              {addresses.length === 0 && <div className="card p-8 text-center text-sm text-slate-500">No saved delivery addresses yet.</div>}
            </div>

            <form onSubmit={addAddress} className="card space-y-3 p-5 lg:col-span-5">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-navy-900"><Plus className="h-4 w-4 text-brand-orange" /> Add Delivery Address</h3>
              <div className="grid grid-cols-2 gap-3">
                <select value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} className="input-field">
                  <option>Home</option><option>Work</option><option>Hostel</option><option>Other</option>
                </select>
                <input required placeholder="Phone" value={addrForm.phone_number} onChange={(e) => setAddrForm({ ...addrForm, phone_number: e.target.value })} className="input-field" />
              </div>
              <input required placeholder="Recipient Full Name" value={addrForm.recipient_name} onChange={(e) => setAddrForm({ ...addrForm, recipient_name: e.target.value })} className="input-field" />
              <input required placeholder="Street Address / Flat / Landmark" value={addrForm.street_address} onChange={(e) => setAddrForm({ ...addrForm, street_address: e.target.value })} className="input-field" />
              <div className="grid grid-cols-3 gap-2">
                <input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="input-field" />
                <input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} className="input-field" />
                <input required placeholder="PIN" value={addrForm.postal_code} onChange={(e) => setAddrForm({ ...addrForm, postal_code: e.target.value })} className="input-field" />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-600">
                <input type="checkbox" checked={addrForm.is_default} onChange={(e) => setAddrForm({ ...addrForm, is_default: e.target.checked })} className="accent-brand-orange" />
                Make default delivery address
              </label>
              <button type="submit" className="btn-primary w-full">Save Address</button>
            </form>
          </div>
        )}

        {activeTab === 'wishlist' && (
          wishlist.length === 0 ? (
            <div className="card p-12 text-center">
              <Heart className="mx-auto h-10 w-10 text-slate-300" />
              <h3 className="mt-3 text-lg font-bold text-navy-900">Your wishlist is empty</h3>
              <Link to="/products" className="btn-primary mt-4">Explore Products</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {wishlist.map((p) => <ProductCard key={p.product_id} product={p} />)}
            </div>
          )
        )}

        {activeTab === 'payments' && (
          <div className="card overflow-hidden">
            <div className="db-table-wrapper db-responsive-table" tabIndex={0} role="region" aria-label="Payment History">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Transaction Ref</th>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((pay) => (
                    <tr key={pay.payment_id} className="hover:bg-slate-50/70">
                      <td data-label="Ref" className="px-4 py-3 font-mono text-xs font-semibold text-navy-900">{pay.transaction_ref}</td>
                      <td data-label="Order" className="px-4 py-3 font-semibold">{pay.order_number}</td>
                      <td data-label="Method" className="px-4 py-3">{pay.payment_method}</td>
                      <td data-label="Amount" className="px-4 py-3 font-bold">{formatINR(pay.payment_amount)}</td>
                      <td data-label="Date" className="px-4 py-3 text-xs text-slate-500">{formatDate(pay.payment_date)}</td>
                      <td data-label="Status" className="px-4 py-3"><StatusBadge status={pay.payment_status} /></td>
                    </tr>
                  ))}
                  {payments.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No payments recorded yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
