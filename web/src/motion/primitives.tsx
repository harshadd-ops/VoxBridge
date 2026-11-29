import React from 'react';
import { m, type Variants } from 'motion/react';

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 1, y: 0 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } },
};

/** Gentle motion container that never hides content at opacity: 0 before scroll. */
export const Reveal: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: 'div' | 'li' | 'header';
}> = ({ children, className, delay = 0, as = 'div' }) => {
  const Comp = m[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0.99, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: EASE_OUT }}
    >
      {children}
    </Comp>
  );
};

/** Container for card groups — immediately visible so below-the-fold cards never blank out. */
export const RevealGroup: React.FC<{ children: React.ReactNode; className?: string; stagger?: number }> = ({
  children,
  className,
  stagger = 0.06,
}) => (
  <m.div
    className={className}
    initial="hidden"
    animate="show"
    variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
  >
    {children}
  </m.div>
);

export const RevealItem: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <m.div className={className} variants={fadeUp}>
    {children}
  </m.div>
);

/** Display headline rendered immediately without hiding words off-screen before scroll. */
export const MaskHeadline: React.FC<{
  text: string;
  className?: string;
  id?: string;
  as?: 'h1' | 'h2';
  delay?: number;
}> = ({ text, className, id, as = 'h2', delay = 0 }) => {
  const Tag = m[as];
  const words = text.split(' ');
  return (
    <Tag
      key={text}
      id={id}
      className={className}
      aria-label={text}
      initial={{ opacity: 0.99, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: EASE_OUT }}
    >
      {words.map((word, i) => (
        <React.Fragment key={`${word}-${i}`}>
          <span aria-hidden="true" className="inline-block">
            {word}
          </span>
          {i < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  );
};
