import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal } from 'lucide-react';
import { fetchProducts } from '../utils/api';
import ProductCard from '../components/ProductCard';
import { LuxuryReveal, OrnamentDivider, GoldMotionButton } from '../components/MotionPrimitives';

const CATEGORIES = ['الكل', 'الخيام', 'الطاولات', 'الكراسي', 'الديكورات', 'الإضاءة', 'الأثاث'];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'الكل';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(
    CATEGORIES.includes(initialCat) ? initialCat : 'الكل'
  );
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'الكل';
    if (CATEGORIES.includes(paramCat)) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    fetchProducts(false)
      .then(({ products: list }) => {
        if (active) setProducts(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = selectedCategory === 'الكل' || p.category === selectedCategory;
      const textMatch =
        !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <div>
      <section className="lw-page-banner">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
        >
          <span className="lw-section-tag">الكتالوج الكامل</span>
          <h1>تأجير معدات زفافنا</h1>
          <p>تصفح مجموعتنا الكاملة من معدات الزفاف الفاخرة بالأبيض والذهبي</p>
          <OrnamentDivider />
        </motion.div>
      </section>

      <div className="lw-filter-bar">
        <div className="lw-filter-pills">
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: 'var(--muted)',
              fontSize: 13.5,
              fontWeight: 700,
              marginLeft: 6,
            }}
          >
            <SlidersHorizontal size={15} color="#C59B27" />
            تصفية:
          </span>

          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  if (cat === 'الكل') {
                    setSearchParams({});
                  } else {
                    setSearchParams({ category: cat });
                  }
                }}
                className={`lw-filter-pill ${isActive ? 'active' : ''}`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeFilterPill"
                    className="lw-filter-pill-bg"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  />
                )}
                {cat}
              </button>
            );
          })}
        </div>

        <div className="lw-search-box">
          <Search size={16} className="lw-search-icon" />
          <input
            type="text"
            placeholder="ابحث عن منتج..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <section className="lw-section" style={{ paddingTop: 32 }}>
        <div
          style={{
            maxWidth: 1260,
            margin: '0 auto 22px',
            fontSize: 14,
            color: 'var(--muted)',
            fontWeight: 600,
          }}
        >
          عرض <strong style={{ color: 'var(--gold-deep)' }}>{filtered.length}</strong> منتجات
        </div>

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
        ) : filtered.length === 0 ? (
          <div
            className="lw-card"
            style={{ maxWidth: 520, margin: '20px auto', textAlign: 'center', padding: 48 }}
          >
            <h3 style={{ fontSize: 22, marginBottom: 10 }}>لا توجد منتجات مطابقة</h3>
            <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
              جرّب تغيير الفئة أو كلمات البحث للوصول إلى منتجات أخرى.
            </p>
            <GoldMotionButton
              variant="outline"
              onClick={() => {
                setSelectedCategory('الكل');
                setSearchQuery('');
              }}
            >
              عرض جميع المنتجات
            </GoldMotionButton>
          </div>
        ) : (
          <motion.div layout className="lw-products-grid">
            <AnimatePresence mode="popLayout">
              {filtered.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      <section className="lw-section" style={{ paddingTop: 10 }}>
        <LuxuryReveal className="lw-cta-box" style={{ padding: '52px 5%' }}>
          <h2>لم تجد ما تبحث عنه؟</h2>
          <p>تواصل معنا وسنساعدك في توفير وتجهيز العناصر المثالية ليومك الخاص</p>
          <a href="https://wa.me/213657533005" target="_blank" rel="noreferrer">
            <GoldMotionButton variant="gold">تواصل معنا الآن</GoldMotionButton>
          </a>
        </LuxuryReveal>
      </section>
    </div>
  );
}
