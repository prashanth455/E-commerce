import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Menu,
  X,
  LogOut,
  Package,
  Store,
  ShieldCheck,
  Truck,
  Database,
  ChevronDown,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount, wishlistCount } = useCart();
  const navigate = useNavigate();

  const [searchText, setSearchText] = useState('');
  const [categories, setCategories] = useState([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    api.get('/catalog/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkCls = ({ isActive }) =>
    `whitespace-nowrap px-3 py-2 text-xs font-semibold transition rounded-lg ${
      isActive ? 'bg-white/15 text-brand-orange' : 'text-slate-200 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-navy-900 text-white shadow-lg">
      {/* Top utility announcement strip */}
      <div className="hidden border-b border-white/10 bg-navy-950/90 text-[11px] text-slate-300 sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6">
          <div className="flex items-center gap-2">
            <Database className="h-3.5 w-3.5 text-brand-orange" />
            <span>
              <strong className="text-white">E-Commerce Platform – DBMS</strong> · Powered by Oracle SQL 3NF Schema, PL/SQL Triggers &amp; REST API
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/track" className="hover:text-brand-orange">Track Shipment</Link>
            <Link to="/about" className="hover:text-brand-orange">About</Link>
            <Link to="/support" className="hover:text-brand-orange">Support</Link>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6">
        {/* Brand Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5 focus:outline-none">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange font-black text-white shadow-md">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M6 7h12l-1 13H7L6 7z" />
              <path d="M9 7V5a3 3 0 0 1 6 0v2" />
            </svg>
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-white">
              Nexa<span className="text-brand-orange">Mart</span>
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-wider text-slate-300 sm:block">
              DBMS Commerce
            </span>
          </div>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative hidden flex-1 md:block" role="search">
          <label htmlFor="global-search" className="sr-only">Search products</label>
          <input
            id="global-search"
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search laptops, headphones, fashion, books, beauty..."
            className="w-full rounded-xl border border-white/15 bg-white py-2.5 pl-4 pr-12 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/40"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-1.5 top-1/2 flex h-8 w-9 -translate-y-1/2 items-center justify-center rounded-lg bg-brand-orange text-white transition hover:bg-brand-orangeDark"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        {/* Actions */}
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Wishlist */}
          <Link
            to="/profile?tab=wishlist"
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-sm font-medium text-slate-100 transition hover:bg-white/10"
          >
            <Heart className="h-5 w-5" />
            <span className="hidden text-xs font-semibold lg:inline">Wishlist</span>
            {wishlistCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-orange px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Shopping Cart */}
          <Link
            to="/cart"
            aria-label={`Shopping cart (${cartCount} items)`}
            className="relative flex h-10 items-center gap-1.5 rounded-xl bg-white/10 px-3 text-sm font-semibold text-white transition hover:bg-brand-orange"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="hidden text-xs sm:inline">Cart</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-orange px-1.5 text-[11px] font-bold text-white">
              {cartCount}
            </span>
          </Link>

          {/* Auth / User Menu */}
          {!isAuthenticated ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/auth"
                state={{ mode: 'login' }}
                className="rounded-xl border border-white/25 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Login
              </Link>
              <Link
                to="/auth"
                state={{ mode: 'register' }}
                className="rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-orangeDark"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                aria-expanded={profileOpen}
                className="flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-3 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <User className="h-4 w-4 text-brand-orange" />
                <span className="max-w-[110px] truncate">{user?.name}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-75" />
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-xl">
                    <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
                      <p className="truncate text-sm font-bold text-navy-900">{user?.name}</p>
                      <p className="truncate text-xs text-slate-500">{user?.email}</p>
                      <span className="mt-1 inline-block rounded-full bg-navy-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-orange">
                        {user?.role}
                      </span>
                    </div>
                    <div className="p-1.5 text-sm">
                      {user?.role === 'customer' && (
                        <>
                          <Link onClick={() => setProfileOpen(false)} to="/profile" className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-slate-100">
                            <User className="h-4 w-4 text-navy-600" /> My Profile &amp; Addresses
                          </Link>
                          <Link onClick={() => setProfileOpen(false)} to="/orders" className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-slate-100">
                            <Package className="h-4 w-4 text-navy-600" /> My Orders
                          </Link>
                          <Link onClick={() => setProfileOpen(false)} to="/track" className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-slate-100">
                            <Truck className="h-4 w-4 text-navy-600" /> Track Shipment
                          </Link>
                        </>
                      )}
                      {user?.role === 'seller' && (
                        <Link onClick={() => setProfileOpen(false)} to="/seller" className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-slate-100">
                          <Store className="h-4 w-4 text-brand-orange" /> Seller Dashboard
                        </Link>
                      )}
                      {user?.role === 'admin' && (
                        <Link onClick={() => setProfileOpen(false)} to="/admin" className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-slate-100">
                          <ShieldCheck className="h-4 w-4 text-brand-orange" /> Admin Dashboard
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" /> Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Category & Primary Navigation Bar */}
      <nav aria-label="Product Categories" className="border-t border-white/10 bg-navy-800/95">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5 no-scrollbar sm:px-6">
          <NavLink to="/" end className={navLinkCls}>Home</NavLink>
          <NavLink to="/products" end className={navLinkCls}>All Products</NavLink>
          {categories.map((cat) => (
            <Link
              key={cat.category_id}
              to={`/products?category=${encodeURIComponent(cat.slug)}`}
              className="whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-brand-orange"
            >
              {cat.category_name}
            </Link>
          ))}
          <div className="ml-auto hidden items-center gap-1 pl-3 lg:flex">
            <NavLink to="/seller" className={navLinkCls}>
              <span className="inline-flex items-center gap-1"><Store className="h-3.5 w-3.5" /> Seller</span>
            </NavLink>
            <NavLink to="/admin" className={navLinkCls}>
              <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Admin</span>
            </NavLink>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-navy-900 px-4 pb-5 pt-3 md:hidden">
          <form onSubmit={handleSearch} className="relative mb-4">
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl bg-white py-2.5 pl-4 pr-11 text-sm text-navy-900"
            />
            <button type="submit" aria-label="Search" className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg bg-brand-orange text-white">
              <Search className="h-4 w-4" />
            </button>
          </form>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Link onClick={() => setMobileOpen(false)} to="/products" className="rounded-lg bg-white/10 px-3 py-2 font-medium">All Products</Link>
            <Link onClick={() => setMobileOpen(false)} to="/track" className="rounded-lg bg-white/10 px-3 py-2 font-medium">Track Shipment</Link>
            <Link onClick={() => setMobileOpen(false)} to="/seller" className="rounded-lg bg-white/10 px-3 py-2 font-medium">Seller Portal</Link>
            <Link onClick={() => setMobileOpen(false)} to="/admin" className="rounded-lg bg-white/10 px-3 py-2 font-medium">Admin Portal</Link>
          </div>
          {!isAuthenticated ? (
            <div className="mt-4 flex gap-2">
              <Link onClick={() => setMobileOpen(false)} to="/auth" state={{ mode: 'login' }} className="flex-1 rounded-xl border border-white/30 py-2.5 text-center text-sm font-semibold">Login</Link>
              <Link onClick={() => setMobileOpen(false)} to="/auth" state={{ mode: 'register' }} className="flex-1 rounded-xl bg-brand-orange py-2.5 text-center text-sm font-bold">Register</Link>
            </div>
          ) : (
            <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
              <p className="text-xs text-slate-300">Signed in as <strong className="text-white">{user?.name}</strong> ({user?.role})</p>
              {user?.role === 'customer' && (
                <div className="flex gap-2">
                  <Link onClick={() => setMobileOpen(false)} to="/profile" className="flex-1 rounded-lg bg-white/10 py-2 text-center text-xs font-semibold">Profile</Link>
                  <Link onClick={() => setMobileOpen(false)} to="/orders" className="flex-1 rounded-lg bg-white/10 py-2 text-center text-xs font-semibold">Orders</Link>
                </div>
              )}
              <button type="button" onClick={handleLogout} className="w-full rounded-xl bg-rose-600 py-2 text-xs font-bold">Logout</button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
