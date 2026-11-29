/**
 * Inspired by Componentry "Eye Tracking" (MIT, harshjdhv/componentry), rebuilt lean for Vakyam.
 * Two eyes with indigo irises and ember pupils. They follow a mouse cursor, or look at an explicit
 * `look` target (-1..1 on each axis) to show gaze selecting a keyboard quadrant. Blinks naturally.
 */
import React, { useEffect, useRef, useState } from 'react';
import { m, type MotionValue, useReducedMotion, useSpring } from 'motion/react';

interface GazeEyesProps {
  size?: number;
  look?: { x: number; y: number } | null;
  followCursor?: boolean;
  className?: string;
}

const Eye: React.FC<{ size: number; x: MotionValue<number>; y: MotionValue<number>; blink: boolean }> = ({
  size,
  x,
  y,
  blink,
}) => {
  const iris = size * 0.5;
  const h = size * 0.82;
  return (
    <m.span
      className="relative block overflow-hidden rounded-full"
      style={{
        width: size,
        height: h,
        background: 'radial-gradient(circle at 35% 30%, #ffffff 0%, #f4f7ff 60%, #e3e9fb 100%)',
        boxShadow:
          'inset 0 2px 8px rgba(33,33,145,0.18), inset 0 -1px 3px rgba(0,0,0,0.05), 0 6px 20px rgba(33,33,145,0.12)',
      }}
      animate={{ scaleY: blink ? 0.06 : 1 }}
      transition={{ duration: 0.09, ease: 'easeInOut' }}
    >
      <m.span
        className="absolute rounded-full"
        style={{
          width: iris,
          height: iris,
          left: size / 2 - iris / 2,
          top: h / 2 - iris / 2,
          x,
          y,
          background: 'radial-gradient(circle at 40% 40%, #a7c0f1 0%, #556adc 55%, #212191 100%)',
        }}
      >
        <span
          className="absolute rounded-full"
          style={{
            width: iris * 0.46,
            height: iris * 0.46,
            left: iris * 0.27,
            top: iris * 0.27,
            background: 'radial-gradient(circle, #ffb053 0%, #f9730c 45%, #1e2033 75%)',
          }}
        />
        <span
          className="absolute rounded-full bg-white/90"
          style={{ width: iris * 0.18, height: iris * 0.18, left: iris * 0.22, top: iris * 0.2 }}
        />
      </m.span>
    </m.span>
  );
};

export const GazeEyes: React.FC<GazeEyesProps> = ({ size = 56, look = null, followCursor = true, className = '' }) => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const spring = { stiffness: 260, damping: 24, mass: 0.5 };
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const [blink, setBlink] = useState(false);
  const range = size * 0.2;

  // An explicit gaze target wins over the cursor
  useEffect(() => {
    if (!look) return;
    x.set(look.x * range);
    y.set(look.y * range * 0.75);
  }, [look, range, x, y]);

  useEffect(() => {
    if (!followCursor || look || reduce) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 320);
      x.set((dx / d) * range * k);
      y.set((dy / d) * range * 0.75 * k);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [followCursor, look, reduce, range, x, y]);

  useEffect(() => {
    if (reduce) return;
    let timer = 0;
    const loop = () => {
      timer = window.setTimeout(() => {
        setBlink(true);
        window.setTimeout(() => setBlink(false), 140);
        loop();
      }, 3200 + Math.random() * 2200);
    };
    loop();
    return () => window.clearTimeout(timer);
  }, [reduce]);

  return (
    <span ref={ref} aria-hidden="true" className={`inline-flex items-center gap-[0.35em] ${className}`}>
      <Eye size={size} x={x} y={y} blink={blink} />
      <Eye size={size} x={x} y={y} blink={blink} />
    </span>
  );
};
