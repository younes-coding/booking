import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Sparkles,
  Calendar,
  Truck,
  ShieldCheck,
  Star,
  ArrowLeft,
  Tent,
  Armchair,
  Lamp,
  Flower2,
  Sofa,
  LayoutGrid,
} from 'lucide-react';
import { fetchProducts } from '../utils/api';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { key: 'الكل', label: 'الكل', icon: LayoutGrid },
  { key: 'الخيام', label: 'الخيام الملكية', icon: Tent },
  { key: 'الطاولات', label: 'الطاولات', icon: Sparkles },
  { key: 'الكراسي', label: 'الكراسي', icon: Armchair },
  { key: 'الديكورات', label: 'الديكورات', icon: Flower2 },
  { key: 'الإضاءة', label: 'الإضاءة', icon: Lamp },
  { key: 'الأثاث', label: 'الأثاث', icon: Sofa },
];

const STEPS = [
  {
    icon: Search,
    title: '1. اختر تجهيزاتك',
    desc: 'تصفح مجموعتنا المختارة من الخيام، الطاولات، الكراسي والديكورات بكل شفافية.',
  },
  {
    icon: Calendar,
    title: '2. حدّد التاريخ المناسب',
    desc: 'تحقق من التواريخ المتاحة والكميات في الوقت الفعلي عبر التقويم التفاعلي.',
  },
  {
    icon: Truck,
    title: '3. توصيل وتركيب احترافي',
    desc: 'أكمل حجزك وسيتولى فريقنا التوصيل والتركيب في القاعة قبل موعد ضيوفك.',
  },
];

const REVIEWS = [
  {
    text: '"تجربة حجز واضحة وسلسة من البداية للنهاية. المعدات كانت بحالة ممتازة والتوصيل في الموعد تماماً."',
    name: 'سارة ومحمد',
    date: 'يونيو 2025',
  },
  {
    text: '"أسعار شفافة وجودة عالية جداً في الكراسي والطاولات. حوّلوا قاعتنا إلى لوحة راقية أبهرة كل الضيوف."',
    name: 'إيمان وعبد الرحمن',
    date: 'أغسطس 2025',
  },
  {
    text: '"سهولة التحقق من التواريخ المتاحة وفريق خدمة متعاون للغاية. أنصح بهم لكل من يجهز لحفل زفافه."',
    name: 'ياسمين وداود',
    date: 'سبتمبر 2025',
  },
];

