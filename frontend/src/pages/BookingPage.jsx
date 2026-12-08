import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Calendar,
  MapPin,
  Phone,
  User,
  Package,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchProductById,
  checkAvailability,
  submitBooking,
  resolveImageUrl,
} from '../utils/api';
import { GoldMotionButton } from '../components/MotionPrimitives';

export default function BookingPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isLoggedIn, loading: authLoading } = useAuth();

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [eventDate, setEventDate] = useState(searchParams.get('start') || '');
  const [startDate, setStartDate] = useState(searchParams.get('start') || '');
  const [endDate, setEndDate] = useState(searchParams.get('end') || '');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const [availInfo, setAvailInfo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookingSuccessId, setBookingSuccessId] = useState(null);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      navigate(`/login?redirect=${encodeURIComponent(`/booking/${id}`)}`);
    }
  }, [authLoading, isLoggedIn, id, navigate]);

  useEffect(() => {
    if (user?.name && !fullName) {
      setFullName(user.name);
    }
  }, [user, fullName]);

  useEffect(() => {
    let active = true;
    fetchProductById(id)
      .then(({ product: p }) => {
        if (active) setProduct(p || null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!startDate || !endDate || endDate < startDate) {
      setAvailInfo(null);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await checkAvailability(id, startDate, endDate);
        if (!res.error) {
          setAvailInfo(res);
          if (res.available > 0 && quantity > res.available) {
            setQuantity(res.available);
          }
        }
      } catch {
        setAvailInfo(null);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [id, startDate, endDate, quantity]);

  const daysCount = useMemo(() => {
    if (!startDate || !endDate || endDate < startDate) return 0;
    const ms = new Date(endDate) - new Date(startDate);
    return Math.max(1, Math.floor(ms / 86400000));
  }, [startDate, endDate]);

  const totalAmount = useMemo(() => {
    if (!product || daysCount <= 0) return 0;
    return Number(product.price) * quantity * daysCount;
  }, [product, quantity, daysCount]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await submitBooking({
        product_id: Number(id),
        full_name: fullName,
        phone,
        address,
        event_date: eventDate,
        start_date: startDate,
        end_date: endDate,
        quantity,
        notes,
      });
      setBookingSuccessId(res.booking_id);
    } catch (err) {
      setError(err.message || 'تعذر إرسال الحجز');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="lw-container" style={{ textAlign: 'center', paddingTop: 150 }}>
        <p style={{ color: 'var(--gold-deep)', fontWeight: 700 }}>جاري التحضير...</p>
      </div>
    );
  }

  if (bookingSuccessId) {
    return (
      <div className="lw-container" style={{ maxWidth: 680 }}>
        <motion.div
          className="lw-card"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ textAlign: 'center', padding: '52px 32px' }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            style={{
              width: 78,
              height: 78,
              borderRadius: '50%',
              background: 'var(--bg-champagne)',
              border: '2px solid var(--gold)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: 'var(--gold-deep)',
            }}
          >
            <CheckCircle2 size={38} />
          </motion.div>
          <h2 style={{ fontSize: 30, marginBottom: 10 }}>تم تقديم حجزك بنجاح!</h2>
          <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
            سيتواصل معك فريقنا قريباً لتأكيد الحجز والتفاصيل.
          </p>
          <div
            style={{
              display: 'inline-block',
              padding: '10px 26px',
              borderRadius: 999,
              background: 'var(--gold-gradient)',
              color: '#fff',
              fontWeight: 800,
              fontSize: 20,
              marginBottom: 28,
            }}
          >
            #{String(bookingSuccessId).padStart(6, '0')}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            <Link to="/my-bookings">
              <GoldMotionButton variant="gold">عرض حجوزاتي</GoldMotionButton>
            </Link>
            <Link to="/products">
              <GoldMotionButton variant="outline">تصفح المنتجات</GoldMotionButton>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const maxQty = availInfo ? Math.max(1, availInfo.available) : product?.quantity || 100;
  const availPct =
    availInfo && availInfo.total > 0
      ? Math.round((availInfo.available / availInfo.total) * 100)
      : 0;
  const barColor =
    availPct <= 0 ? '#dc2626' : availPct <= 30 ? '#d97706' : '#16a34a';

  return (
    <div className="lw-container" style={{ maxWidth: 920 }}>
      <div style={{ marginBottom: 20 }}>
        <Link
          to={`/product/${id}`}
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
          <span>العودة إلى المنتج</span>
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ textAlign: 'center', marginBottom: 28 }}
      >
        <span className="lw-section-tag">تأكيد الحجز</span>
        <h1 style={{ fontSize: 'clamp(28px, 4vw, 40px)', marginBottom: 6 }}>أكمل حجزك الفاخر</h1>
        <p style={{ color: 'var(--muted)' }}>خطوات بسيطة لتأمين معدات حفلك الاستثنائي</p>
      </motion.div>

      {/* Progress Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          marginBottom: 32,
          flexWrap: 'wrap',
        }}
      >
        <span className="lw-status-badge lw-status-confirmed">1. اختيار المنتج ✓</span>
        <span style={{ width: 32, height: 1, background: 'var(--gold)' }} />
        <span
          className="lw-status-badge"
          style={{ background: 'var(--gold-gradient)', color: '#fff' }}
        >
          2. بيانات الحجز
        </span>
        <span style={{ width: 32, height: 1, background: 'var(--border-gold)' }} />
        <span className="lw-status-badge" style={{ background: 'var(--bg-champagne)', color: 'var(--muted)' }}>
          3. التأكيد
        </span>
      </div>

      {error && (
        <div className="lw-alert lw-alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {product && (
        <div className="lw-card" style={{ marginBottom: 24, padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            <img
              src={resolveImageUrl(product.image)}
              alt={product.name}
              style={{
                width: 96,
                height: 84,
                borderRadius: 14,
                objectFit: 'cover',
                border: '1px solid var(--border-gold)',
              }}
              onError={(e) => {
                e.currentTarget.src = './images/table.jfif';
              }}
            />
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 12, color: 'var(--gold-deep)', fontWeight: 700 }}>
                {product.category}
              </span>
              <h3 style={{ fontSize: 20, marginBottom: 4 }}>{product.name}</h3>
              <div style={{ fontSize: 14, color: 'var(--muted)' }}>
                المخزون الإجمالي: {product.quantity} •{' '}
                <strong style={{ color: 'var(--gold-deep)' }}>
                  {Number(product.price).toLocaleString()} DA / اليوم
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      <form className="lw-card" onSubmit={handleSubmit}>
        <h3 style={{ fontSize: 20, marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
          <User size={18} color="#C59B27" />
          <span>معلومات الاتصال والموقع</span>
        </h3>

        <div className="lw-form-grid">
          <div className="lw-field">
            <label>
              <User size={14} color="#C59B27" /> الاسم الكامل *
            </label>
            <input
              type="text"
              className="lw-input"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="أدخل اسمك الكامل"
            />
          </div>
          <div className="lw-field">
            <label>
              <Phone size={14} color="#C59B27" /> رقم الهاتف *
            </label>
            <input
              type="tel"
              className="lw-input"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+213 5XX XXX XXX"
            />
          </div>
        </div>

        <div className="lw-field">
          <label>
            <MapPin size={14} color="#C59B27" /> موقع الحفل / العنوان *
          </label>
          <input
            type="text"
            className="lw-input"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="أدخل عنوان مكان الحفل"
          />
        </div>

        <div style={{ height: 1, background: 'var(--border-gold)', margin: '24px 0' }} />

        <h3 style={{ fontSize: 20, marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calendar size={18} color="#C59B27" />
          <span>تواريخ الحفل والكمية</span>
        </h3>

        <div className="lw-field">
          <label>تاريخ المناسبة *</label>
          <input
            type="date"
            className="lw-input"
            required
            min={today}
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
          />
        </div>

        <div className="lw-form-grid">
          <div className="lw-field">
            <label>تاريخ البداية (التوصيل) *</label>
            <input
              type="date"
              className="lw-input"
              required
              min={today}
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (endDate && endDate < e.target.value) setEndDate(e.target.value);
              }}
            />
          </div>
          <div className="lw-field">
            <label>تاريخ النهاية (الاسترداد) *</label>
            <input
              type="date"
              className="lw-input"
              required
              min={startDate || today}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <div className="lw-field">
          <label>
            <Package size={14} color="#C59B27" /> الكمية المطلوبة
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="lw-btn-outline"
              style={{ padding: '8px 16px', borderRadius: 10 }}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            >
              −
            </button>
            <input
              type="number"
              className="lw-input"
              style={{ width: 90, textAlign: 'center', fontWeight: 700 }}
              min={1}
              max={maxQty}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
            />
            <button
              type="button"
              className="lw-btn-outline"
              style={{ padding: '8px 16px', borderRadius: 10 }}
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
            >
              +
            </button>
          </div>

          {availInfo && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                marginTop: 12,
                padding: '12px 16px',
                borderRadius: 12,
                background: 'var(--bg-champagne)',
                border: '1px solid var(--border-gold)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span>الكمية المتاحة في هذه الفترة</span>
                <strong style={{ color: barColor }}>
                  {availInfo.available > 0 ? `${availInfo.available} متاح` : 'غير متاح'}
                </strong>
              </div>
              <div style={{ height: 8, borderRadius: 4, background: 'rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${availPct}%` }}
                  transition={{ duration: 0.45 }}
                  style={{ height: '100%', background: barColor, borderRadius: 4 }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: 'var(--muted)' }}>
                <span>محجوز: {availInfo.booked}</span>
                <span>الإجمالي: {availInfo.total}</span>
              </div>
            </motion.div>
          )}
        </div>

        <div className="lw-field">
          <label>ملاحظات إضافية</label>
          <textarea
            className="lw-textarea"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="أي تفاصيل إضافية تريد إضافتها..."
          />
        </div>

        {product && (
          <div
            style={{
              background: 'var(--bg-champagne)',
              border: '1px solid var(--border-gold)',
              borderRadius: 16,
              padding: 20,
              marginBottom: 20,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
              <span style={{ color: 'var(--muted)' }}>سعر الوحدة</span>
              <strong>{Number(product.price).toLocaleString()} DA / يوم</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
              <span style={{ color: 'var(--muted)' }}>عدد الأيام</span>
              <strong>{daysCount > 0 ? `${daysCount} يوم` : '—'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 14 }}>
              <span style={{ color: 'var(--muted)' }}>الكمية</span>
              <strong>{quantity}</strong>
            </div>
            <div style={{ height: 1, background: 'var(--border-gold)', marginBottom: 12 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: 16 }}>الإجمالي التقديري</span>
              <strong style={{ fontSize: 22, color: 'var(--gold-deep)' }}>
                {daysCount > 0 ? `${totalAmount.toLocaleString()} DA` : '—'}
              </strong>
            </div>
          </div>
        )}

        <div className="lw-alert" style={{ background: 'var(--bg-ivory)', border: '1px solid var(--border-gold)', color: 'var(--ink-soft)' }}>
          <Sparkles size={16} color="#C59B27" />
          <span>سيتم التواصل معك لتأكيد الحجز والدفع — لا يُطلب منك الدفع الإلكتروني الآن.</span>
        </div>

        <GoldMotionButton
          type="submit"
          variant="gold"
          disabled={submitting}
          style={{ width: '100%', padding: '15px', fontSize: 16 }}
        >
          {submitting ? 'جاري إرسال الحجز...' : '✦ تأكيد الحجز الآن'}
        </GoldMotionButton>
      </form>
    </div>
  );
}
