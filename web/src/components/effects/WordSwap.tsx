/**
 * Inspired by Componentry "Flipping Word Swap" (MIT, harshjdhv/componentry).
 * Cycles words with a 3D flip. Shows the first word statically under reduced motion.
 */
import React, { useEffect, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';

export const WordSwap: React.FC<{ words: string[]; interval?: number; className?: string }> = ({
  words,
  interval = 2200,
  className = '',
}) => {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [ticks, setTicks] = useState(0);
  const [paused, setPaused] = useState(false);
  const done = ticks >= words.length * 3;

  useEffect(() => {
    if (reduce || paused || done || words.length < 2) return;
    const id = window.setInterval(() => {
      setI((v) => (v + 1) % words.length);
      setTicks((n) => n + 1);
    }, interval);
    return () => window.clearInterval(id);
  }, [reduce, paused, done, words.length, interval]);

  return (
    <span
      className={`relative inline-flex [perspective:600px] ${className}`}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <span className="sr-only">{words.join(', ')}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span
          key={words[i]}
          aria-hidden="true"
          className="inline-block whitespace-nowrap"
          initial={{ rotateX: -90, opacity: 0, y: '0.3em' }}
          animate={{ rotateX: 0, opacity: 1, y: 0 }}
          exit={{ rotateX: 90, opacity: 0, y: '-0.3em' }}
          transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
          style={{ transformOrigin: '50% 50% -0.4em' }}
        >
          {words[i]}
        </m.span>
      </AnimatePresence>
    </span>
  );
};
