import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ProductCard, Spinner } from "../components/Layout";
import { useCart } from "../context/AppContext";
import { productsApi } from "../services/api";
import type { Category, Product } from "../db/database";

// ---------- Home ----------
export function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([productsApi.list(), productsApi.categories()]).then(
      ([p, c]) => {
        if (p.data) setProducts(p.data);
        if (c.data) setCategories(c.data);
        setLoading(false);
      },
    );
  }, []);

  const featured = products.slice(0, 4);
  const newArrivals = products.slice(4, 12);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-white rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-yellow-300 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-28 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-semibold mb-4">
              ✨ New collection 2026
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Shop smarter.<br />
              Live better.
            </h1>
            <p className="mt-4 text-lg text-white/90 max-w-md">
              Curated products from the world's best makers — delivered fast to
              your doorstep.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="px-6 py-3 bg-white text-indigo-700 font-semibold rounded-lg hover:bg-slate-100"
              >
                Shop now
              </Link>
              <Link
                to="/products?c=electronics"
                className="px-6 py-3 bg-white/10 border border-white/30 rounded-lg hover:bg-white/20"
              >
                Browse electronics
              </Link>
            </div>
            <div className="mt-8 flex gap-6 text-sm">
              <div>🚚 <b>Free</b> shipping</div>
              <div>↩️ 30-day returns</div>
              <div>🔒 Secure checkout</div>
            </div>
          </div>
          <div className="hidden md:grid grid-cols-2 gap-4">
            {featured.map((p, i) => (
              <div
                key={p.id}
                className={`rounded-2xl overflow-hidden shadow-2xl ${
                  i % 2 === 0 ? "translate-y-6" : ""
                }`}
              >
                <img src={p.image} alt={p.name} className="w-full h-48 object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="text-2xl font-bold mb-6">Shop by category</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/products?c=${c.slug}`}
              className="p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl text-center hover:shadow-md transition border border-slate-200"
            >
              <div className="text-3xl mb-2">
                {c.slug === "electronics" && "📱"}
                {c.slug === "fashion" && "👕"}
                {c.slug === "home" && "🏡"}
                {c.slug === "books" && "📚"}
                {c.slug === "sports" && "⚽"}
              </div>
              <div className="font-medium">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Featured products</h2>
          <Link to="/products" className="text-sm text-indigo-600 hover:underline">
            View all →
          </Link>
        </div>
        {loading ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* New arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <h2 className="text-2xl font-bold mb-6">New arrivals</h2>
        {loading ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Features bar */}
      <section className="bg-slate-50 border-y border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid md:grid-cols-4 gap-6 text-sm">
          <div className="flex items-center gap-3">
            <div className="text-3xl">🚚</div>
            <div>
              <div className="font-semibold">Free shipping</div>
              <div className="text-slate-600">On orders over $50</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-3xl">↩️</div>
            <div>
              <div className="font-semibold">Easy returns</div>
              <div className="text-slate-600">30-day return policy</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-3xl">🔒</div>
            <div>
              <div className="font-semibold">Secure payments</div>
              <div className="text-slate-600">256-bit SSL encryption</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-3xl">💬</div>
            <div>
              <div className="font-semibold">24/7 support</div>
              <div className="text-slate-600">We're here to help</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// ---------- Products listing ----------
export function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categorySlug = searchParams.get("c") || "";
  const query = searchParams.get("q") || "";
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("default");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      productsApi.list(categorySlug || undefined, query || undefined),
      productsApi.categories(),
    ]).then(([p, c]) => {
      if (p.data) setProducts(p.data);
      if (c.data) setCategories(c.data);
      setLoading(false);
    });
  }, [categorySlug, query]);

  const sorted = [...products].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "rating") return b.rating - a.rating;
    return 0;
  });

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (v) next.set(k, v);
      else next.delete(k);
    });
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col md:flex-row gap-6 md:items-end md:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">
            {categorySlug
              ? categories.find((c) => c.slug === categorySlug)?.name || "Shop"
              : query
                ? `Results for "${query}"`
                : "All products"}
          </h1>
          <p className="text-slate-600 mt-1">{sorted.length} products found</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <input
            type="text"
            placeholder="Search products..."
            defaultValue={query}
            onKeyDown={(e) => {
              if (e.key === "Enter")
                update({ q: (e.target as HTMLInputElement).value });
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm w-48"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="default">Sort: default</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
        {/* Sidebar filters */}
        <aside className="space-y-2">
          <div className="font-semibold text-sm text-slate-500 uppercase tracking-wide">
            Category
          </div>
          <button
            onClick={() => update({ c: "" })}
            className={`block w-full text-left px-3 py-2 rounded-lg text-sm ${
              !categorySlug ? "bg-indigo-50 text-indigo-700 font-semibold" : "hover:bg-slate-100"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => update({ c: c.slug })}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm ${
                categorySlug === c.slug
                  ? "bg-indigo-50 text-indigo-700 font-semibold"
                  : "hover:bg-slate-100"
              }`}
            >
              {c.name}
            </button>
          ))}
        </aside>

        <div>
          {loading ? (
            <Spinner />
          ) : sorted.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              No products found. Try adjusting your filters.
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {sorted.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- Product detail ----------
export function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!id) return;
    productsApi.get(Number(id)).then((res) => {
      if (res.data) setProduct(res.data);
      setLoading(false);
    });
  }, [id]);

  const handleAdd = async () => {
    if (!product) return;
    await add(product.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  if (loading) return <Spinner />;
  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <button onClick={() => navigate("/products")} className="mt-4 text-indigo-600">
          ← Back to shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate(-1)} className="text-sm text-slate-600 hover:text-indigo-600 mb-4">
        ← Back
      </button>
      <div className="grid md:grid-cols-2 gap-10">
        <div className="rounded-2xl overflow-hidden bg-slate-100">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>
        <div>
          <div className="text-sm text-slate-500 mb-2">
            ★ {product.rating.toFixed(1)} · {product.reviews} reviews
          </div>
          <h1 className="text-3xl font-bold">{product.name}</h1>
          <div className="text-3xl font-bold text-indigo-600 mt-4">
            ${product.price.toFixed(2)}
          </div>
          <div className="text-sm mt-2">
            {product.stock > 0 ? (
              <span className="text-green-600">✓ In stock ({product.stock} left)</span>
            ) : (
              <span className="text-red-600">Out of stock</span>
            )}
          </div>
          <p className="text-slate-600 mt-6 leading-relaxed">{product.description}</p>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex items-center border border-slate-300 rounded-lg">
              <button
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="px-3 py-2 hover:bg-slate-100"
              >
                −
              </button>
              <span className="px-4 font-semibold">{qty}</span>
              <button
                onClick={() => setQty(Math.min(product.stock, qty + 1))}
                className="px-3 py-2 hover:bg-slate-100"
              >
                +
              </button>
            </div>
            <button
              onClick={handleAdd}
              disabled={product.stock === 0}
              className="flex-1 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {added ? "✓ Added to cart" : "Add to cart"}
            </button>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 text-xs text-slate-600 border-t pt-6">
            <div>🚚 Free shipping</div>
            <div>↩️ 30-day returns</div>
            <div>🛡️ 2-year warranty</div>
          </div>
        </div>
      </div>
    </div>
  );
}
