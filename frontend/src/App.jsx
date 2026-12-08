import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import AmbientBackground from './components/AmbientBackground';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppFloat from './components/WhatsAppFloat';

import HomePage from './pages/HomePage';

const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const BookingPage = lazy(() => import('./pages/BookingPage'));
const MyBookingsPage = lazy(() => import('./pages/MyBookingsPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function PageWrapper({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function RouteFallback() {
  return (
    <div className="lw-container" style={{ textAlign: 'center', paddingTop: 140, minHeight: '60vh' }}>
      <p style={{ color: 'var(--gold-deep)', fontWeight: 700 }}>جاري التحميل...</p>
    </div>
  );
}

function AppLayout() {
  const location = useLocation();
  const { isAdmin, loading } = useAuth();
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (!loading && isAdmin && !isAdminRoute) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <>
      <AmbientBackground />
      <ScrollToTop />
      <Navbar />

      <Suspense fallback={<RouteFallback />}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageWrapper><HomePage /></PageWrapper>} />
            <Route path="/products" element={<PageWrapper><ProductsPage /></PageWrapper>} />
            <Route path="/product/:id" element={<PageWrapper><ProductDetailPage /></PageWrapper>} />
            <Route path="/booking/:id" element={<PageWrapper><BookingPage /></PageWrapper>} />
            <Route path="/my-bookings" element={<PageWrapper><MyBookingsPage /></PageWrapper>} />
            <Route path="/login" element={<PageWrapper><LoginPage /></PageWrapper>} />
            <Route path="/admin" element={<PageWrapper><AdminDashboardPage /></PageWrapper>} />
            <Route path="*" element={<PageWrapper><HomePage /></PageWrapper>} />
          </Routes>
        </AnimatePresence>
      </Suspense>

      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <WhatsAppFloat />}
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </MotionConfig>
  );
}
