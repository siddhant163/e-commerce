/**
 * REST API Service Layer
 * ----------------------
 * This module exposes the same shape as a real backend REST API would.
 * Each function simulates an HTTP call with a small delay. In production,
 * replace the bodies with fetch() calls to your Express/Django/Spring backend.
 *
 * Endpoints exposed (mirrored here):
 *   GET    /api/products
 *   GET    /api/products/:id
 *   GET    /api/categories
 *   POST   /api/auth/register
 *   POST   /api/auth/login
 *   GET    /api/cart
 *   POST   /api/cart
 *   PUT    /api/cart/:id
 *   DELETE /api/cart/:id
 *   POST   /api/orders
 *   GET    /api/orders
 *   GET    /api/admin/products
 *   POST   /api/admin/products
 *   PUT    /api/admin/products/:id
 *   DELETE /api/admin/products/:id
 */

import {
  loadDB,
  saveDB,
  type CartItem,
  type Order,
  type OrderItem,
  type Product,
  type User,
} from "../db/database";

const delay = (ms = 200) => new Promise((r) => setTimeout(r, ms));

export type ApiResponse<T> = { ok: boolean; data?: T; error?: string };

async function wrap<T>(fn: () => T): Promise<ApiResponse<T>> {
  await delay();
  try {
    return { ok: true, data: fn() };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

// ---------- Auth ----------
export const authApi = {
  async login(email: string, password: string) {
    return wrap(() => {
      const db = loadDB();
      const user = db.users.find(
        (u) => u.email === email && u.password === password,
      );
      if (!user) throw new Error("Invalid email or password");
      const { password: _pw, ...safe } = user;
      return safe as Omit<User, "password">;
    });
  },
  async register(name: string, email: string, password: string) {
    return wrap(() => {
      const db = loadDB();
      if (db.users.some((u) => u.email === email))
        throw new Error("Email already registered");
      db.counters.users += 1;
      const user: User = {
        id: db.counters.users,
        name,
        email,
        password,
        role: "customer",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.users.push(user);
      saveDB(db);
      const { password: _pw, ...safe } = user;
      return safe as Omit<User, "password">;
    });
  },
};

// ---------- Products / Categories ----------
export const productsApi = {
  async list(categorySlug?: string, query?: string) {
    return wrap(() => {
      const db = loadDB();
      let list = db.products.slice();
      if (categorySlug) {
        const cat = db.categories.find((c) => c.slug === categorySlug);
        if (cat) list = list.filter((p) => p.categoryId === cat.id);
      }
      if (query && query.trim()) {
        const q = query.toLowerCase();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q),
        );
      }
      return list;
    });
  },
  async get(id: number) {
    return wrap(() => {
      const db = loadDB();
      const p = db.products.find((x) => x.id === id);
      if (!p) throw new Error("Product not found");
      return p;
    });
  },
  async categories() {
    return wrap(() => loadDB().categories);
  },
};

// ---------- Cart ----------
export type CartView = (CartItem & { product: Product })[];

export const cartApi = {
  async list(userId: number) {
    return wrap<CartView>(() => {
      const db = loadDB();
      return db.cart
        .filter((c) => c.userId === userId)
        .map((c) => {
          const product = db.products.find((p) => p.id === c.productId)!;
          return { ...c, product };
        })
        .filter((c) => c.product);
    });
  },
  async add(userId: number, productId: number, quantity = 1) {
    return wrap(() => {
      const db = loadDB();
      const existing = db.cart.find(
        (c) => c.userId === userId && c.productId === productId,
      );
      if (existing) {
        existing.quantity += quantity;
      } else {
        db.counters.cart += 1;
        db.cart.push({
          id: db.counters.cart,
          userId,
          productId,
          quantity,
        });
      }
      saveDB(db);
      return true;
    });
  },
  async update(userId: number, cartId: number, quantity: number) {
    return wrap(() => {
      const db = loadDB();
      const item = db.cart.find((c) => c.id === cartId && c.userId === userId);
      if (!item) throw new Error("Cart item not found");
      item.quantity = Math.max(1, quantity);
      saveDB(db);
      return true;
    });
  },
  async remove(userId: number, cartId: number) {
    return wrap(() => {
      const db = loadDB();
      db.cart = db.cart.filter((c) => !(c.id === cartId && c.userId === userId));
      saveDB(db);
      return true;
    });
  },
  async clear(userId: number) {
    return wrap(() => {
      const db = loadDB();
      db.cart = db.cart.filter((c) => c.userId !== userId);
      saveDB(db);
      return true;
    });
  },
};

// ---------- Orders ----------
export type OrderWithItems = Order & { items: (OrderItem & { product: Product })[] };

export const ordersApi = {
  async place(
    userId: number,
    shippingAddress: string,
  ) {
    return wrap<OrderWithItems>(() => {
      const db = loadDB();
      const cart = db.cart.filter((c) => c.userId === userId);
      if (!cart.length) throw new Error("Cart is empty");

      db.counters.orders += 1;
      const orderId = db.counters.orders;
      let total = 0;
      const items: (OrderItem & { product: Product })[] = [];

      for (const c of cart) {
        const product = db.products.find((p) => p.id === c.productId);
        if (!product) continue;
        if (product.stock < c.quantity)
          throw new Error(`Not enough stock for ${product.name}`);
        db.counters.orderItems += 1;
        const orderItem: OrderItem = {
          id: db.counters.orderItems,
          orderId,
          productId: product.id,
          quantity: c.quantity,
          price: product.price,
        };
        db.orderItems.push(orderItem);
        total += product.price * c.quantity;
        product.stock -= c.quantity;
        items.push({ ...orderItem, product });
      }

      const order: Order = {
        id: orderId,
        userId,
        total: Math.round(total * 100) / 100,
        status: "pending",
        shippingAddress,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.orders.push(order);
      db.cart = db.cart.filter((c) => c.userId !== userId);
      saveDB(db);
      return { ...order, items };
    });
  },
  async list(userId: number) {
    return wrap<OrderWithItems[]>(() => {
      const db = loadDB();
      return db.orders
        .filter((o) => o.userId === userId)
        .map((o) => ({
          ...o,
          items: db.orderItems
            .filter((i) => i.orderId === o.id)
            .map((i) => ({
              ...i,
              product: db.products.find((p) => p.id === i.productId)!,
            })),
        }))
        .sort((a, b) => b.id - a.id);
    });
  },
  async listAll() {
    return wrap<OrderWithItems[]>(() => {
      const db = loadDB();
      return db.orders
        .map((o) => ({
          ...o,
          items: db.orderItems
            .filter((i) => i.orderId === o.id)
            .map((i) => ({
              ...i,
              product: db.products.find((p) => p.id === i.productId)!,
            })),
        }))
        .sort((a, b) => b.id - a.id);
    });
  },
};

// ---------- Admin ----------
export const adminApi = {
  async createProduct(data: Omit<Product, "id" | "createdAt" | "rating" | "reviews">) {
    return wrap(() => {
      const db = loadDB();
      db.counters.products += 1;
      const product: Product = {
        ...data,
        id: db.counters.products,
        rating: 4.5,
        reviews: 0,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.products.push(product);
      saveDB(db);
      return product;
    });
  },
  async updateProduct(id: number, data: Partial<Product>) {
    return wrap(() => {
      const db = loadDB();
      const idx = db.products.findIndex((p) => p.id === id);
      if (idx < 0) throw new Error("Product not found");
      db.products[idx] = { ...db.products[idx], ...data };
      saveDB(db);
      return db.products[idx];
    });
  },
  async deleteProduct(id: number) {
    return wrap(() => {
      const db = loadDB();
      db.products = db.products.filter((p) => p.id !== id);
      saveDB(db);
      return true;
    });
  },
};
