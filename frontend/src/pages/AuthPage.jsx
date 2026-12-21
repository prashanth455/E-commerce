import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { User, Store, ShieldCheck, KeyRound, Mail, ArrowRight } from 'lucide-react';
import { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ROLE_CONFIG = {
  customer: { label: 'Customer', icon: User, demoEmail: 'aarav.sharma@example.com', demoPass: 'Customer@123' },
  seller: { label: 'Seller', icon: Store, demoEmail: 'techzone@nexamart.com', demoPass: 'Seller@123' },
  admin: { label: 'Admin', icon: ShieldCheck, demoEmail: 'admin@nexamart.com', demoPass: 'Admin@123' },
};

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { login, registerCustomer, registerSeller } = useAuth();

  const [role, setRole] = useState(location.state?.defaultRole || 'customer');
  const [mode, setMode] = useState(location.state?.mode || 'login');
  const [busy, setBusy] = useState(false);

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Registration fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [dob, setDob] = useState('');
  const [storeName, setStoreName] = useState('');
  const [gstNumber, setGstNumber] = useState('');

  const switchRole = (r) => {
    setRole(r);
    if (r === 'admin') setMode('login');
  };

  const fillDemo = () => {
    setEmail(ROLE_CONFIG[role].demoEmail);
    setPassword(ROLE_CONFIG[role].demoPass);
    setMode('login');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setBusy(true);
      if (mode === 'login') {
        const user = await login(role, email, password);
        toast.success(`Welcome back, ${user.name}!`);
        if (location.state?.from) navigate(location.state.from);
        else if (role === 'admin') navigate('/admin');
        else if (role === 'seller') navigate('/seller');
        else navigate('/');
      } else if (role === 'customer') {
        const user = await registerCustomer({
          customer_name: name,
          email,
          password,
          phone_number: phone,
          address,
          date_of_birth: dob || null,
        });
        toast.success(`Welcome to NexaMart, ${user.name}! Your account & cart are ready.`);
        navigate('/');
      } else if (role === 'seller') {
        const user = await registerSeller({
          seller_name: name,
          store_name: storeName,
          email,
          password,
          phone_number: phone,
          business_address: address,
          gst_number: gstNumber || null,
        });
        toast.success(`Seller store "${user.store_name}" registered!`);
        navigate('/seller');
      }
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card lg:grid-cols-12">
        {/* Left Navy Promo Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-8 text-white lg:col-span-5">
          <div>
            <span className="inline-flex rounded-full bg-brand-orange/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-300">
              JWT + Bcrypt Secured
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight">
              Access Your <span className="text-brand-orange">NexaMart</span> Account
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Unified role-based authentication backed by Oracle SQL tables (<code className="text-orange-200">CUSTOMER</code>, <code className="text-orange-200">SELLER</code>, <code className="text-orange-200">ADMIN_USER</code>) with salted bcrypt password hashes.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-white/15 bg-white/5 p-4 text-xs">
            <p className="font-bold uppercase tracking-wider text-orange-300">Quick Demo Credentials</p>
            <div className="mt-2.5 space-y-1.5 text-slate-200">
              <p><strong>Customer:</strong> aarav.sharma@example.com / Customer@123</p>
              <p><strong>Seller:</strong> techzone@nexamart.com / Seller@123</p>
              <p><strong>Admin:</strong> admin@nexamart.com / Admin@123</p>
            </div>
            <button
              type="button"
              onClick={fillDemo}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-brand-orange px-3 py-1.5 font-bold text-white transition hover:bg-brand-orangeDark"
            >
              Auto-fill {ROLE_CONFIG[role].label} Login
            </button>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-8 lg:col-span-7">
          {/* Role Switcher */}
          <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1">
            {Object.entries(ROLE_CONFIG).map(([key, cfg]) => {
              const Icon = cfg.icon;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => switchRole(key)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                    role === key ? 'bg-navy-900 text-white shadow-sm' : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {cfg.label}
                </button>
              );
            })}
          </div>

          {/* Login / Register Toggle */}
          <div className="mt-5 flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-xl font-extrabold text-navy-900">
              {mode === 'login' ? `${ROLE_CONFIG[role].label} Login` : `Register as ${ROLE_CONFIG[role].label}`}
            </h2>
            {role !== 'admin' && (
              <button
                type="button"
                onClick={() => setMode((m) => (m === 'login' ? 'register' : 'login'))}
                className="text-xs font-bold text-brand-orange hover:underline"
              >
                {mode === 'login' ? 'Create new account' : 'Already have an account?'}
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="auth-name" className="mb-1 block text-xs font-bold text-slate-700">Full Name</label>
                  <input id="auth-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="input-field" />
                </div>
                <div>
                  <label htmlFor="auth-phone" className="mb-1 block text-xs font-bold text-slate-700">Phone Number</label>
                  <input id="auth-phone" required pattern="^[0-9+\-\s()]{7,20}$" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" className="input-field" />
                </div>
                {role === 'seller' && (
                  <>
                    <div>
                      <label htmlFor="auth-store" className="mb-1 block text-xs font-bold text-slate-700">Store Name</label>
                      <input id="auth-store" required value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="e.g. Prime Gadgets" className="input-field" />
                    </div>
                    <div>
                      <label htmlFor="auth-gst" className="mb-1 block text-xs font-bold text-slate-700">GST Number (optional)</label>
                      <input id="auth-gst" value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} placeholder="29AABCT1234F1Z5" className="input-field" />
                    </div>
                  </>
                )}
                {role === 'customer' && (
                  <div className="sm:col-span-2">
                    <label htmlFor="auth-dob" className="mb-1 block text-xs font-bold text-slate-700">Date of Birth (optional)</label>
                    <input id="auth-dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="input-field" />
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label htmlFor="auth-address" className="mb-1 block text-xs font-bold text-slate-700">
                    {role === 'seller' ? 'Business Address' : 'Delivery Address'}
                  </label>
                  <input id="auth-address" required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, City, State, PIN" className="input-field" />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="mb-1 block text-xs font-bold text-slate-700">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="mb-1 block text-xs font-bold text-slate-700">Password</label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={mode === 'register' ? 6 : 1}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter password'}
                  className="input-field pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={busy} className="btn-primary w-full py-3">
              {busy ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
