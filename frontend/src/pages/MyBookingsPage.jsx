import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Package, Clock, CheckCircle2, XCircle, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchMyBookings, resolveImageUrl } from '../utils/api';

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
    <div className="ds-container">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 700, marginBottom: 4 }}>
          حجوزاتي
        </h1>
        <p style={{ color: 'var(--ab-muted)', fontSize: 15 }}>
          تتبع حالة طلباتك ومواعيد مناسباتك القادمة
        </p>
      </div>

      {/* Filter Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 24,
          paddingBottom: 16,
          borderBottom: '1px solid var(--ab-hairline-soft)',
        }}
      >
        {FILTERS.map((f) => {
          const active = filter === f.key;
          const count = f.key === 'all' ? stats.total : stats[f.key] || 0;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className="ds-btn-outline-subtle tabular-nums"
              style={{
                borderRadius: 'var(--r-full)',
                borderColor: active ? 'var(--ab-ink)' : 'var(--ab-hairline)',
                background: active ? 'var(--ab-ink)' : 'var(--ab-canvas)',
                color: active ? '#fff' : 'var(--ab-ink)',
              }}
            >
              {f.label} ({count})
            </button>
          );
        })}
      </div>

      {error && <div className="ds-alert ds-alert-error">{error}</div>}

      {loading ? (
        <div className="ds-card" style={{ textAlign: 'center', padding: 48 }}>
          جاري تحميل الحجوزات...
        </div>
      ) : filtered.length === 0 ? (
        <div className="ds-card" style={{ textAlign: 'center', padding: '52px 24px' }}>
          <Store size={36} color="#6a6a6a" style={{ marginBottom: 12 }} />
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>لا توجد حجوزات بعد</h2>
          <p style={{ color: 'var(--ab-muted)', marginBottom: 22 }}>
            تصفح منتجاتنا واختر التجهيزات المناسبة لحفلك القادم
          </p>
          <Link to="/products" className="ds-btn-primary">
            استكشف المنتجات
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <AnimatePresence>
            {filtered.map((b) => (
              <motion.div
                key={b.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="ds-card"
                style={{
                  padding: 18,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 18,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 260 }}>
                  <img
                    src={resolveImageUrl(b.product_image)}
                    alt={b.product_name}
                    style={{
                      width: 82,
                      height: 82,
                      borderRadius: 12,
                      objectFit: 'cover',
                      background: 'var(--ab-surface-strong)',
                    }}
                    onError={(e) => {
                      e.currentTarget.src = './images/table.jfif';
                    }}
                  />
                  <div>
                    <div className="tabular-nums" style={{ fontSize: 12, color: 'var(--ab-muted)', marginBottom: 2 }}>
                      حجز #{String(b.id).padStart(6, '0')}
                    </div>
                    <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>
                      {b.product_name || '—'}
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 13, color: 'var(--ab-body)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Calendar size={14} color="#6a6a6a" /> {b.event_date}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Clock size={14} color="#6a6a6a" /> {b.start_date} ← {b.end_date}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Package size={14} color="#6a6a6a" /> الكمية: {b.quantity}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 12, color: 'var(--ab-muted)' }}>الإجمالي</div>
                    <strong className="tabular-nums" style={{ fontSize: 18 }}>
                      {Number(b.total_amount).toLocaleString()} DA
                    </strong>
                  </div>

                  {b.status === 'confirmed' && (
                    <span className="nt-pill nt-pill-confirmed">
                      <CheckCircle2 size={13} /> مؤكد
                    </span>
                  )}
                  {b.status === 'pending' && (
                    <span className="nt-pill nt-pill-pending">
                      <Clock size={13} /> قيد الانتظار
                    </span>
                  )}
                  {b.status === 'cancelled' && (
                    <span className="nt-pill nt-pill-cancelled">
                      <XCircle size={13} /> ملغى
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
