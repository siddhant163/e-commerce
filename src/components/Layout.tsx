import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AppContext";
import { useCart } from "../context/AppContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <span className="text-2xl">🛍️</span>
          <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            ShopSphere
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "text-indigo-600" : "hover:text-indigo-600"
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/products"
            className={({ isActive }) =>
              isActive ? "text-indigo-600" : "hover:text-indigo-600"
            }
          >
            Shop
          </NavLink>
          {user?.role === "admin" && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                isActive ? "text-indigo-600" : "hover:text-indigo-600"
              }
            >
              Admin
            </NavLink>
          )}
          {user && (
            <NavLink
              to="/orders"
              className={({ isActive }) =>
                isActive ? "text-indigo-600" : "hover:text-indigo-600"
              }
            >
              Orders
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/cart"
            className="relative p-2 rounded-lg hover:bg-slate-100"
            aria-label="Cart"
          >
            <span className="text-xl">🛒</span>
            {count > 0 && (
              <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-sm text-slate-600">
                Hi, <b>{user.name.split(" ")[0]}</b>
              </span>
              <button
                onClick={logout}
                className="px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-300 hover:bg-slate-50"
              >
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-1.5 text-sm font-medium text-slate-700 hover:text-indigo-600"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-3 py-1.5 text-sm font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid md:grid-cols-4 gap-8 text-sm">
        <div>
          <div className="font-bold text-lg mb-2">🛍️ ShopSphere</div>
          <p className="text-slate-600">
            A modern e-commerce demo built with React, a mock REST API, and a
            SQL-style database.
          </p>
        </div>
        <div>
          <div className="font-semibold mb-2">Shop</div>
          <ul className="space-y-1 text-slate-600">
            <li><a href="/products?c=electronics" className="hover:text-indigo-600">Electronics</a></li>
            <li><a href="/products?c=fashion" className="hover:text-indigo-600">Fashion</a></li>
            <li><a href="/products?c=home" className="hover:text-indigo-600">Home & Kitchen</a></li>
            <li><a href="/products?c=books" className="hover:text-indigo-600">Books</a></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-2">Account</div>
          <ul className="space-y-1 text-slate-600">
            <li><a href="/login" className="hover:text-indigo-600">Login</a></li>
            <li><a href="/register" className="hover:text-indigo-600">Register</a></li>
            <li><a href="/orders" className="hover:text-indigo-600">Orders</a></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-2">Demo credentials</div>
          <ul className="space-y-1 text-slate-600 font-mono text-xs">
            <li>admin@shop.com / admin123</li>
            <li>demo@shop.com / demo123</li>
          </ul>
        </div>
      </div>
      <div className="text-center text-xs text-slate-500 py-4 border-t border-slate-200">
        © 2026 ShopSphere. Demo project — data stored locally in your browser.
      </div>
    </footer>
  );
}

export function ProductCard({
  product,
}: {
  product: {
    id: number;
    name: string;
    price: number;
    image: string;
    rating: number;
    reviews: number;
  };
}) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-lg transition flex flex-col"
    >
      <div className="aspect-square bg-slate-100 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          loading="lazy"
        />
      </div>
      <div className="p-4 flex flex-col gap-1 flex-1">
        <div className="text-xs text-slate-500">★ {product.rating.toFixed(1)} ({product.reviews})</div>
        <h3 className="font-medium text-slate-800 line-clamp-2">{product.name}</h3>
        <div className="mt-auto pt-2 flex items-center justify-between">
          <span className="font-bold text-indigo-600">${product.price.toFixed(2)}</span>
          <span className="text-xs text-slate-500 group-hover:text-indigo-600">View →</span>
        </div>
      </div>
    </Link>
  );
}

export function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );
}
