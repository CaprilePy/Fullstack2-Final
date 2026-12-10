// App: parte principal de la aplicación
import { useState, useCallback, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastStack } from './components/ToastStack';
import { Home } from './views/Home';
import { Checkout } from './views/Checkout';
import { PaymentStatus } from './views/PaymentStatus';
import { AdminDashboard } from './views/AdminDashboard';
import { Login } from './views/Login';
import { Register } from './views/Register';
import { AboutPage, BlogPage, BlogPostPage, ContactPage } from './views/EditorialViews';
import { CategoriesPage, CategoryPage, OffersPage, ProductDetailPage } from './views/StoreViews';
import { authService } from './services/authService';

// Al navegar a /#seccion hace scroll suave; en otras rutas vuelve arriba.
function ScrollManager() {
  const { pathname, hash } = useLocation();
  // Efecto: se ejecuta al montar o cuando cambian sus dependencias
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  return null;
}

function Layout({ cart, user, onLogout, onAddToCart, clearCart, setUser, toasts }) {
  const { pathname } = useLocation();
  const esInicio = pathname === '/';
  return (
    <>
      <Navbar cartCount={cart.reduce((acc, item) => acc + item.quantity, 0)} user={user} onLogout={onLogout} />
      <main className={esInicio ? '' : 'container page-shell'}>
        <Routes>
          <Route path="/" element={<Home onAddToCart={onAddToCart} />} />
          <Route path="/checkout" element={<Checkout cart={cart} clearCart={clearCart} />} />
          <Route path="/pago-exito" element={<PaymentStatus isSuccess={true} />} />
          <Route path="/pago-error" element={<PaymentStatus isSuccess={false} />} />
          <Route path="/login" element={<Login onLogin={setUser} />} />
          <Route path="/registro" element={<Register onLogin={setUser} />} />
          <Route path="/productos/:id" element={<ProductDetailPage onAddToCart={onAddToCart} />} />
          <Route path="/categorias" element={<CategoriesPage onAddToCart={onAddToCart} />} />
          <Route path="/categorias/:category" element={<CategoryPage onAddToCart={onAddToCart} />} />
          <Route path="/ofertas" element={<OffersPage onAddToCart={onAddToCart} />} />
          <Route path="/nosotros" element={<AboutPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/contacto" element={<ContactPage />} />
          <Route path="/admin" element={<AdminDashboard user={user} onLogout={onLogout} onUserUpdated={setUser} />} />
        </Routes>
      </main>
      <Footer />
      <ToastStack toasts={toasts} />
    </>
  );
}

export default function App() {
  // Estado: cart
  const [cart, setCart] = useState([]);
  // Estado: user
  const [user, setUser] = useState(() => authService.getUser());
  // Estado: toasts
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const avisar = useCallback((text) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  // Función handleAddToCart: responde a una acción del usuario
  const handleAddToCart = (product) => {
    const existing = cart.find((item) => item.id === product.id);
    // No se puede llevar más unidades que el stock disponible
    if (existing && existing.quantity >= product.stock) {
      avisar(`Ya tienes todo el stock de ${product.title}`);
      return;
    }
    setCart((prevCart) => {
      const found = prevCart.find((item) => item.id === product.id);
      if (found) {
        if (found.quantity >= product.stock) return prevCart;
        return prevCart.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    avisar(`${product.title} agregado al carrito`);
  };

  const clearCart = () => setCart([]);

  // Función handleLogout: responde a una acción del usuario
  const handleLogout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  return (
    <BrowserRouter>
      <ScrollManager />
      <Layout
        cart={cart}
        user={user}
        onLogout={handleLogout}
        onAddToCart={handleAddToCart}
        clearCart={clearCart}
        setUser={setUser}
        toasts={toasts}
      />
    </BrowserRouter>
  );
}
