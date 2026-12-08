import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Package, Clock, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchMyBookings, resolveImageUrl } from '../utils/api';
import { GoldMotionButton } from '../components/MotionPrimitives';

const FILTERS = [
  { key: 'all', label: 'الكل' },
  { key: 'confirmed', label: 'مؤكدة' },
  { key: 'pending', label: 'قيد الانتظار' },
  { key: 'cancelled', label: 'ملغاة' },
];

export default function MyBookingsPage() {
  const { isLoggedIn, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, confirmed: 0, pending: 0, cancelled: 0 });
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      navigate('/login?redirect=/my-bookings');
    }
  }, [authLoading, isLoggedIn, navigate]);

  useEffect(() => {
    if (!isLoggedIn) return;
    setLoading(true);
    fetchMyBookings()
      .then((data) => {
        setBookings(data.bookings || []);
        setStats(data.stats || { total: 0, confirmed: 0, pending: 0, cancelled: 0 });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [isLoggedIn]);

  const filtered = useMemo(() => {
    if (filter === 'all') return bookings;
    return bookings.filter((b) => b.status === filter);
  }, [bookings, filter]);

  return (
    <div className="lw-container">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ textAlign: 'center', marginBottom: 34 }}
      >
        <span className="lw-section-tag">حسابي</span>
        <h1 style={{ fontSize: 'clamp(28px, 4vw, 42px)', marginBottom: 8 }}>حجوزاتي</h1>
        <p style={{ color: 'var(--muted)' }}>تتبع جميع حجوزاتك ومواعيد مناسباتك بكل سهولة</p>
      </motion.div>

      <div className="lw-stats-grid" style={{ marginBottom: 34 }}>
        <div className="lw-stat-box">
          <div className="lw-stat-value">{stats.total}</div>
          <div className="lw-stat-label">إجمالي الحجوزات</div>
        </div>
        <div className="lw-stat-box">
          <div className="lw-stat-value" style={{ WebkitTextFillColor: '#15803d' }}>
            {stats.confirmed}
          </div>
          <div className="lw-stat-label">المؤكدة</div>
        </div>
        <div className="lw-stat-box">
          <div className="lw-stat-value" style={{ WebkitTextFillColor: '#b45309' }}>
            {stats.pending}
          </div>
          <div className="lw-stat-label">قيد الانتظار</div>
        </div>
        <div className="lw-stat-box">
          <div className="lw-stat-value" style={{ WebkitTextFillColor: '#b91c1c' }}>
            {stats.cancelled}
          </div>
          <div className="lw-stat-label">الملغاة</div>
        </div>
      </div>

      <div className="lw-filter-pills" style={{ justifyContent: 'center', marginBottom: 28 }}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          const count = f.key === 'all' ? stats.total : stats[f.key] || 0;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`lw-filter-pill ${active ? 'active' : ''}`}
            >
              {active && (
                <motion.span
                  layoutId="myBookingsFilter"
                  className="lw-filter-pill-bg"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                />
              )}
              {f.label} ({count})
            </button>
          );
        })}
      </div>

      {error && <div className="lw-alert lw-alert-error">{error}</div>}

      {loading ? (
        <div className="lw-card" style={{ textAlign: 'center', padding: 48 }}>
          جاري تحميل الحجوزات...
        </div>
      ) : filtered.length === 0 ? (
        <div className="lw-card" style={{ textAlign: 'center', padding: '56px 24px' }}>
          <Sparkles size={36} color="#C59B27" style={{ marginBottom: 14 }} />
          <h2 style={{ fontSize: 24, marginBottom: 8 }}>لا توجد حجوزات بعد</h2>
          <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
            تصفح منتجاتنا الفاخرة وابدأ بحجز معدات زفافك المثالي
          </p>
          <Link to="/products">
            <GoldMotionButton variant="gold">تصفح المنتجات</GoldMotionButton>
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <AnimatePresence>
            {filtered.map((b, i) => (
              <motion.div
                key={b.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ delay: i * 0.04 }}
                className="lw-card"
                style={{
                  padding: 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 20,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 260 }}>
                  <img
                    src={resolveImageUrl(b.product_image)}
                    alt={b.product_name}
                    style={{
                      width: 84,
                      height: 84,
                      borderRadius: 14,
                      objectFit: 'cover',
                      border: '1px solid var(--border-gold)',
                    }}
                    onError={(e) => {
                      e.currentTarget.src = './images/table.jfif';
                    }}
                  />
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>
                      رقم الحجز #{String(b.id).padStart(6, '0')}
                    </div>
                    <h3 style={{ fontSize: 19, marginBottom: 6 }}>{b.product_name || '—'}</h3>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 14,
                        fontSize: 13,
                        color: 'var(--ink-soft)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Calendar size={14} color="#C59B27" /> {b.event_date}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Clock size={14} color="#C59B27" /> {b.start_date} ← {b.end_date}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Package size={14} color="#C59B27" /> الكمية: {b.quantity}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>الإجمالي</div>
                    <strong style={{ fontSize: 20, color: 'var(--gold-deep)' }}>
                      {Number(b.total_amount).toLocaleString()} DA
                    </strong>
                  </div>

                  {b.status === 'confirmed' && (
                    <span className="lw-status-badge lw-status-confirmed">
                      <CheckCircle2 size={14} /> مؤكد
                    </span>
                  )}
                  {b.status === 'pending' && (
                    <span className="lw-status-badge lw-status-pending">
                      <Clock size={14} /> قيد الانتظار
                    </span>
                  )}
                  {b.status === 'cancelled' && (
                    <span className="lw-status-badge lw-status-cancelled">
                      <XCircle size={14} /> ملغى
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
