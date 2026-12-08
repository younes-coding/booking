import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { resolveImageUrl } from '../utils/api';

export default function ProductCard({ product, index = 0 }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.07, 0.35), ease: [0.22, 1, 0.36, 1] }}
      className="lw-product-card"
    >
      <div className="lw-product-img-wrap">
        <img
          src={resolveImageUrl(product.image)}
          alt={product.name}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.src = './images/table.jfif';
          }}
        />
        <span className="lw-price-badge">{Number(product.price).toLocaleString()} DA</span>
        {product.category && <span className="lw-cat-badge">{product.category}</span>}
      </div>

      <div className="lw-product-body">
        <h3>{product.name}</h3>
        <p>{product.description}</p>

        <div className="lw-product-footer">
          <span className="lw-per-event">لكل حفل</span>
          <Link to={`/product/${product.id}`} className="lw-detail-link">
            <span>عرض التفاصيل</span>
            <ArrowLeft size={15} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
