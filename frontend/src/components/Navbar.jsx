import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  CalendarCheck,
  Store,
  Home,
  Heart,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isLoggedIn, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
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
        { to: '/', label: 'الرئيسية', icon: Home },
        { to: '/products', label: 'المنتجات', icon: Store },
        ...(isLoggedIn ? [{ to: '/my-bookings', label: 'حجوزاتي', icon: CalendarCheck }] : []),
      ];

  const firstName = (user?.name || '').split(' ')[0];
  const initial = firstName ? firstName.charAt(0).toUpperCase() : 'U';

  return (
    <>
      <nav className={`ds-navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="ds-navbar-inner">
          <Link to={isAdmin ? '/admin' : '/'} className="ds-brand">
            <div className={`ds-brand-mark ${isAdmin ? 'admin' : ''}`}>
              <Heart size={18} fill="currentColor" />
            </div>
            <div>
              <div className={`ds-brand-name ${isAdmin ? 'admin' : ''}`}>Luxury Wedding</div>
              <div className="ds-brand-sub">
                {isAdmin ? 'Console · إدارة النظام' : 'تجهيزات أعراس فاخرة'}
              </div>
            </div>
          </Link>

          <ul className="ds-nav-tabs">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);
              return (
                <li key={item.to}>
                  <Link to={item.to} className={`ds-nav-tab ${active ? 'active' : ''}`}>
                    <Icon size={17} />
                    <span>{item.label}</span>
                    {active && (
                      <motion.span
                        layoutId="dsNavLine"
                        className="ds-nav-tab-line"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="ds-nav-actions">
            {isLoggedIn ? (
              <button
                type="button"
                onClick={handleLogout}
                className="ds-account-pill"
                title="تسجيل الخروج"
              >
                <span className="ds-avatar-circle">{initial}</span>
                <span>{firstName}</span>
                <LogOut size={15} color="#6a6a6a" />
              </button>
            ) : (
              <Link to="/login" className="ds-btn-primary ds-btn-pill">
                دخول / تسجيل
              </Link>
            )}
          </div>

          <button
            type="button"
            className="ds-menu-toggle"
            aria-label="القائمة"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="ds-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              className="ds-mobile-drawer"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`ds-mobile-link ${active ? 'active' : ''}`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div style={{ height: 1, background: 'var(--ab-hairline-soft)', margin: '6px 0' }} />

              {isLoggedIn ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="ds-btn-primary"
                  style={{ width: '100%' }}
                >
                  <LogOut size={16} />
                  <span>تسجيل الخروج ({firstName})</span>
                </button>
              ) : (
                <Link to="/login" className="ds-btn-primary" style={{ width: '100%' }}>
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
