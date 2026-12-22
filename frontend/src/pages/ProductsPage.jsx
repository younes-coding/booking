import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  LayoutGrid,
  Tent,
  Sparkles,
  Armchair,
  Flower2,
  Lamp,
  Sofa,
  X,
} from 'lucide-react';
import { fetchProducts } from '../utils/api';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  { key: 'الكل', label: 'الكل', icon: LayoutGrid },
  { key: 'الخيام', label: 'الخيام', icon: Tent },
  { key: 'الطاولات', label: 'الطاولات', icon: Sparkles },
  { key: 'الكراسي', label: 'الكراسي', icon: Armchair },
  { key: 'الديكورات', label: 'الديكورات', icon: Flower2 },
  { key: 'الإضاءة', label: 'الإضاءة', icon: Lamp },
  { key: 'الأثاث', label: 'الأثاث', icon: Sofa },
];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'الكل';
  const initialQ = searchParams.get('q') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(
    CATEGORIES.some((c) => c.key === initialCat) ? initialCat : 'الكل'
  );
  const [searchQuery, setSearchQuery] = useState(initialQ);

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'الكل';
    const paramQ = searchParams.get('q') || '';
    if (CATEGORIES.some((c) => c.key === paramCat)) {
      setSelectedCategory(paramCat);
    }
    setSearchQuery(paramQ);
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
        (p.description || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [products, selectedCategory, searchQuery]);

  const selectCat = (key) => {
    setSelectedCategory(key);
    const next = new URLSearchParams(searchParams);
    if (key === 'الكل') {
      next.delete('category');
    } else {
      next.set('category', key);
    }
    setSearchParams(next);
  };

  return (
    <div>
      {/* Sticky Category Icon Strip */}
      <div className="ds-category-strip-wrap">
        <div className="ds-category-strip">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => selectCat(cat.key)}
                className={`ds-cat-btn ${active ? 'active' : ''}`}
              >
                <Icon size={21} strokeWidth={active ? 2.2 : 1.7} />
                <span>{cat.label}</span>
                {active && (
                  <motion.span
                    layoutId="catActiveLine"
                    className="ds-cat-btn-line"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <section className="ds-section" style={{ paddingTop: 32 }}>
        <div className="ds-section-header">
          <div>
            <h1 className="ds-section-h2" style={{ fontSize: 'clamp(24px, 3vw, 32px)' }}>
              كتالوج تجهيزات الزفاف
            </h1>
            <p className="ds-section-sub tabular-nums">
              عرض <strong>{filtered.length}</strong> منتج متاح للتأجير
            </p>
          </div>

          <div style={{ position: 'relative', width: 'min(100%, 340px)' }}>
            <Search
              size={17}
              color="#6a6a6a"
              style={{
                position: 'absolute',
                right: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              className="ds-input"
              style={{
                paddingRight: 40,
                paddingLeft: searchQuery ? 36 : 14,
                borderRadius: 'var(--r-full)',
                minHeight: 44,
              }}
              placeholder="ابحث باسم المنتج أو الوصف..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: 'var(--ab-muted)',
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="ds-products-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n}>
                <div className="ds-product-photo-box" style={{ background: 'var(--ab-surface-strong)' }} />
                <div style={{ height: 18, width: '65%', background: 'var(--ab-surface-strong)', borderRadius: 6 }} />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="ds-card" style={{ maxWidth: 480, margin: '32px auto', textAlign: 'center', padding: 40 }}>
            <h3 style={{ fontSize: 20, marginBottom: 8 }}>لا توجد منتجات مطابقة</h3>
            <p style={{ color: 'var(--ab-muted)', fontSize: 14, marginBottom: 20 }}>
              جرّب اختيار قسم آخر أو مسح كلمة البحث.
            </p>
            <button
              type="button"
              className="ds-btn-secondary"
              onClick={() => {
                setSelectedCategory('الكل');
                setSearchQuery('');
                setSearchParams({});
              }}
            >
              عرض جميع المنتجات
            </button>
          </div>
        ) : (
          <motion.div layout className="ds-products-grid">
            <AnimatePresence mode="popLayout">
              {filtered.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </div>
  );
}
