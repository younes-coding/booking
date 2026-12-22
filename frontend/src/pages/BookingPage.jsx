import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Calendar,
  MapPin,
  Phone,
  User,
  Package,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchProductById,
  checkAvailability,
  submitBooking,
  resolveImageUrl,
} from '../utils/api';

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
      <div className="ds-container" style={{ textAlign: 'center', paddingTop: 96 }}>
        <p style={{ color: 'var(--ab-muted)', fontWeight: 600 }}>جاري التحضير...</p>
      </div>
    );
  }

  if (bookingSuccessId) {
    return (
      <div className="ds-container" style={{ maxWidth: 620 }}>
        <div className="ds-card" style={{ textAlign: 'center', padding: '48px 28px' }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: '50%',
              background: 'var(--ab-success-bg)',
              color: 'var(--ab-success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px',
            }}
          >
            <CheckCircle2 size={34} />
          </div>
          <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 8 }}>تم تقديم حجزك بنجاح!</h2>
          <p style={{ color: 'var(--ab-muted)', marginBottom: 18 }}>
            سيتواصل معك فريقنا قريباً لتأكيد الحجز والتنسيق.
          </p>
          <div
            className="tabular-nums"
            style={{
              display: 'inline-block',
              padding: '8px 22px',
              borderRadius: 'var(--r-full)',
              background: 'var(--ab-surface-soft)',
              border: '1px solid var(--ab-hairline)',
              fontWeight: 800,
              fontSize: 18,
              marginBottom: 26,
            }}
          >
            #{String(bookingSuccessId).padStart(6, '0')}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/my-bookings" className="ds-btn-primary">
              عرض حجوزاتي
            </Link>
            <Link to="/products" className="ds-btn-secondary">
              تصفح المنتجات
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const maxQty = availInfo ? Math.max(1, availInfo.available) : product?.quantity || 100;
  const availPct =
    availInfo && availInfo.total > 0
      ? Math.round((availInfo.available / availInfo.total) * 100)
      : 0;
  const barColor = availPct <= 0 ? '#c13515' : availPct <= 30 ? '#b45309' : '#008a05';

  return (
    <div className="ds-container">
      <div style={{ marginBottom: 18 }}>
        <Link
          to={`/product/${id}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            color: 'var(--ab-ink)',
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          <ArrowRight size={16} />
          <span>العودة إلى المنتج</span>
        </Link>
      </div>

      <h1 style={{ fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 700, marginBottom: 24 }}>
        تأكيد وطلب الحجز
      </h1>

      {error && (
        <div className="ds-alert ds-alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="ds-detail-layout">
        {/* Form Column */}
        <form className="ds-card" onSubmit={handleSubmit}>
          <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 18 }}>بيانات العميل والموقع</h2>

          <div className="ds-form-grid">
            <div className="ds-field">
              <label>
                <User size={14} /> الاسم الكامل *
              </label>
              <input
                type="text"
                className="ds-input"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="أدخل اسمك الكامل"
              />
            </div>
            <div className="ds-field">
              <label>
                <Phone size={14} /> رقم الهاتف *
              </label>
              <input
                type="tel"
                className="ds-input"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+213 5XX XXX XXX"
              />
            </div>
          </div>

          <div className="ds-field">
            <label>
              <MapPin size={14} /> موقع الحفل / العنوان *
            </label>
            <input
              type="text"
              className="ds-input"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="أدخل عنوان قاعة الحفل"
            />
          </div>

          <div style={{ height: 1, background: 'var(--ab-hairline-soft)', margin: '20px 0' }} />

          <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 18 }}>التواريخ والكمية</h2>

          <div className="ds-field">
            <label>
              <Calendar size={14} /> تاريخ المناسبة *
            </label>
            <input
              type="date"
              className="ds-input"
              required
              min={today}
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
          </div>

          <div className="ds-form-grid">
            <div className="ds-field">
              <label>تاريخ البداية (التوصيل) *</label>
              <input
                type="date"
                className="ds-input"
                required
                min={today}
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (endDate && endDate < e.target.value) setEndDate(e.target.value);
                }}
              />
            </div>
            <div className="ds-field">
              <label>تاريخ النهاية (الاسترداد) *</label>
              <input
                type="date"
                className="ds-input"
                required
                min={startDate || today}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="ds-field">
            <label>
              <Package size={14} /> الكمية المطلوبة
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="ds-btn-outline-subtle"
                style={{ width: 42, height: 42, padding: 0, borderRadius: '50%' }}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <input
                type="number"
                className="ds-input tabular-nums"
                style={{ width: 88, textAlign: 'center', fontWeight: 700 }}
                min={1}
                max={maxQty}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              />
              <button
                type="button"
                className="ds-btn-outline-subtle"
                style={{ width: 42, height: 42, padding: 0, borderRadius: '50%' }}
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              >
                +
              </button>
            </div>

            {availInfo && (
              <div
                style={{
                  marginTop: 12,
                  padding: '12px 14px',
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--ab-surface-soft)',
                  border: '1px solid var(--ab-hairline-soft)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                  <span>الكمية المتاحة في هذه الفترة</span>
                  <strong style={{ color: barColor }}>
                    {availInfo.available > 0 ? `${availInfo.available} متاح` : 'غير متاح'}
                  </strong>
                </div>
                <div style={{ height: 6, borderRadius: 4, background: '#e5e7eb', overflow: 'hidden' }}>
                  <div style={{ width: `${availPct}%`, height: '100%', background: barColor }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: 'var(--ab-muted)' }}>
                  <span>محجوز: {availInfo.booked}</span>
                  <span>الإجمالي: {availInfo.total}</span>
                </div>
              </div>
            )}
          </div>

          <div className="ds-field">
            <label>ملاحظات إضافية</label>
            <textarea
              className="ds-textarea"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أي تفاصيل إضافية تريد إضافتها..."
            />
          </div>

          <div className="ds-alert ds-alert-info">
            <ShieldCheck size={17} />
            <span>سيتم التواصل معك لتأكيد الحجز والدفع.</span>
          </div>

          <button
            type="submit"
            className="ds-btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'جاري إرسال الطلب...' : 'تأكيد الحجز الآن'}
          </button>
        </form>

        {/* Sticky Price Summary Column */}
        {product && (
          <aside className="ds-reservation-card">
            <div style={{ display: 'flex', gap: 14, paddingBottom: 18, borderBottom: '1px solid var(--ab-hairline-soft)' }}>
              <img
                src={resolveImageUrl(product.image)}
                alt={product.name}
                style={{
                  width: 88,
                  height: 80,
                  borderRadius: 10,
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
                onError={(e) => {
                  e.currentTarget.src = './images/table.jfif';
                }}
              />
              <div>
                <div style={{ fontSize: 12, color: 'var(--ab-muted)' }}>{product.category}</div>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{product.name}</h3>
                <div className="tabular-nums" style={{ fontSize: 13.5, color: 'var(--ab-body)' }}>
                  {Number(product.price).toLocaleString()} DA / يوم
                </div>
              </div>
            </div>

            <div style={{ paddingTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h4 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>تفاصيل السعر</h4>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: 'var(--ab-muted)' }}>سعر الوحدة</span>
                <span className="tabular-nums">{Number(product.price).toLocaleString()} DA</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: 'var(--ab-muted)' }}>عدد الأيام</span>
                <span className="tabular-nums">{daysCount > 0 ? `${daysCount} يوم` : '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: 'var(--ab-muted)' }}>الكمية</span>
                <span className="tabular-nums">{quantity}</span>
              </div>

              <div style={{ height: 1, background: 'var(--ab-hairline-soft)', margin: '6px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 17, fontWeight: 800 }}>
                <span>الإجمالي التقديري</span>
                <span className="tabular-nums">
                  {daysCount > 0 ? `${totalAmount.toLocaleString()} DA` : '—'}
                </span>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
