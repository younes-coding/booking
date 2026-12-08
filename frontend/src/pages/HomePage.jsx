import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Package,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  Star,
  Truck,
  Crown,
  BadgeCheck,
} from 'lucide-react';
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
  'تصاميم زفاف ملكية حصرية بالأبيض والذهبي',
  'توصيل وتركيب احترافي في قاعتك بالموعد المحدد',
  'معدات نظيفة ومعقمة بأعلى معايير الفخامة',
  'حجز إلكتروني فوري ومضمون بدون تعقيد',
  'باقات مرنة تناسب كل القاعات والميزانيات',
  'فريق تنسيق مرافق ليومك الاستثنائي',
];

const HERO_PILLARS = [
  {
    icon: Crown,
    title: 'فخامة الأبيض والذهبي',
    desc: 'تشكيلات عصرية مختارة بعناية تمنح قاعتك حضوراً ملكياً يخطف الأنظار.',
  },
  {
    icon: Truck,
    title: 'توصيل وتركيب شامل',
    desc: 'نصل إلى مكان الحفل ونركب كل قطعة بدقة تامة قبل موعد ضيوفك.',
  },
  {
    icon: BadgeCheck,
    title: 'توفر فوري وأسعار واضحة',
    desc: 'تحقق من التواريخ المتاحة مباشرة واحجز ما يناسب ميزانيتك بثقة.',
  },
];

const COLLECTIONS = [
  {
    title: 'الخيام الملكية',
    desc: 'خيام فسيحة بتصاميم بيضاء وإضاءة كريستالية دافئة.',
    category: 'الخيام',
    image: './images/1775326799_1775234238_tente.jfif',
  },
  {
    title: 'طاولات الضيافة',
    desc: 'طاولات مستديرة وملكية بإطارات ذهبية مصقولة.',
    category: 'الطاولات',
    image: './images/1775141552_table.jfif',
  },
  {
    title: 'الكراسي الفاخرة',
    desc: 'كراسي نابليون وشيافاري الذهبية بوسائد مخملية مريحة.',
    category: 'الكراسي',
    image: './images/1775743234_1775234200_chair.jfif',
  },
  {
    title: 'ديكورات المنصة والورود',
    desc: 'أقواس ورود، مداخل مضيئة، ولمسات ذهبية ساحرة.',
    category: 'الديكورات',
    image: './images/1775743306_weding.jfif',
  },
];

const STEPS = [
  {
    num: '01',
    icon: Package,
    title: 'اختر التجهيزات التي تحلم بها',
    desc: 'تصفّح تشكيلتنا المختارة من الخيام، الطاولات، الكراسي، والديكورات الفاخرة.',
  },
  {
    num: '02',
    icon: Calendar,
    title: 'تحقق من التاريخ المتاح فوراً',
    desc: 'حدّد يوم زفافك على التقويم الذكي للتأكد من توفر الكمية المطلوبة بدقة.',
  },
  {
    num: '03',
    icon: CheckCircle2,
    title: 'احجز واستمتع براحة البال',
    desc: 'أكمل طلبك في دقيقة واحدة، وسيتكفل فريقنا بالتوصيل والتنسيق الكامل.',
  },
];

