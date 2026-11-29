/**
 * Adapted from Magic UI "Border Beam" (MIT, magicuidesign/magicui).
 * A short ember→periwinkle beam travels around the card border, starting only once the card is in view.
 * Hidden under reduced motion.
 */
import React from 'react';
import { m, useReducedMotion } from 'motion/react';

export const BorderBeam: React.FC<{ size?: number; duration?: number; width?: number }> = ({
  size = 120,
  duration = 8,
  width = 1.5,
}) => {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit]"
      style={{
        padding: width,
        WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
        mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
      }}
    >
      <m.div
        className="absolute aspect-square"
        style={{
          width: size,
          offsetPath: `rect(0 auto auto 0 round ${size}px)`,
          background: 'linear-gradient(to left, var(--orange), var(--peri), transparent)',
        }}
        initial={{ offsetDistance: '0%' }}
        whileInView={{ offsetDistance: ['0%', '100%'] }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ repeat: 3, ease: 'linear', duration }}
      />
    </div>
  );
};
