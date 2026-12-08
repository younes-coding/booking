import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

export function LuxuryReveal({
  children,
  delay = 0,
  direction = 'up',
  className = '',
  style = {},
}) {
  const offsets = {
    up: { y: 32, x: 0 },
    down: { y: -32, x: 0 },
    left: { y: 0, x: 32 },
    right: { y: 0, x: -32 },
    none: { y: 0, x: 0 },
  };
  const offset = offsets[direction] || offsets.up;

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.48,
        delay: Math.min(delay, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}

export function OrnamentDivider({ className = '' }) {
  return (
    <div className={`lw-ornament ${className}`}>
      <motion.span
        className="lw-ornament-line"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      />
      <motion.svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        initial={{ scale: 0, rotate: -45 }}
        whileInView={{ scale: 1, rotate: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.2, type: 'spring' }}
      >
        <path
          d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
          fill="#C59B27"
        />
      </motion.svg>
      <motion.span
        className="lw-ornament-line"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      />
    </div>
  );
}

export function AnimatedCounter({ target, suffix = '', prefix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1400;
    const startTime = performance.now();
    let frame;

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {prefix}
      {value.toLocaleString('en-US')}
      {suffix}
    </span>
  );
}

export function GoldMotionButton({
  children,
  variant = 'gold',
  className = '',
  onClick,
  type = 'button',
  disabled = false,
  style = {},
}) {
  const baseClass = variant === 'outline' ? 'lw-btn-outline' : 'lw-btn-gold';
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { scale: 1.03, y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
      className={`${baseClass} ${className}`}
      style={style}
    >
      {children}
    </motion.button>
  );
}
