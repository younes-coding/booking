import React from 'react';
import { motion } from 'framer-motion';

const GOLD_MOTES = [
  { id: 1, size: 10, top: '16%', left: '12%', dur: 8, delay: 0 },
  { id: 2, size: 14, top: '28%', left: '84%', dur: 11, delay: 1 },
  { id: 3, size: 8, top: '52%', left: '18%', dur: 9, delay: 2 },
  { id: 4, size: 12, top: '68%', left: '78%', dur: 12, delay: 0.5 },
  { id: 5, size: 9, top: '82%', left: '30%', dur: 10, delay: 1.5 },
  { id: 6, size: 11, top: '38%', left: '54%', dur: 13, delay: 0.8 },
];

export default function AmbientBackground() {
  return (
    <div className="ambient-canvas" aria-hidden="true">
      <motion.div
        className="ambient-orb ambient-orb-1"
        animate={{ x: [0, 30, -20, 0], y: [0, 25, -15, 0], scale: [1, 1.08, 0.96, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="ambient-orb ambient-orb-2"
        animate={{ x: [0, -35, 25, 0], y: [0, -20, 30, 0], scale: [1, 0.94, 1.07, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="ambient-orb ambient-orb-3"
        animate={{ x: [0, 20, -25, 0], y: [0, -25, 18, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />

      {GOLD_MOTES.map((m) => (
        <motion.span
          key={m.id}
          className="gold-mote"
          style={{ width: m.size, height: m.size, top: m.top, left: m.left }}
          animate={{
            y: [0, -28, 0],
            opacity: [0.2, 0.75, 0.2],
            scale: [0.85, 1.3, 0.85],
          }}
          transition={{
            duration: m.dur,
            delay: m.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
