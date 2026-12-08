import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Calendar, CheckCircle2, ArrowLeft, Sparkles, Star } from 'lucide-react';
import { fetchProducts } from '../utils/api';
import ProductCard from '../components/ProductCard';
import {
  LuxuryReveal,
  OrnamentDivider,
  AnimatedCounter,
  GoldMotionButton,
} from '../components/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { useIsMobile } from '../utils/useIsMobile';

const MARQUEE_ITEMS = [
  'تصاميم زفاف ملكية حصرية',
  'توصيل وتركيب احترافي في الموقع',
  'معدات فاخرة باللون الأبيض والذهبي',
  'حجز فوري ومباشر عبر الإنترنت',
  'خدمة عملاء VIP على مدار الساعة',
  'جودة استثنائية ليوم لا يُنسى',
];

const STEPS = [
  {
    num: '01',
    icon: Package,
    title: 'اختر المنتجات',
    desc: 'تصفّح كتالوجنا الواسع واختر العناصر الفاخرة التي تليق بيومك الخاص.',
  },
  {
    num: '02',
    icon: Calendar,
    title: 'اختر التاريخ',
    desc: 'حدّد تاريخ حفلتك وتحقق من التوفر في الوقت الفعلي بكل سهولة.',
  },
  {
    num: '03',
    icon: CheckCircle2,
    title: 'أكمل الحجز',
    desc: 'أكمل حجزك وسيتولى فريقنا التوصيل، التنسيق، والتركيب باحترافية تامة.',
  },
];

const REVIEWS = [
  {
    text: '"جعلت خدمة تأجير معداتهم زفافنا مثالياً تماماً! كانت المعدات رائعة والتنسيق الأبيض والذهبي فاق التوقعات."',
    name: 'سارة ومحمد',
    date: 'يونيو 2025',
  },
  {
    text: '"احترافيون وموثوقون ومنتجاتهم خلّابة. حوّلوا قاعتنا إلى لوحة فنية ملكية تشبه القصص الخيالية!"',
    name: 'إيمان وعبد الرحمن',
    date: 'أغسطس 2025',
  },
  {
    text: '"من الحجز الإلكتروني حتى التركيب في القاعة، كل شيء سار بسلاسة ودقة متناهية. أنصح بهم بشدة!"',
    name: 'ياسمين وداود',
    date: 'سبتمبر 2025',
  },
];

