import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Lock,
  ShoppingBag,
  AlertCircle,
  Star,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  fetchProductById,
  fetchBookedDates,
  checkDateRange,
  resolveImageUrl,
} from '../utils/api';
import BookingCalendar from '../components/BookingCalendar';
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
          message: `الفترة متاحة للحجز (${s}${e !== s ? ` ← ${e}` : ''})`,
        });
      }
    } catch {
      setDateStatus({
        type: 'available',
        message: `الفترة المختارة: ${s}${e !== s ? ` ← ${e}` : ''}`,
      });
    }
  };

  const daysCount = useMemo(() => {
    if (!startDate || !endDate) return 1;
    const ms = new Date(endDate) - new Date(startDate);
    return Math.max(1, Math.floor(ms / 86400000));
  }, [startDate, endDate]);

  const handleBookClick = () => {
    const query =
      startDate && endDate
        ? `?start=${encodeURIComponent(startDate)}&end=${encodeURIComponent(endDate)}`
        : '';
    if (isLoggedIn) {
      navigate(`/booking/${id}${query}`);
    } else {
      navigate(`/login?redirect=${encodeURIComponent(`/booking/${id}${query}`)}`);
    }
  };

  if (loading) {
    return (
      <div className="ds-container" style={{ textAlign: 'center', paddingTop: 96 }}>
        <p style={{ color: 'var(--ab-muted)', fontWeight: 600 }}>جاري تحميل تفاصيل المنتج...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="ds-container" style={{ textAlign: 'center', paddingTop: 96 }}>
        <h2 style={{ marginBottom: 16 }}>المنتج غير موجود</h2>
        <Link to="/products" className="ds-btn-primary">
          العودة للمنتجات
        </Link>
      </div>
    );
  }

  return (
    <div className="ds-container">
      <div style={{ marginBottom: 18 }}>
        <Link
          to="/products"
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
          <span>العودة إلى الكتالوج</span>
        </Link>
      </div>

      <h1 style={{ fontSize: 'clamp(22px, 3vw, 28px)', fontWeight: 700, marginBottom: 8 }}>
        {product.name}
      </h1>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          flexWrap: 'wrap',
          fontSize: 14,
          color: 'var(--ab-muted)',
          marginBottom: 20,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--ab-ink)', fontWeight: 700 }}>
          <Star size={14} fill="#222222" color="#222222" /> 4.95
        </span>
        <span>·</span>
        <span>{product.category}</span>
        <span>·</span>
        <span className="tabular-nums">المخزون الكلي: {product.quantity}</span>
      </div>

      <div className="ds-detail-hero-img">
        <img
          src={resolveImageUrl(product.image)}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = './images/table.jfif';
          }}
        />
      </div>

      <div className="ds-detail-layout">
        {/* Left / Main Body */}
        <div>
          <h2 style={{ fontSize: 21, fontWeight: 700, marginBottom: 10 }}>
            عن هذا التجهيز
          </h2>
          <p style={{ fontSize: 15.5, color: 'var(--ab-body)', lineHeight: 1.75 }}>
            {product.description}
          </p>

          {/* Airbnb Signature Rating Display */}
          <div className="ds-rating-showcase">
            <div style={{ textAlign: 'center' }}>
              <div className="ds-rating-num tabular-nums">4.95</div>
              <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>مفضل لدى العرسان</div>
            </div>
            <div style={{ width: 1, height: 48, background: 'var(--ab-hairline-soft)' }} />
            <div style={{ fontSize: 14, color: 'var(--ab-body)', maxWidth: 260 }}>
              أحد أكثر تجهيزات الزفاف تقييماً في هذا القسم من حيث النظافة ودقة التوصيل.
            </div>
          </div>

          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>المميزات المتوفرة</h2>
          {product.features && product.features.length > 0 ? (
            <div className="ds-amenity-grid">
              {product.features.map((feat, i) => (
                <div key={i} className="ds-amenity-row">
                  <Check size={17} color="#222222" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="ds-amenity-grid">
              <div className="ds-amenity-row">
                <Truck size={17} />
                <span>توصيل وتركيب متوفر</span>
              </div>
              <div className="ds-amenity-row">
                <ShieldCheck size={17} />
                <span>جودة عالية وتعقيم قبل التسليم</span>
              </div>
            </div>
          )}

          <div style={{ height: 1, background: 'var(--ab-hairline-soft)', margin: '28px 0' }} />

          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
            التواريخ المتاحة والمحجوزة
          </h2>
          <p style={{ fontSize: 14, color: 'var(--ab-muted)', marginBottom: 20 }}>
            انقر على تاريخ البداية ثم تاريخ النهاية للتحقق من التوفر
          </p>

          <div className="ds-card">
            <BookingCalendar
              bookedDates={bookedDates}
              startDate={startDate}
              endDate={endDate}
              onSelectRange={handleSelectRange}
            />
          </div>
        </div>

        {/* Right / Sticky Reservation Card (Airbnb Pattern) */}
        <aside className="ds-reservation-card">
          <div style={{ marginBottom: 16 }}>
            <span className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, color: 'var(--ab-ink)' }}>
              {Number(product.price).toLocaleString()} DA
            </span>{' '}
            <span style={{ fontSize: 14, color: 'var(--ab-muted)' }}>/ للحفل</span>
          </div>

          <div
            style={{
              border: '1px solid var(--ab-border-strong)',
              borderRadius: 'var(--r-sm)',
              overflow: 'hidden',
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              <div style={{ padding: '10px 12px', borderLeft: '1px solid var(--ab-hairline)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ab-ink)' }}>البداية</div>
                <div className="tabular-nums" style={{ fontSize: 13.5, color: startDate ? 'var(--ab-ink)' : 'var(--ab-muted)' }}>
                  {startDate || 'اختر من التقويم'}
                </div>
              </div>
              <div style={{ padding: '10px 12px' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ab-ink)' }}>النهاية</div>
                <div className="tabular-nums" style={{ fontSize: 13.5, color: endDate ? 'var(--ab-ink)' : 'var(--ab-muted)' }}>
                  {endDate || 'اختر من التقويم'}
                </div>
              </div>
            </div>
          </div>

          {dateStatus && (
            <div
              className={`ds-alert ${
                dateStatus.type === 'taken' ? 'ds-alert-error' : 'ds-alert-success'
              }`}
              style={{ marginBottom: 14 }}
            >
              {dateStatus.type === 'taken' ? <AlertCircle size={17} /> : <Check size={17} />}
              <span>{dateStatus.message}</span>
            </div>
          )}

          <button
            type="button"
            className="ds-btn-primary"
            style={{ width: '100%' }}
            disabled={dateStatus?.type === 'taken'}
            onClick={handleBookClick}
          >
            {isLoggedIn ? (
              <>
                <ShoppingBag size={17} />
                <span>احجز الآن</span>
              </>
            ) : (
              <>
                <Lock size={17} />
                <span>سجّل دخولك للحجز</span>
              </>
            )}
          </button>

          <p style={{ textAlign: 'center', fontSize: 12.5, color: 'var(--ab-muted)', marginTop: 10 }}>
            لن يتم خصم أي مبلغ الآن
          </p>

          <div
            style={{
              marginTop: 18,
              paddingTop: 16,
              borderTop: '1px solid var(--ab-hairline-soft)',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            <span>التقدير المبدئي ({daysCount} يوم)</span>
            <span className="tabular-nums">
              {(Number(product.price) * daysCount).toLocaleString()} DA
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
