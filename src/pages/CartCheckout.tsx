import { Link, useNavigate } from "react-router-dom";
import { Spinner } from "../components/Layout";
import { useAuth, useCart } from "../context/AppContext";
import { useEffect, useState } from "react";
import { ordersApi, type OrderWithItems } from "../services/api";

// ---------- Cart ----------
export function Cart() {
  const { items, subtotal, updateQty, remove, count } = useCart();
  const { user } = useAuth();
  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 5.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Your cart is waiting</h1>
        <p className="text-slate-600 mt-2">Log in to view and manage your cart.</p>
        <Link
          to="/login"
          className="inline-block mt-4 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold"
        >
          Log in
        </Link>
      </div>
    );
  }

  if (count === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="text-slate-600 mt-2">Add some products to get started.</p>
        <Link
          to="/products"
          className="inline-block mt-4 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold mb-6">Shopping cart</h1>
      <div className="grid md:grid-cols-[1fr_350px] gap-8">
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex gap-4 p-4 bg-white rounded-2xl border border-slate-200"
            >
              <Link to={`/products/${item.product.id}`} className="w-24 h-24 flex-shrink-0">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-full h-full object-cover rounded-lg"
                />
              </Link>
              <div className="flex-1 min-w-0">
                <Link
                  to={`/products/${item.product.id}`}
                  className="font-semibold hover:text-indigo-600 line-clamp-1"
                >
                  {item.product.name}
                </Link>
                <div className="text-sm text-slate-500">
                  ${item.product.price.toFixed(2)} each
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex items-center border border-slate-300 rounded-lg">
                    <button
                      onClick={() => updateQty(item.id, item.quantity - 1)}
                      className="px-2 py-1 hover:bg-slate-100"
                    >
                      −
                    </button>
                    <span className="px-3 text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.id, item.quantity + 1)}
                      className="px-2 py-1 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => remove(item.id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="font-bold text-right">
                ${(item.product.price * item.quantity).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        <aside className="bg-slate-50 rounded-2xl p-6 h-fit sticky top-20">
          <h2 className="font-bold text-lg mb-4">Order summary</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd>${subtotal.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Shipping</dt>
              <dd>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Tax (8%)</dt>
              <dd>${tax.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t">
              <dt>Total</dt>
              <dd>${total.toFixed(2)}</dd>
            </div>
          </dl>
          <Link
            to="/checkout"
            className="mt-4 block text-center px-4 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700"
          >
            Checkout →
          </Link>
        </aside>
      </div>
    </div>
  );
}

// ---------- Checkout ----------
export function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState(user?.address || "");
  const [card, setCard] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shipping = subtotal > 50 ? 0 : 5.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  if (!user || items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <Link to="/products" className="text-indigo-600 hover:underline mt-2 inline-block">
          Continue shopping →
        </Link>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (address.trim().length < 5) {
      setError("Please enter a valid shipping address");
      return;
    }
    if (card.replace(/\s/g, "").length < 12) {
      setError("Please enter a valid card number");
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await ordersApi.place(user.id, address);
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.error || "Failed to place order");
      return;
    }
    await clear();
    navigate("/orders");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>
      <form onSubmit={submit} className="grid md:grid-cols-[1fr_350px] gap-8">
        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-bold text-lg mb-4">Shipping address</h2>
            <label className="block text-sm">
              <span className="text-slate-600">Street address</span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg"
                placeholder="123 Main St, Springfield"
                required
              />
            </label>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-bold text-lg mb-4">Payment details</h2>
            <p className="text-xs text-slate-500 mb-3">
              🧪 Demo only — no real payment is processed.
            </p>
            <label className="block text-sm">
              <span className="text-slate-600">Card number</span>
              <input
                type="text"
                value={card}
                onChange={(e) =>
                  setCard(
                    e.target.value
                      .replace(/\D/g, "")
                      .replace(/(.{4})/g, "$1 ")
                      .trim()
                      .slice(0, 19),
                  )
                }
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                placeholder="4242 4242 4242 4242"
                required
              />
            </label>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <input
                type="text"
                placeholder="MM/YY"
                className="px-3 py-2 border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                placeholder="CVC"
                className="px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </section>

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
              {error}
            </div>
          )}
        </div>

        <aside className="bg-slate-50 rounded-2xl p-6 h-fit sticky top-20">
          <h2 className="font-bold text-lg mb-4">Your order</h2>
          <ul className="space-y-2 text-sm border-b pb-4 mb-4">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between">
                <span className="truncate pr-2">
                  {i.product.name} × {i.quantity}
                </span>
                <span>${(i.product.price * i.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd>${subtotal.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Shipping</dt>
              <dd>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Tax</dt>
              <dd>${tax.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t mt-2">
              <dt>Total</dt>
              <dd>${total.toFixed(2)}</dd>
            </div>
          </dl>
          <button
            type="submit"
            disabled={submitting}
            className="mt-4 w-full px-4 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? "Placing order..." : `Pay $${total.toFixed(2)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}

// ---------- Orders ----------
export function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    ordersApi.list(user.id).then((res) => {
      if (res.data) setOrders(res.data);
      setLoading(false);
    });
  }, [user, navigate]);

  if (loading) return <Spinner />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold mb-6">Your orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📦</div>
          <p className="text-slate-600">No orders yet.</p>
          <Link to="/products" className="text-indigo-600 hover:underline">
            Start shopping →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-50 border-b">
                <div className="text-sm">
                  <div className="font-semibold">Order #{o.id}</div>
                  <div className="text-slate-600">Placed on {o.createdAt}</div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold uppercase">
                    {o.status}
                  </span>
                  <div className="font-bold">${o.total.toFixed(2)}</div>
                </div>
              </div>
              <div className="p-4 space-y-3">
                {o.items.map((i) => (
                  <div key={i.id} className="flex gap-3 items-center">
                    <img
                      src={i.product.image}
                      alt={i.product.name}
                      className="w-14 h-14 object-cover rounded-lg"
                    />
                    <div className="flex-1 text-sm">
                      <div className="font-medium">{i.product.name}</div>
                      <div className="text-slate-500">Qty {i.quantity} · ${i.price.toFixed(2)}</div>
                    </div>
                    <div className="font-semibold">
                      ${(i.price * i.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
                <div className="text-xs text-slate-500 pt-2 border-t">
                  Ship to: {o.shippingAddress}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
