import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, RotateCcw, PackageSearch } from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [mobileFilters, setMobileFilters] = useState(false);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'featured';
  const minPrice = searchParams.get('min_price') || '';
  const maxPrice = searchParams.get('max_price') || '';
  const inStock = searchParams.get('in_stock') === 'true';

  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    api.get('/catalog/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category && category !== 'all') params.set('category', category);
    if (sort) params.set('sort', sort);
    if (minPrice) params.set('min_price', minPrice);
    if (maxPrice) params.set('max_price', maxPrice);
    if (inStock) params.set('in_stock', 'true');

    api.get(`/catalog/products?${params.toString()}`)
      .then((res) => {
        setProducts(res.data.products || []);
        setTotal(res.data.pagination?.total || 0);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [search, category, sort, minPrice, maxPrice, inStock]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === false) next.delete(key);
    else next.set(key, String(value));
    setSearchParams(next);
  };

  const resetFilters = () => {
    setLocalSearch('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', localSearch.trim());
  };

  const activeCategoryName =
    category === 'all'
      ? 'All Products'
      : categories.find((c) => c.slug === category)?.category_name || category;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">Product Catalog</p>
          <h1 className="mt-1 text-2xl font-extrabold text-navy-900 sm:text-3xl">{activeCategoryName}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Showing <strong className="text-navy-900">{total}</strong> product{total === 1 ? '' : 's'} from Oracle view <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">vw_product_catalog</code>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFilters((v) => !v)}
            className="btn-outline lg:hidden"
          >
            <Filter className="h-4 w-4" /> Filters
          </button>
          <label htmlFor="sort-select" className="sr-only">Sort products</label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-navy-900 focus:border-navy-900 focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="discount">Biggest Discount</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside className={`${mobileFilters ? 'block' : 'hidden'} lg:col-span-3 lg:block`}>
          <div className="card sticky top-36 space-y-6 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-navy-900">Filters</h2>
              <button type="button" onClick={resetFilters} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-orange hover:underline">
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            {/* Search */}
            <form onSubmit={handleSearchSubmit}>
              <label htmlFor="filter-search" className="mb-1.5 block text-xs font-bold text-slate-700">Keyword</label>
              <div className="relative">
                <input
                  id="filter-search"
                  type="text"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder="Name, brand..."
                  className="input-field pr-9"
                />
                <button type="submit" aria-label="Apply search" className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand-orange">
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* Category */}
            <div>
              <p className="mb-2 text-xs font-bold text-slate-700">Category</p>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => updateParam('category', 'all')}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                    category === 'all' ? 'bg-navy-900 font-semibold text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>All Categories</span>
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.category_id}
                    type="button"
                    onClick={() => updateParam('category', cat.slug)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                      category === cat.slug ? 'bg-navy-900 font-semibold text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{cat.category_name}</span>
                    <span className={`text-xs ${category === cat.slug ? 'text-orange-300' : 'text-slate-400'}`}>
                      {cat.product_count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <p className="mb-2 text-xs font-bold text-slate-700">Price Range (₹)</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => updateParam('min_price', e.target.value)}
                  className="input-field py-2 text-xs"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => updateParam('max_price', e.target.value)}
                  className="input-field py-2 text-xs"
                />
              </div>
            </div>

            {/* Availability */}
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => updateParam('in_stock', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-brand-orange"
              />
              <span className="font-medium">In stock items only</span>
            </label>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200/80" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="card flex flex-col items-center justify-center p-14 text-center">
              <PackageSearch className="h-12 w-12 text-slate-300" />
              <h3 className="mt-3 text-lg font-bold text-navy-900">No products matched your filters</h3>
              <p className="mt-1 text-sm text-slate-500">Try clearing your search keyword or adjusting the price range.</p>
              <button type="button" onClick={resetFilters} className="btn-primary mt-5">
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.product_id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
