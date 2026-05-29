import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Navbar, Footer } from "./components/Layout";
import { AuthProvider, CartProvider } from "./context/AppContext";
import { Home, Products, ProductDetail } from "./pages/Shop";
import { Cart, Checkout, Orders } from "./pages/CartCheckout";
import { Login, Register } from "./pages/Auth";
import { Admin } from "./pages/Admin";

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-white text-slate-900 flex flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/orders" element={<Orders />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/admin" element={<Admin />} />
                <Route
                  path="*"
                  element={
                    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
                      <h1 className="text-4xl font-bold">404</h1>
                      <p className="text-slate-600 mt-2">Page not found</p>
                    </div>
                  }
                />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
