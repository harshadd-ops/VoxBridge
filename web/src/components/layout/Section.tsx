import React from 'react';
import { MaskHeadline, Reveal } from '@/motion/primitives';

interface SectionProps {
  id: string;
  labelledBy: string;
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
}

/** One continuous editorial canvas; sections are separated by rhythm (96px → 176px), not colour. */
export const Section: React.FC<SectionProps> = ({
  id,
  labelledBy,
  children,
  className = '',
  containerClassName = '',
}) => (
  <section id={id} aria-labelledby={labelledBy} className={`relative w-full ${className}`}>
    <div className={`container-x relative py-12 md:py-[88px] ${containerClassName}`}>{children}</div>
  </section>
);

/** Uppercase eyebrow framed by two radial hairlines. */
export const Eyebrow: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div className={`mx-auto inline-flex w-fit flex-col items-center gap-2 ${className}`}>
    <span className="eyebrow-rule" aria-hidden="true" />
    <span className="t-eyebrow px-4">{children}</span>
    <span className="eyebrow-rule" aria-hidden="true" />
  </div>
);

interface SectionHeaderProps {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'start';
  className?: string;
}

/** Eyebrow, serif headline (masked word rise) and lead paragraph. */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  id,
  eyebrow,
  title,
  subtitle,
  align = 'center',
  className = '',
}) => {
  const center = align === 'center';
  return (
    <header className={`${center ? 'mx-auto flex max-w-3xl flex-col items-center text-center' : 'max-w-3xl'} ${className}`}>
      {eyebrow && <Eyebrow className={center ? '' : 'mx-0'}>{eyebrow}</Eyebrow>}
      <MaskHeadline id={id} text={title} className="t-h2 mt-6 text-ink" />
      {subtitle && (
        <Reveal delay={0.15}>
          <p className={`t-lead mt-4 ${center ? 'mx-auto max-w-[42rem]' : 'max-w-[42rem]'}`}>{subtitle}</p>
        </Reveal>
      )}
    </header>
  );
};

/** Joins the three-part bilingual headline strings into a single plain sentence. */
export const joinTitle = (a: string, b: string, c: string) => `${a}${b}${c}`;
