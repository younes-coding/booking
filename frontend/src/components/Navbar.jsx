import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, LogOut, LayoutDashboard, CalendarCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isLoggedIn, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = isAdmin
    ? [{ to: '/admin', label: 'لوحة التحكم', icon: LayoutDashboard }]
    : [
        { to: '/', label: 'الصفحة الرئيسية' },
        { to: '/products', label: 'المنتجات' },
        ...(isLoggedIn ? [{ to: '/my-bookings', label: 'حجوزاتي', icon: CalendarCheck }] : []),
      ];

  const firstName = (user?.name || '').split(' ')[0];

  return (
    <>
      <nav className={`lw-navbar ${scrolled ? 'scrolled' : ''}`}>
        <Link to={isAdmin ? '/admin' : '/'} className="lw-brand">
          <div className="lw-logo-box">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
            </svg>
          </div>
          <div className="lw-brand-text">
            <h2>Luxury Wedding</h2>
            <p>{isAdmin ? 'لوحة إدارة النظام' : 'نجعل الأحلام حقيقة'}</p>
          </div>
        </Link>

        <ul className="lw-nav-links">
          {navItems.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <li key={item.to}>
                <Link to={item.to} className={`lw-nav-link ${active ? 'active' : ''}`}>
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="navActiveLine"
                      className="lw-nav-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="lw-nav-actions">
          {isLoggedIn ? (
            <motion.button
              type="button"
              onClick={handleLogout}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="lw-btn-gold"
            >
              <LogOut size={15} />
              <span>خروج ({firstName})</span>
            </motion.button>
          ) : (
            <Link to="/login" className="lw-btn-gold">
              دخول / تسجيل
            </Link>
          )}
        </div>

        <button
          type="button"
          className="lw-menu-toggle"
          aria-label="القائمة"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="lw-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              className="lw-mobile-drawer"
              initial={{ opacity: 0, y: -14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.22 }}
            >
              {navItems.map((item) => {
                const active =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`lw-mobile-link ${active ? 'active' : ''}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div style={{ height: 1, background: 'var(--border-gold)', margin: '4px 0' }} />
              {isLoggedIn ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="lw-btn-gold"
                  style={{ width: '100%' }}
                >
                  <LogOut size={15} />
                  <span>تسجيل الخروج ({firstName})</span>
                </button>
              ) : (
                <Link to="/login" className="lw-btn-gold" style={{ width: '100%' }}>
                  دخول / تسجيل
                </Link>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
