import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  Shirt,
  Home,
  BookOpen,
  Sparkles,
  Dumbbell,
  Truck,
  ShieldCheck,
  Database,
  RefreshCcw,
  Tag,
  Zap,
} from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';

const ICON_MAP = {
  Cpu,
  Shirt,
  Home,
  BookOpen,
  Sparkles,
  Dumbbell,
  Tag,
};

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [topDeals, setTopDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/catalog/categories'),
      api.get('/catalog/products?featured=true&limit=8'),
      api.get('/catalog/products?sort=discount&limit=4'),
    ])
      .then(([catRes, featRes, dealRes]) => {
        setCategories(catRes.data.categories || []);
        setFeatured(featRes.data.products || []);
        setTopDeals(dealRes.data.products || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-orange/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-orange/40 bg-brand-orange/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-300">
              <Zap className="h-3.5 w-3.5" /> Season Mega Deals · Up to 40% Off
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Smart Shopping Meets <span className="text-brand-orange">Real-Time DBMS</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Explore curated electronics, fashion, home appliances, books, beauty &amp; sports — powered by a fully normalized 3NF Oracle SQL backend with live cart, orders, tracking &amp; analytics.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/products" className="btn-primary px-6 py-3 text-base">
                Shop Now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/track"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-base font-semibold text-white transition hover:bg-white/20"
              >
                Track Shipment
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-6 border-t border-white/10 pt-6 text-sm text-slate-300">
              <div><strong className="block text-xl font-extrabold text-white">24+</strong>Curated Products</div>
              <div><strong className="block text-xl font-extrabold text-white">6</strong>Verified Sellers</div>
              <div><strong className="block text-xl font-extrabold text-white">16</strong>Oracle 3NF Tables</div>
              <div><strong className="block text-xl font-extrabold text-white">100%</strong>Live DB CRUD</div>
            </div>
          </div>

          <div className="hidden lg:col-span-5 lg:block">
            <div className="relative">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur">
                <img
                  src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=900&q=80"
                  alt="Online shopping lifestyle banner"
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                />
              </div>
              <div className="absolute -bottom-5 -left-5 rounded-2xl border border-slate-100 bg-white px-4 py-3 text-navy-900 shadow-xl">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Live Oracle Engine</p>
                <p className="flex items-center gap-2 text-sm font-extrabold">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  ACID Transactions Active
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Features Strip */}
      <section className="mx-auto -mt-6 max-w-7xl px-4 sm:px-6 relative z-10">
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-4 sm:p-5">
          {[
            { icon: Truck, title: 'Free Express Shipping', desc: 'On all orders above ₹999' },
            { icon: ShieldCheck, title: 'Simulated Secure Pay', desc: 'UPI, Cards & Cash on Delivery' },
            { icon: RefreshCcw, title: 'Instant Stock Sync', desc: 'PL/SQL cancel & refund triggers' },
            { icon: Database, title: '3NF Relational DB', desc: 'PK, FK, Views, Indexes & TCL' },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3.5 px-2 py-1">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-orangeLight text-brand-orange">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-navy-900">{item.title}</p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">Browse by Category</p>
            <h2 className="mt-1 text-2xl font-extrabold text-navy-900 sm:text-3xl">Shop Top Departments</h2>
          </div>
          <Link to="/products" className="inline-flex items-center gap-1 text-sm font-bold text-navy-700 hover:text-brand-orange">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => {
            const Icon = ICON_MAP[cat.icon_name] || Tag;
            return (
              <Link
                key={cat.category_id}
                to={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="group card flex flex-col items-center p-5 text-center transition hover:-translate-y-1 hover:border-brand-orange/40 hover:shadow-card-hover"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-900 transition group-hover:bg-brand-orange group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-bold text-navy-900">{cat.category_name}</p>
                <p className="mt-0.5 text-xs text-slate-500">{cat.product_count} products</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">Curated Picks</p>
            <h2 className="mt-1 text-2xl font-extrabold text-navy-900 sm:text-3xl">Featured Products</h2>
          </div>
          <Link to="/products?sort=rating" className="inline-flex items-center gap-1 text-sm font-bold text-navy-700 hover:text-brand-orange">
            Explore More <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200/80" />
            ))}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.product_id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Promo Split Banner */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-navy-900 to-navy-700 p-8 text-white shadow-card">
            <span className="rounded-full bg-brand-orange px-3 py-1 text-[11px] font-bold uppercase tracking-wider">Seller Portal</span>
            <h3 className="mt-4 text-2xl font-extrabold">Sell Your Products on NexaMart</h3>
            <p className="mt-2 max-w-md text-sm text-slate-300">
              Manage inventory, restock via Oracle stored procedures, inspect received orders &amp; view live Chart.js sales reports.
            </p>
            <Link to="/seller" className="btn-primary mt-6">
              Open Seller Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-orange to-orange-600 p-8 text-white shadow-card">
            <span className="rounded-full bg-navy-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">Admin &amp; DBMS</span>
            <h3 className="mt-4 text-2xl font-extrabold">Analytics &amp; SQL Explorer</h3>
            <p className="mt-2 max-w-md text-sm text-orange-50">
              Full CRUD for all tables, interactive revenue &amp; category charts, plus live JOIN, GROUP BY, Subquery &amp; Trigger Audit inspection.
            </p>
            <Link to="/admin" className="btn-navy mt-6">
              Open Admin Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Top Discount Deals */}
      {topDeals.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">Best Value</p>
              <h2 className="mt-1 text-2xl font-extrabold text-navy-900 sm:text-3xl">Biggest Price Drops</h2>
            </div>
            <Link to="/products?sort=discount" className="inline-flex items-center gap-1 text-sm font-bold text-navy-700 hover:text-brand-orange">
              All Deals <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {topDeals.map((product) => (
              <ProductCard key={product.product_id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
