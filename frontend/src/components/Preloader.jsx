import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader({ visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="luxury-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
        >
          <div className="preloader-ring-wrap">
            <motion.div
              className="preloader-ring"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }}
            />
            <motion.svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="url(#preloaderGold)"
              initial={{ scale: 0.85 }}
              animate={{ scale: [0.9, 1.08, 0.9] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
            >
              <defs>
                <linearGradient id="preloaderGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#A67C18" />
                  <stop offset="50%" stopColor="#DFC063" />
                  <stop offset="100%" stopColor="#C59B27" />
                </linearGradient>
              </defs>
              <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
            </motion.svg>
          </div>
          <motion.div
            className="preloader-brand"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Luxury Wedding
          </motion.div>
          <motion.div
            className="preloader-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            نجعل الأحلام حقيقة
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
