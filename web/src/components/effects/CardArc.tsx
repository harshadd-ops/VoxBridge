/**
 * Adapted from Amicro "ARC (5 Cards)" (MIT, Subhan-code/Amicro--Micro-transitions-).
 * Generalised to N cards: stacked at rest, fanned into a curved arc when scrolled into view or hovered.
 * Rotation and offset follow a parabola around the centre card on a spring.
 */
import React, { useState } from 'react';
import { m, useReducedMotion } from 'motion/react';

interface CardArcProps {
  items: React.ReactNode[];
  angle?: number;
  gap?: number;
  yOffset?: number;
  className?: string;
  cardClassName?: string;
}

export const CardArc: React.FC<CardArcProps> = ({
  items,
  angle = 26,
  gap = 150,
  yOffset = 26,
  className = '',
  cardClassName = '',
}) => {
  const reduce = useReducedMotion();
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const center = (items.length - 1) / 2;
  const intensity = reduce ? 1 : hovered ? 1.12 : inView ? 1 : 0;

  return (
    <m.div
      onViewportEnter={() => setInView(true)}
      viewport={{ once: true, amount: 0.5 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className={`relative flex items-end justify-center ${className}`}
    >
      {items.map((item, i) => {
        const dist = i - center;
        const norm = center === 0 ? 0 : dist / center;
        return (
          <m.div
            key={i}
            className={`absolute bottom-0 ${cardClassName}`}
            style={{ zIndex: 10 - Math.abs(Math.round(dist)), originX: 0.5, originY: 1 }}
            animate={{
              rotate: norm * angle * intensity,
              x: norm * gap * intensity,
              y: (norm * norm * yOffset - (1 - norm * norm) * yOffset * 0.4) * intensity,
              scale: dist === 0 ? 1 + 0.04 * intensity : 1,
            }}
            transition={{ type: 'spring', bounce: 0, duration: 0.7, delay: Math.abs(dist) * 0.05 }}
          >
            {item}
          </m.div>
        );
      })}
    </m.div>
  );
};
