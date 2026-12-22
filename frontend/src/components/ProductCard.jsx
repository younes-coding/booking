import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Heart, ArrowLeft } from 'lucide-react';
import { resolveImageUrl } from '../utils/api';

export default function ProductCard({ product, index = 0 }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.04, 0.2) }}
      style={{ minWidth: 0, height: '100%' }}
    >
      <Link to={`/product/${product.id}`} className="ds-product-card">
        <div className="ds-product-photo-box">
          <img
            src={resolveImageUrl(product.image)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.src = './images/table.jfif';
            }}
          />
          {product.featured === 1 && (
            <span className="ds-guest-badge">مفضل الضيوف</span>
          )}
          <span className="ds-heart-btn" aria-hidden="true">
            <Heart size={14} strokeWidth={2.2} />
          </span>
        </div>

        <div className="ds-product-meta">
          <div className="ds-product-top-row">
            <h3 className="ds-product-title">{product.name}</h3>
            <span className="ds-product-rating tabular-nums">
              <Star size={12.5} fill="#222222" color="#222222" />
              4.95
            </span>
          </div>

          <p className="ds-product-desc">
            {product.category} · {product.description}
          </p>

          <div className="ds-product-price-row">
            <div className="tabular-nums">
              <strong>{Number(product.price).toLocaleString()} DA</strong>{' '}
              <span>/ للحفل</span>
            </div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                color: 'var(--ab-primary)',
                fontWeight: 700,
                fontSize: 12.5,
              }}
            >
              التفاصيل <ArrowLeft size={13} />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