export default function HomePage() {
  const { isLoggedIn } = useAuth();
  const isMobile = useIsMobile();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div>
      {/* ── HERO SECTION (No welcome badge as requested) ── */}
      <section className="lw-hero">
        <motion.div
          className="lw-hero-media"
          initial={{ scale: 1.04 }}
          animate={isMobile ? { scale: 1 } : { scale: [1.06, 1] }}
          transition={
            isMobile
              ? { duration: 0.7, ease: 'easeOut' }
              : { duration: 14, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }
          }
        >
          <img src="./images/weding.jfif" alt="Luxury Wedding" decoding="async" fetchpriority="high" />
        </motion.div>
        <div className="lw-hero-overlay" />

        {/* Architectural Rotating Gold Rings (animated on desktop, static on mobile for 60fps) */}
        {isMobile ? (
          <>
            <div className="lw-hero-crest-ring" />
            <div className="lw-hero-crest-ring-inner" />
          </>
        ) : (
          <>
            <motion.div
              className="lw-hero-crest-ring"
              animate={{ rotate: 360 }}
              transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="lw-hero-crest-ring-inner"
              animate={{ rotate: -360 }}
              transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            />
          </>
        )}

        <div className="lw-hero-content">
          <motion.div
            className="lw-hero-eyebrow"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <span className="lw-hero-eyebrow-line" />
            <span className="font-latin">Haute Couture Events</span>
            <span className="lw-hero-eyebrow-line" />
          </motion.div>

          <motion.h1
            className="lw-hero-title"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            اجعل زفاف أحلامك
            <br />
            <span className="lw-hero-title-gold">يتحول إلى حقيقة</span>
          </motion.h1>

          <motion.p
            className="lw-hero-subtitle"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.36 }}
          >
            تأجير معدات زفاف فاخرة بتناغم الأبيض النقي والذهب الملكي ليومك المثالي
          </motion.p>

          <motion.div
            className="lw-hero-btns"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <Link to="/products">
              <GoldMotionButton variant="gold">
                <span>تصفح المنتجات</span>
                <ArrowLeft size={18} />
              </GoldMotionButton>
            </Link>
            {!isLoggedIn && (
              <Link to="/login">
                <GoldMotionButton variant="outline">احجز الآن</GoldMotionButton>
              </Link>
            )}
          </motion.div>
        </div>

        <motion.div
          className="lw-scroll-cue"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          <div className="lw-scroll-mouse">
            <motion.div
              style={{
                width: 4,
                height: 8,
                borderRadius: 4,
                background: 'var(--gold)',
              }}
              animate={{ y: [0, 14, 0], opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      </section>

      {/* ── INFINITE LUXURY MARQUEE (Pure GPU CSS Animation) ── */}
      <div className="lw-marquee-wrap">
        <div className="lw-marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={idx} className="lw-marquee-item">
              <span className="lw-marquee-diamond">✦</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── STATS RIBBON ── */}
      <section className="lw-section" style={{ paddingBottom: 32 }}>
        <div className="lw-stats-grid">
          <LuxuryReveal delay={0.05} className="lw-stat-box">
            <div className="lw-stat-value">
              <AnimatedCounter target={540} prefix="+" />
            </div>
            <div className="lw-stat-label">حفل زفاف فاخر</div>
          </LuxuryReveal>
          <LuxuryReveal delay={0.12} className="lw-stat-box">
            <div className="lw-stat-value">
              <AnimatedCounter target={150} prefix="+" />
            </div>
            <div className="lw-stat-label">قطعة وتجهيز ملكي</div>
          </LuxuryReveal>
          <LuxuryReveal delay={0.19} className="lw-stat-box">
            <div className="lw-stat-value">
              <AnimatedCounter target={99} suffix="%" />
            </div>
            <div className="lw-stat-label">رضا العرسان</div>
          </LuxuryReveal>
          <LuxuryReveal delay={0.26} className="lw-stat-box">
            <div className="lw-stat-value">
              <AnimatedCounter target={24} suffix="/7" />
            </div>
            <div className="lw-stat-label">دعم وتنسيق مباشر</div>
          </LuxuryReveal>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="lw-section lw-section-alt">
        <LuxuryReveal className="lw-section-head">
          <span className="lw-section-tag">تجربة حجز سلسة</span>
          <h2 className="lw-section-title">كيف يعمل</h2>
          <p className="lw-section-sub">خطوات بسيطة لاستئجار إعداد زفافك المثالي</p>
          <OrnamentDivider />
        </LuxuryReveal>

        <div className="lw-steps-grid">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <LuxuryReveal key={step.num} delay={i * 0.12} className="lw-step-card">
                <span className="lw-step-num">{step.num}</span>
                <div className="lw-step-icon">
                  <Icon size={30} strokeWidth={1.7} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </LuxuryReveal>
            );
          })}
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ── */}
      <section className="lw-section">
        <LuxuryReveal className="lw-section-head">
          <span className="lw-section-tag">تشكيلة مختارة</span>
          <h2 className="lw-section-title">المنتجات المميزة</h2>
          <p className="lw-section-sub">أكثر عناصر تأجير الزفاف فخامة وشعبية لدينا</p>
          <OrnamentDivider />
        </LuxuryReveal>

        {loading ? (
          <div className="lw-products-grid">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="lw-product-card"
                style={{ height: 390, background: 'var(--bg-champagne)', opacity: 0.6 }}
              />
            ))}
          </div>
        ) : (
          <div className="lw-products-grid">
            {featured.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: 48 }}>
          <Link to="/products">
            <GoldMotionButton variant="outline">
              <span>عرض جميع المنتجات</span>
              <ArrowLeft size={16} />
            </GoldMotionButton>
          </Link>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="lw-section lw-section-alt">
        <LuxuryReveal className="lw-section-head">
          <span className="lw-section-tag">ثقة عملائنا</span>
          <h2 className="lw-section-title">ماذا يقول عملاؤنا</h2>
          <p className="lw-section-sub">آراء حقيقية من أفراح حقيقية تكللت بالنجاح</p>
          <OrnamentDivider />
        </LuxuryReveal>

        <div className="lw-reviews-grid">
          {REVIEWS.map((rev, i) => (
            <LuxuryReveal key={rev.name} delay={i * 0.12} className="lw-review-card">
              <div className="lw-quote-mark">❝</div>
              <div className="lw-stars" style={{ display: 'flex', gap: 4 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={16} fill="#C59B27" color="#C59B27" />
                ))}
              </div>
              <p className="lw-review-text">{rev.text}</p>
              <div className="lw-reviewer">{rev.name}</div>
              <div className="lw-review-date">{rev.date}</div>
            </LuxuryReveal>
          ))}
        </div>
      </section>

      {/* ── CTA SECTION ── */}
      <section className="lw-section" style={{ paddingTop: 40 }}>
        <LuxuryReveal className="lw-cta-box">
          <motion.div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              color: 'var(--gold-deep)',
              fontWeight: 700,
              fontSize: 13,
              marginBottom: 12,
            }}
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Sparkles size={16} />
            <span>استشارة مجانية لتنسيق حفلك</span>
          </motion.div>
          <h2>هل أنت مستعد لتخطيط يومك المثالي؟</h2>
          <p>تواصل معنا اليوم ودعنا نحوّل أحلام زفافك إلى حقيقة مبهرة</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            <a href="https://wa.me/213657533005" target="_blank" rel="noreferrer">
              <GoldMotionButton variant="gold">تواصل معنا عبر واتساب</GoldMotionButton>
            </a>
            <Link to="/products">
              <GoldMotionButton variant="outline">استكشف الكتالوج</GoldMotionButton>
            </Link>
          </div>
        </LuxuryReveal>
      </section>
    </div>
  );
}
