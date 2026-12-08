import React from 'react';
import { motion } from 'framer-motion';
import { useIsMobile } from '../utils/useIsMobile';

const GOLD_MOTES = [
  { id: 1, size: 10, top: '16%', left: '12%', dur: 8, delay: 0 },
  { id: 2, size: 14, top: '28%', left: '84%', dur: 11, delay: 1 },
  { id: 3, size: 8, top: '52%', left: '18%', dur: 9, delay: 2 },
  { id: 4, size: 12, top: '68%', left: '78%', dur: 12, delay: 0.5 },
];

export default function AmbientBackground() {
  const isMobile = useIsMobile();

  return (
    <div className="ambient-canvas" aria-hidden="true">
      <div className="ambient-orb ambient-orb-1" />
      <div className="ambient-orb ambient-orb-2" />

      {!isMobile && (
        <>
          <div className="ambient-orb ambient-orb-3" />
          {GOLD_MOTES.map((m) => (
            <motion.span
              key={m.id}
              className="gold-mote"
              style={{ width: m.size, height: m.size, top: m.top, left: m.left }}
              animate={{
                y: [0, -24, 0],
                opacity: [0.22, 0.7, 0.22],
              }}
              transition={{
                duration: m.dur,
                delay: m.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}
