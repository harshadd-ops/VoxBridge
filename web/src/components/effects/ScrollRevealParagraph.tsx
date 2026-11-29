/**
 * Adapted from Smooth UI "Scroll Reveal Paragraph" (MIT, educlopez/smoothui).
 * Words brighten one by one as the paragraph scrolls through the viewport.
 */
import React, { useRef } from 'react';
import { m, type MotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';

const Word: React.FC<{ children: string; progress: MotionValue<number>; range: [number, number] }> = ({
  children,
  progress,
  range,
}) => {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <>
      <m.span style={{ opacity }}>{children}</m.span>{' '}
    </>
  );
};

export const ScrollRevealParagraph: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'start 0.35'] });
  const words = text.split(' ');

  if (reduce) return <p className={className}>{text}</p>;

  return (
    <p ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <Word key={`${word}-${i}`} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {word}
          </Word>
        ))}
      </span>
    </p>
  );
};
