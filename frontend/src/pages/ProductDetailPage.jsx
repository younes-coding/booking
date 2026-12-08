import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarDays, Check, Lock, ShoppingBag, AlertCircle } from 'lucide-react';
import {
  fetchProductById,
  fetchBookedDates,
  checkDateRange,
  resolveImageUrl,
} from '../utils/api';
import BookingCalendar from '../components/BookingCalendar';
import { GoldMotionButton, LuxuryReveal } from '../components/MotionPrimitives';
import { useAuth } from '../context/AuthContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [product, setProduct] = useState(null);
  const [bookedDates, setBookedDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [dateStatus, setDateStatus] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([fetchProductById(id), fetchBookedDates(id)])
      .then(([prodRes, datesRes]) => {
        if (!active) return;
        setProduct(prodRes.product || null);
        setBookedDates(datesRes.bookedDates || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleSelectRange = async (s, e) => {
    setStartDate(s);
    setEndDate(e);
    setDateStatus({ type: 'checking', message: 'جاري التحقق من التوفر...' });
    try {
      const res = await checkDateRange(id, s, e);
      if (res.status === 'taken') {
        setDateStatus({ type: 'taken', message: res.message || 'هذه الفترة محجوزة بالكامل' });
      } else {
        setDateStatus({
          type: 'available',
          message: `الفترة متاحة (${s}${e !== s ? ` ← ${e}` : ''})`,
        });
      }
    } catch {
      setDateStatus({
        type: 'available',
        message: `الفترة المختارة: ${s}${e !== s ? ` ← ${e}` : ''}`,
      });
    }
  };

  const handleBookClick = () => {
    const query =
      startDate && endDate ? `?start=${encodeURIComponent(startDate)}&end=${encodeURIComponent(endDate)}` : '';
    if (isLoggedIn) {
      navigate(`/booking/${id}${query}`);
    } else {
      navigate(`/login?redirect=${encodeURIComponent(`/booking/${id}${query}`)}`);
    }
  };

  if (loading) {
    return (
      <div className="lw-container" style={{ textAlign: 'center', paddingTop: 150 }}>
        <p style={{ color: 'var(--gold-deep)', fontWeight: 700 }}>جاري تحميل تفاصيل المنتج...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="lw-container" style={{ textAlign: 'center', paddingTop: 150 }}>
        <h2 style={{ marginBottom: 16 }}>المنتج غير موجود</h2>
        <Link to="/products">
          <GoldMotionButton variant="gold">العودة للمنتجات</GoldMotionButton>
        </Link>
      </div>
    );
  }

  return (
    <div className="lw-container">
      <div style={{ marginBottom: 22 }}>
        <Link
          to="/products"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            color: 'var(--gold-deep)',
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          <ArrowRight size={16} />
          <span>العودة إلى المنتجات</span>
        </Link>
      </div>

      <motion.div
        className="lw-detail-grid"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
      >
        <div className="lw-detail-image-box">
          <motion.img
            src={resolveImageUrl(product.image)}
            alt={product.name}
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8 }}
            onError={(e) => {
              e.currentTarget.src = './images/table.jfif';
            }}
          />
        </div>

        <div>
          <span className="lw-section-tag">{product.category}</span>
          <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', color: 'var(--ink)', marginBottom: 8 }}>
            {product.name}
          </h1>

          <div className="lw-detail-price">
            <strong>{Number(product.price).toLocaleString()}</strong>
            <span style={{ color: 'var(--gold-deep)', fontWeight: 700 }}>DA</span>
            <span style={{ color: 'var(--muted)', fontSize: 13 }}>/ الحفل</span>
          </div>

          <p style={{ color: 'var(--ink-soft)', fontSize: 15.5, lineHeight: 1.85, marginBottom: 24 }}>
            {product.description}
          </p>

          <div>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--ink)' }}>المميزات</h3>
            {product.features && product.features.length > 0 ? (
              <ul className="lw-features-list">
                {product.features.map((feat, i) => (
                  <li key={i} className="lw-feature-item">
                    <Check size={16} color="#C59B27" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 8 }}>
                جودة عالية وتجهيز متكامل ليوم الزفاف.
              </p>
            )}
          </div>
        </div>
      </motion.div>

      <LuxuryReveal className="lw-calendar-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 22,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CalendarDays size={22} color="#C59B27" />
            <h2 style={{ fontSize: 24, color: 'var(--ink)' }}>التواريخ المتاحة والمحجوزة</h2>
          </div>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>
            انقر على تاريخ البداية ثم تاريخ النهاية للتحقق
          </span>
        </div>

        <BookingCalendar
          bookedDates={bookedDates}
          startDate={startDate}
          endDate={endDate}
          onSelectRange={handleSelectRange}
        />

        {dateStatus && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`lw-alert ${
              dateStatus.type === 'taken' ? 'lw-alert-error' : 'lw-alert-success'
            }`}
            style={{ marginTop: 20, marginBottom: 0 }}
          >
            {dateStatus.type === 'taken' ? <AlertCircle size={18} /> : <Check size={18} />}
            <span>{dateStatus.message}</span>
          </motion.div>
        )}

        <div style={{ marginTop: 26, display: 'flex', justifyContent: 'center' }}>
          <GoldMotionButton
            variant="gold"
            disabled={dateStatus?.type === 'taken'}
            onClick={handleBookClick}
            style={{ padding: '14px 44px', fontSize: 16 }}
          >
            {isLoggedIn ? (
              <>
                <ShoppingBag size={18} />
                <span>احجز الآن</span>
              </>
            ) : (
              <>
                <Lock size={18} />
                <span>سجّل دخولك للحجز</span>
              </>
            )}
          </GoldMotionButton>
        </div>
      </LuxuryReveal>
    </div>
  );
}