export default function HomePage() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [searchCategory, setSearchCategory] = useState('الكل');

  useEffect(() => {
    let active = true;
    fetchProducts(true)
      .then(({ products }) => {
        if (active) setFeatured(products);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCategory && searchCategory !== 'الكل') params.set('category', searchCategory);
    if (searchText.trim()) params.set('q', searchText.trim());
    const qs = params.toString();
    navigate(qs ? `/products?${qs}` : '/products');
  };

  return (
    <div>
      {/* ── AIRBNB PILL SEARCH + EDITORIAL PHOTO HERO ── */}
      <section className="ds-hero-band">
        <div className="ds-hero-container">
          <form className="ds-search-pill" onSubmit={handleSearch}>
            <div className="ds-search-segment">
              <label htmlFor="hero-search-input">ماذا تبحث عنه؟</label>
              <input
                id="hero-search-input"
                type="text"
                placeholder="خيمة ملكية، طاولات، كراسي..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>

            <div className="ds-search-segment">
              <label htmlFor="hero-cat-select">القسم</label>
              <select
                id="hero-cat-select"
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="ds-search-orb" aria-label="بحث">
              <Search size={19} strokeWidth={2.5} />
            </button>
          </form>

          <div className="ds-hero-split">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <span className="ds-hero-kicker">
                <Sparkles size={14} />
                <span>تجربة تأجير أعراس عصرية</span>
              </span>

              <h1 className="ds-hero-h1">
                جهّز حفل زفافك بلمسة من الأناقة والبساطة
              </h1>

              <p className="ds-hero-p">
                استكشف أرقى تجهيزات الأعراس من الخيام، الطاولات، الكراسي والديكورات الفاخرة،
                تحقق من التوفر المباشر واحجز كل ما تحتاجه في دقائق.
              </p>

              <div className="ds-hero-cta-row">
                <Link to="/products" className="ds-btn-primary">
                  <span>تصفح المنتجات</span>
                  <ArrowLeft size={17} />
                </Link>
                <Link
                  to={isLoggedIn ? '/my-bookings' : '/login'}
                  className="ds-btn-secondary"
                >
                  {isLoggedIn ? 'متابعة حجوزاتي' : 'تسجيل الدخول للحجز'}
                </Link>
              </div>

              <div className="ds-hero-trust-strip">
                <div className="ds-trust-stat tabular-nums">
                  <strong>+540</strong>
                  <span>حفل زفاف ناجح</span>
                </div>
                <div className="ds-trust-stat tabular-nums">
                  <strong>4.95 ★</strong>
                  <span>تقييم العرسان</span>
                </div>
                <div className="ds-trust-stat">
                  <strong>توصيل وتركيب</strong>
                  <span>في القاعة بالموعد</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="ds-hero-photo-card"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.08 }}
            >
              <img
                src="./images/hero-couple.jpg"
                alt="عروسان في حفل زفاف فاخر"
                decoding="async"
                fetchpriority="high"
                onError={(e) => {
                  e.currentTarget.src = './images/weding.jfif';
                }}
              />
              <div className="ds-hero-floating-badge">
                <ShieldCheck size={20} color="#ff385c" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ab-ink)' }}>
                    حجز مضمون وتوفر فوري
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--ab-muted)' }}>
                    معاينة التواريخ المتاحة مباشرة
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── AIRBNB CATEGORY STRIP ── */}
      <div className="ds-category-strip-wrap">
        <div className="ds-category-strip">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.key}
                type="button"
                className="ds-cat-btn"
                onClick={() =>
                  navigate(
                    cat.key === 'الكل'
                      ? '/products'
                      : `/products?category=${encodeURIComponent(cat.key)}`
                  )
                }
              >
                <Icon size={22} strokeWidth={1.7} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── FEATURED PRODUCTS (PHOTO-FIRST GRID) ── */}
      <section className="ds-section">
        <div className="ds-section-header">
          <div>
            <h2 className="ds-section-h2">اختيارات العرسان المميزة</h2>
            <p className="ds-section-sub">أكثر التجهيزات طلباً وتقييماً لحفلات الزفاف</p>
          </div>
          <Link to="/products" className="ds-btn-outline-subtle">
            <span>عرض الكل</span>
            <ArrowLeft size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="ds-products-grid">
            {[1, 2, 3, 4].map((n) => (
              <div key={n}>
                <div
                  className="ds-product-photo-box"
                  style={{ background: 'var(--ab-surface-strong)' }}
                />
                <div style={{ height: 18, width: '70%', background: 'var(--ab-surface-strong)', borderRadius: 6 }} />
              </div>
            ))}
          </div>
        ) : (
          <div className="ds-products-grid">
            {featured.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="ds-soft-band">
        <div className="ds-section">
          <div className="ds-section-header">
            <div>
              <h2 className="ds-section-h2">كيف تحجز تجهيزاتك؟</h2>
              <p className="ds-section-sub">ثلاث خطوات بسيطة لحفل منظم بدون قلق</p>
            </div>
          </div>

          <div className="ds-3col-grid">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="ds-clean-card">
                  <div className="ds-icon-circle">
                    <Icon size={20} />
                  </div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>{step.title}</h3>
                  <p style={{ fontSize: 14, color: 'var(--ab-muted)', lineHeight: 1.65 }}>
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="ds-section">
        <div className="ds-section-header">
          <div>
            <h2 className="ds-section-h2">تجارب عملائنا</h2>
            <p className="ds-section-sub">آراء موثقة من حفلات زفاف تم تجهيزها بالكامل</p>
          </div>
        </div>

        <div className="ds-3col-grid">
          {REVIEWS.map((rev) => (
            <div key={rev.name} className="ds-clean-card">
              <div style={{ display: 'flex', gap: 3, marginBottom: 12 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={14} fill="#222222" color="#222222" />
                ))}
              </div>
              <p style={{ fontSize: 14.5, color: 'var(--ab-body)', lineHeight: 1.75, marginBottom: 16 }}>
                {rev.text}
              </p>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ab-ink)' }}>{rev.name}</div>
              <div style={{ fontSize: 12.5, color: 'var(--ab-muted)' }}>{rev.date}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="ds-section" style={{ paddingTop: 0 }}>
        <div className="ds-cta-banner">
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>
              هل تبحث عن باقة مخصصة لقاعتك؟
            </h2>
            <p style={{ fontSize: 15, color: 'var(--ab-muted)' }}>
              فريقنا جاهز لمساعدتك في اختيار التجهيزات والكميات المناسبة ليومك الكبير.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a
              href="https://wa.me/213657533005"
              target="_blank"
              rel="noreferrer"
              className="ds-btn-primary"
            >
              تواصل عبر واتساب
            </a>
            <Link to="/products" className="ds-btn-secondary">
              استكشف الكتالوج
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
