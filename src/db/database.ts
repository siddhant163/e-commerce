/**
 * Mock SQL Database Layer
 * -----------------------
 * Simulates a relational SQL database (users, products, categories, orders,
 * order_items, cart) using localStorage. In a real deployment you would swap
 * this file for a Node.js/Express + MySQL/PostgreSQL backend, but the
 * REST API surface exposed in src/services/api.ts stays identical.
 */

export type User = {
  id: number;
  email: string;
  password: string; // plain text only because this is a mock; hash in production!
  name: string;
  role: "customer" | "admin";
  address?: string;
  createdAt: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
};

export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId: number;
  image: string;
  rating: number;
  reviews: number;
  createdAt: string;
};

export type CartItem = {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
};

export type Order = {
  id: number;
  userId: number;
  total: number;
  status: "pending" | "processing" | "shipped" | "delivered";
  shippingAddress: string;
  createdAt: string;
};

export type OrderItem = {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  price: number;
};

type DB = {
  users: User[];
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  orderItems: OrderItem[];
  counters: {
    users: number;
    products: number;
    cart: number;
    orders: number;
    orderItems: number;
  };
};

const DB_KEY = "shop_sql_db_v1";

const seedCategories: Category[] = [
  { id: 1, name: "Electronics", slug: "electronics" },
  { id: 2, name: "Fashion", slug: "fashion" },
  { id: 3, name: "Home & Kitchen", slug: "home" },
  { id: 4, name: "Books", slug: "books" },
  { id: 5, name: "Sports", slug: "sports" },
];

const seedProducts: Product[] = [
  {
    id: 1,
    name: "Wireless Noise-Cancelling Headphones",
    description:
      "Premium over-ear headphones with active noise cancellation, 40-hour battery life, and crystal-clear audio. Perfect for travel and focus.",
    price: 249.99,
    stock: 42,
    categoryId: 1,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
    rating: 4.7,
    reviews: 1284,
    createdAt: "2025-01-12",
  },
  {
    id: 2,
    name: "Smart Fitness Watch",
    description:
      "Track your health 24/7 with heart-rate monitoring, GPS, sleep tracking, and 7-day battery life. Water resistant to 50m.",
    price: 179.0,
    stock: 28,
    categoryId: 1,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
    rating: 4.5,
    reviews: 892,
    createdAt: "2025-02-03",
  },
  {
    id: 3,
    name: "Minimalist Leather Backpack",
    description:
      "Handcrafted full-grain leather backpack with padded laptop compartment. Ages beautifully over time.",
    price: 129.5,
    stock: 15,
    categoryId: 2,
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
    rating: 4.8,
    reviews: 412,
    createdAt: "2025-01-20",
  },
  {
    id: 4,
    name: "Classic Denim Jacket",
    description:
      "Timeless denim jacket in a medium wash. 100% cotton, relaxed fit, goes with everything.",
    price: 79.99,
    stock: 60,
    categoryId: 2,
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80",
    rating: 4.3,
    reviews: 256,
    createdAt: "2025-02-10",
  },
  {
    id: 5,
    name: "Espresso Machine Pro",
    description:
      "15-bar pressure, dual boiler, built-in grinder. Make café-quality espresso at home.",
    price: 599.0,
    stock: 8,
    categoryId: 3,
    image:
      "https://images.unsplash.com/photo-1585515320310-259814833e62?w=800&q=80",
    rating: 4.9,
    reviews: 734,
    createdAt: "2025-01-05",
  },
  {
    id: 6,
    name: "Ceramic Cookware Set (10pc)",
    description:
      "Non-toxic ceramic non-stick cookware set. Oven safe up to 450°F. Dishwasher friendly.",
    price: 219.99,
    stock: 22,
    categoryId: 3,
    image:
      "https://images.unsplash.com/photo-1584990347449-a8d9e5e1d12b?w=800&q=80",
    rating: 4.6,
    reviews: 508,
    createdAt: "2025-02-18",
  },
  {
    id: 7,
    name: "The Art of Clean Code",
    description:
      "Bestselling guide to writing maintainable, elegant software. Hardcover edition.",
    price: 29.99,
    stock: 120,
    categoryId: 4,
    image:
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80",
    rating: 4.8,
    reviews: 2103,
    createdAt: "2025-01-15",
  },
  {
    id: 8,
    name: "Sci-Fi Anthology Collection",
    description:
      "20 award-winning short stories from the greatest minds in science fiction.",
    price: 18.5,
    stock: 85,
    categoryId: 4,
    image:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80",
    rating: 4.4,
    reviews: 387,
    createdAt: "2025-02-01",
  },
  {
    id: 9,
    name: "Yoga Mat Premium",
    description:
      "Extra thick 6mm eco-friendly yoga mat with alignment lines. Non-slip surface.",
    price: 49.99,
    stock: 55,
    categoryId: 5,
    image:
      "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=800&q=80",
    rating: 4.6,
    reviews: 678,
    createdAt: "2025-01-28",
  },
  {
    id: 10,
    name: "Mountain Bike Helmet",
    description:
      "MIPS-equipped helmet with adjustable fit system. Lightweight and breathable.",
    price: 89.0,
    stock: 34,
    categoryId: 5,
    image:
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=80",
    rating: 4.5,
    reviews: 192,
    createdAt: "2025-02-14",
  },
  {
    id: 11,
    name: "4K Action Camera",
    description:
      "Waterproof 4K/60fps action camera with image stabilization. Includes 2 batteries.",
    price: 329.0,
    stock: 19,
    categoryId: 1,
    image:
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&q=80",
    rating: 4.4,
    reviews: 542,
    createdAt: "2025-01-30",
  },
  {
    id: 12,
    name: "Linen Bedding Set (Queen)",
    description:
      "Stonewashed European linen duvet cover and pillowcases. Gets softer every wash.",
    price: 189.0,
    stock: 12,
    categoryId: 3,
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80",
    rating: 4.7,
    reviews: 298,
    createdAt: "2025-02-08",
  },
];

const seedUsers: User[] = [
  {
    id: 1,
    email: "admin@shop.com",
    password: "admin123",
    name: "Admin",
    role: "admin",
    createdAt: "2025-01-01",
  },
  {
    id: 2,
    email: "demo@shop.com",
    password: "demo123",
    name: "Demo Customer",
    role: "customer",
    address: "123 Main St, Springfield",
    createdAt: "2025-01-10",
  },
];

function initDB(): DB {
  return {
    users: seedUsers,
    categories: seedCategories,
    products: seedProducts,
    cart: [],
    orders: [],
    orderItems: [],
    counters: {
      users: 2,
      products: 12,
      cart: 0,
      orders: 0,
      orderItems: 0,
    },
  };
}

export function loadDB(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const fresh = initDB();
      localStorage.setItem(DB_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw) as DB;
  } catch {
    const fresh = initDB();
    localStorage.setItem(DB_KEY, JSON.stringify(fresh));
    return fresh;
  }
}

export function saveDB(db: DB) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export function resetDB() {
  localStorage.removeItem(DB_KEY);
}
