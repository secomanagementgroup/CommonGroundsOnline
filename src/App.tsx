import { useEffect, useState } from 'react';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { MenuSection } from '@/components/MenuSection';
import { Footer } from '@/components/Footer';
import { OurStory } from '@/components/OurStory';
import { EventInquirySection } from '@/components/EventInquirySection';
import { AdminInquiries } from '@/components/AdminInquiries';
import { AdminLogin } from '@/components/AdminLogin';
import { ProductModal } from '@/components/ProductModal';
import { CartDrawer } from '@/components/CartDrawer';
import { CheckoutModal } from '@/components/CheckoutModal';
import { Confirmation } from '@/components/Confirmation';
import { useCart } from '@/hooks/useCart';
import { useProducts } from '@/hooks/useProducts';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';
import type { Session } from '@supabase/supabase-js';

const ADMIN_EMAIL = 'commongrounds.cafeco@gmail.com';

function App() {
  const cart = useCart();
  const { products, status, refresh } = useProducts();
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [adminSession, setAdminSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const isAdminRoute = new URLSearchParams(window.location.search).get('admin') === '1';

  useEffect(() => {
    if (!isAdminRoute) return;
    void supabase.auth.getSession().then(({ data }) => {
      setAdminSession(data.session);
      setAuthLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setAdminSession(session));
    return () => data.subscription.unsubscribe();
  }, [isAdminRoute]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('order_id')) setShowConfirmation(true);
  }, []);

  const openCheckout = () => { setCartOpen(false); setCheckoutOpen(true); };
  const completeOrder = () => { cart.clear(); setCheckoutOpen(false); };
  const handleContinueShopping = () => { setShowConfirmation(false); window.history.replaceState({}, '', window.location.pathname); };

  if (isAdminRoute) {
    if (authLoading) return <div className="flex min-h-screen items-center justify-center bg-cream-100 text-espresso-700">Loading administrator access…</div>;
    if (adminSession?.user.email?.toLowerCase() === ADMIN_EMAIL) return <AdminInquiries />;
    return <AdminLogin />;
  }

  if (showConfirmation) return <Confirmation onContinue={handleContinueShopping} />;

  return (
    <div className="min-h-screen bg-cream-50">
      <Header cartCount={cart.count} cartTotal={cart.totalCents} onOpenCart={() => setCartOpen(true)} />
      <main>
        <Hero />
        <MenuSection products={products} onSelect={setActiveProduct} status={status} onRefresh={refresh} />
        <EventInquirySection />
        <OurStory />
      </main>
      <Footer />
      <ProductModal product={activeProduct} onClose={() => setActiveProduct(null)} onAddToCart={cart.addItem} />
      <CartDrawer open={cartOpen} items={cart.items} totalCents={cart.totalCents} onClose={() => setCartOpen(false)} onUpdateQuantity={cart.updateQuantity} onRemove={cart.removeItem} onCheckout={openCheckout} />
      <CheckoutModal open={checkoutOpen} items={cart.items} totalCents={cart.totalCents} onClose={() => setCheckoutOpen(false)} onComplete={completeOrder} />
    </div>
  );
}

export default App;