const REVIEWS = [
  {
    text: '"جعلت خدمة تأجير معداتهم زفافنا مثالياً تماماً! كانت الطاولات والكراسي رائعة والتنسيق الأبيض والذهبي فاق كل توقعاتنا."',
    name: 'سارة ومحمد',
    date: 'يونيو 2025',
  },
  {
    text: '"احترافيون وموثوقون لأقصى درجة. حوّلوا قاعتنا إلى لوحة فنية ملكية تشبه القصص الخيالية وأبهروا جميع الضيوف!"',
    name: 'إيمان وعبد الرحمن',
    date: 'أغسطس 2025',
  },
  {
    text: '"من سهولة الحجز في الموقع حتى التركيب الدقيق قبل الحفل، كل شيء سار بسلاسة تامة. أنصح بهم لكل عروسين."',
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
      {/* ── HERO SECTION ── */}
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
          <img
            src="./images/weding.jfif"
            alt="Luxury Wedding"
            decoding="async"
            fetchpriority="high"
          />
        </motion.div>
        <div className="lw-hero-overlay" />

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

        <div className="lw-hero-content" style={{ maxWidth: 980 }}>
          <motion.div
            className="lw-hero-eyebrow"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
          >
            <span className="lw-hero-eyebrow-line" />
            <span>أناقة ملكية تليق بليلة العمر</span>
            <span className="lw-hero-eyebrow-line" />
          </motion.div>

          <motion.h1
            className="lw-hero-title"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            نصنع من ليلة زفافك
            <br />
            <span className="lw-hero-title-gold">تحفةً ملكية لا تُنسى</span>
          </motion.h1>

          <motion.p
            className="lw-hero-subtitle"
            style={{ maxWidth: 680 }}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.28 }}
          >
            أفخم الخيام الملكية، الطاولات الرخامية، والكراسي الذهبية بلمسة بيضاء ناصعة — نوصلها
            وننسّقها في قاعتك بدقة متناهية لتتفرغ أنت لفرحتك وتبهر ضيوفك.
          </motion.p>

          <motion.div
            className="lw-hero-btns"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.38 }}
          >
            <Link to="/products">
              <GoldMotionButton variant="gold">
                <span>استكشف التشكيلة الفاخرة</span>
                <ArrowLeft size={18} />
              </GoldMotionButton>
            </Link>
            {isLoggedIn ? (
              <Link to="/my-bookings">
                <GoldMotionButton variant="outline">متابعة حجوزاتي</GoldMotionButton>
              </Link>
            ) : (
              <Link to="/login">
                <GoldMotionButton variant="outline">احجز موعدك الآن</GoldMotionButton>
              </Link>
            )}
          </motion.div>

          <motion.div
            className="lw-hero-pillars"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.48 }}
          >
            {HERO_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="lw-hero-pillar">
                  <div className="lw-hero-pillar-icon">
                    <Icon size={19} />
                  </div>
                  <div>
                    <h4>{pillar.title}</h4>
                    <p>{pillar.desc}</p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── INFINITE LUXURY MARQUEE ── */}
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
            <div className="lw-stat-label">حفل زفاف مكتمل بأناقة</div>
          </LuxuryReveal>
          <LuxuryReveal delay={0.1} className="lw-stat-box">
            <div className="lw-stat-value">
              <AnimatedCounter target={150} prefix="+" />
            </div>
            <div className="lw-stat-label">قطعة فاخرة جاهزة للتأجير</div>
          </LuxuryReveal>
          <LuxuryReveal delay={0.15} className="lw-stat-box">
            <div className="lw-stat-value">
              <AnimatedCounter target={99} suffix="%" />
            </div>
            <div className="lw-stat-label">رضا العرسان وتقييمهم</div>
          </LuxuryReveal>
          <LuxuryReveal delay={0.2} className="lw-stat-box">
            <div className="lw-stat-value">
              <AnimatedCounter target={100} suffix="%" />
            </div>
            <div className="lw-stat-label">التزام تام بالمواعيد</div>
          </LuxuryReveal>
        </div>
      </section>

      {/* ── CURATED COLLECTIONS ── */}
      <section className="lw-section lw-section-alt">
        <LuxuryReveal className="lw-section-head">
          <span className="lw-section-tag">تجهيزات متكاملة</span>
          <h2 className="lw-section-title">كل ما تحتاجه لقاعة أحلامك</h2>
          <p className="lw-section-sub">
            تشكيلات متناسقة بالأبيض والذهبي تمنح حفلك هوية فاخرة متكاملة
          </p>
          <OrnamentDivider />
        </LuxuryReveal>

        <div className="lw-collections-grid">
          {COLLECTIONS.map((col, idx) => (
            <LuxuryReveal key={col.category} delay={idx * 0.08}>
              <Link
                to={`/products?category=${encodeURIComponent(col.category)}`}
                className="lw-collection-card"
              >
                <div className="lw-collection-img">
                  <img
                    src={col.image}
                    alt={col.title}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.src = './images/table.jfif';
                    }}
                  />
                </div>
                <div className="lw-collection-body">
                  <h3>{col.title}</h3>
                  <p>{col.desc}</p>
                  <span className="lw-collection-cta">
                    <span>تصفح القسم</span>
                    <ArrowLeft size={14} />
                  </span>
                </div>
              </Link>
            </LuxuryReveal>
          ))}
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ── */}
      <section className="lw-section">
        <LuxuryReveal className="lw-section-head">
          <span className="lw-section-tag">الأكثر طلباً</span>
          <h2 className="lw-section-title">المنتجات المميزة</h2>
          <p className="lw-section-sub">
            قطع مختارة يفضّلها العرسان لإطلالة زفاف استثنائية تبهر الحضور
          </p>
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

      {/* ── HOW IT WORKS ── */}
      <section className="lw-section lw-section-alt">
        <LuxuryReveal className="lw-section-head">
          <span className="lw-section-tag">حجز سريع وواضح</span>
          <h2 className="lw-section-title">احجز تجهيزاتك في 3 خطوات</h2>
          <p className="lw-section-sub">
            صمّمنا لك تجربة حجز مريحة توفر وقتك وتضمن جاهزية كل تفاصيل حفلك
          </p>
          <OrnamentDivider />
        </LuxuryReveal>

        <div className="lw-steps-grid">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <LuxuryReveal key={step.num} delay={i * 0.1} className="lw-step-card">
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

      {/* ── TESTIMONIALS ── */}
      <section className="lw-section">
        <LuxuryReveal className="lw-section-head">
          <span className="lw-section-tag">ثقة عرساننا</span>
          <h2 className="lw-section-title">ماذا يقول عملاؤنا</h2>
          <p className="lw-section-sub">انطباعات حقيقية من أفراح تشرّفنا بتجهيزها</p>
          <OrnamentDivider />
        </LuxuryReveal>

        <div className="lw-reviews-grid">
          {REVIEWS.map((rev, i) => (
            <LuxuryReveal key={rev.name} delay={i * 0.1} className="lw-review-card">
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
      <section className="lw-section" style={{ paddingTop: 20 }}>
        <LuxuryReveal className="lw-cta-box">
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              color: 'var(--gold-deep)',
              fontWeight: 700,
              fontSize: 13,
              marginBottom: 12,
            }}
          >
            <Sparkles size={16} />
            <span>استشارة مجانية لاختيار الباقة الأنسب لقاعتك</span>
          </div>
          <h2>هل أنت مستعد لحجز ليلة العمر؟</h2>
          <p>
            لا تترك تفاصيل يومك للصدفة — احجز معداتك الفاخرة اليوم ودعنا نحول أحلامك إلى واقع
            مبهر
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            <a href="https://wa.me/213657533005" target="_blank" rel="noreferrer">
              <GoldMotionButton variant="gold">تواصل معنا عبر واتساب</GoldMotionButton>
            </a>
            <Link to="/products">
              <GoldMotionButton variant="outline">تصفح الكتالوج الكامل</GoldMotionButton>
            </Link>
          </div>
        </LuxuryReveal>
      </section>
    </div>
  );
}
