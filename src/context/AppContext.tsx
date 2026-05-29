import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { authApi, cartApi, type CartView } from "../services/api";

type SafeUser = {
  id: number;
  email: string;
  name: string;
  role: "customer" | "admin";
  address?: string;
};

type AuthContextType = {
  user: SafeUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  register: (name: string, email: string, password: string) => Promise<string | null>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);
const USER_KEY = "shop_current_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem(USER_KEY);
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch {
        /* ignore */
      }
    }
    setLoading(false);
  }, []);

  const login: AuthContextType["login"] = async (email, password) => {
    const res = await authApi.login(email, password);
    if (!res.ok || !res.data) return res.error || "Login failed";
    setUser(res.data);
    localStorage.setItem(USER_KEY, JSON.stringify(res.data));
    return null;
  };

  const register: AuthContextType["register"] = async (name, email, password) => {
    const res = await authApi.register(name, email, password);
    if (!res.ok || !res.data) return res.error || "Registration failed";
    setUser(res.data);
    localStorage.setItem(USER_KEY, JSON.stringify(res.data));
    return null;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(USER_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

// ---------- Cart Context ----------
type CartContextType = {
  items: CartView;
  count: number;
  subtotal: number;
  refresh: () => Promise<void>;
  add: (productId: number, quantity?: number) => Promise<void>;
  updateQty: (cartId: number, quantity: number) => Promise<void>;
  remove: (cartId: number) => Promise<void>;
  clear: () => Promise<void>;
};

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartView>([]);

  const refresh = async () => {
    if (!user) {
      setItems([]);
      return;
    }
    const res = await cartApi.list(user.id);
    if (res.ok && res.data) setItems(res.data);
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const add: CartContextType["add"] = async (productId, quantity = 1) => {
    if (!user) return;
    await cartApi.add(user.id, productId, quantity);
    await refresh();
  };

  const updateQty: CartContextType["updateQty"] = async (cartId, quantity) => {
    if (!user) return;
    await cartApi.update(user.id, cartId, quantity);
    await refresh();
  };

  const remove: CartContextType["remove"] = async (cartId) => {
    if (!user) return;
    await cartApi.remove(user.id, cartId);
    await refresh();
  };

  const clear: CartContextType["clear"] = async () => {
    if (!user) return;
    await cartApi.clear(user.id);
    await refresh();
  };

  const count = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, count, subtotal, refresh, add, updateQty, remove, clear }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
