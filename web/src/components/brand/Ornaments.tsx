import React from 'react';

/** Symmetric kolam-curl divider: mirrored spirals with hairlines running to each edge. */
export const KolamDivider: React.FC<{ className?: string }> = ({ className = '' }) => {
  const curl = 'M0 0c-7 0-11-4.2-11-8.6 0-3.6 2.8-6 6-6 2.7 0 4.6 1.9 4.6 4.3 0 2-1.5 3.4-3.4 3.4-1.4 0-2.4-1-2.4-2.2';
  return (
    <svg
      viewBox="0 0 228 35"
      className={`h-6 w-auto md:h-7 ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeLinecap="round" strokeWidth="1.4">
        <path d="M2 17.5h82" strokeWidth="0.9" />
        <path d="M144 17.5h82" strokeWidth="0.9" />
        <path d={curl} transform="translate(114 22)" />
        <path d={curl} transform="translate(114 22) scale(-1 1)" />
        <path d={curl} transform="translate(114 13) scale(1 -1)" />
        <path d={curl} transform="translate(114 13) scale(-1 -1)" />
        <path d="M96 17.5c-3-3.4-6.6-4.8-10.5-4.2M96 17.5c-3 3.4-6.6 4.8-10.5 4.2" />
        <path d="M132 17.5c3-3.4 6.6-4.8 10.5-4.2M132 17.5c3 3.4 6.6 4.8 10.5 4.2" />
      </g>
      <circle cx="114" cy="17.5" r="1.8" fill="currentColor" />
    </svg>
  );
};

/**
 * Botanical corner motifs, after Sarvam's model glyphs: one smooth gradient-filled shape,
 * lit from below by a contrasting inner glow. Never outlined, never stacked from parts.
 */
type MotifSpec = { lobes: number; inner: number; power: number; turn: number; from: string; to: string; glow: string };

const MOTIFS: MotifSpec[] = [
  { lobes: 8, inner: 0.84, power: 0.5, turn: 22.5, from: '#E8EFFC', to: '#81A0E9', glow: '#FEB12B' }, // indigo cushion
  { lobes: 5, inner: 0.7, power: 0.5, turn: -90, from: '#F7B489', to: '#EFABC5', glow: '#E6651B' }, // ember bloom
  { lobes: 6, inner: 0.74, power: 0.5, turn: 0, from: '#FCEAF0', to: '#EA669F', glow: '#556ADC' }, // rose
  { lobes: 4, inner: 0.64, power: 0.55, turn: 45, from: '#F4F7FF', to: '#A5BBFC', glow: '#F9730C' }, // sky quatrefoil
  { lobes: 3, inner: 0.7, power: 0.5, turn: -90, from: '#FFF2CC', to: '#FEB12B', glow: '#E6651B' }, // saffron trefoil
];

const SIZE = 125;
const C = SIZE / 2;
const R = 50;

const MOTIF_PATHS = MOTIFS.map(({ lobes, inner, power, turn }) => {
  const steps = 240;
  const pts: string[] = [];
  for (let k = 0; k < steps; k++) {
    const a = (k / steps) * Math.PI * 2;
    const r = R * (inner + (1 - inner) * Math.pow((1 + Math.cos(lobes * a)) / 2, power));
    const t = a + (turn * Math.PI) / 180;
    pts.push(`${(C + r * Math.cos(t)).toFixed(2)} ${(C + r * Math.sin(t)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
});

export const Motif: React.FC<{ variant?: number; className?: string }> = ({ variant = 0, className = '' }) => {
  const uid = React.useId().replace(/:/g, '');
  const i = ((variant % MOTIFS.length) + MOTIFS.length) % MOTIFS.length;
  const m = MOTIFS[i];
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`mg-${uid}`} x1="0" y1={C - R} x2="0" y2={C + R} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={m.from} />
          <stop offset="1" stopColor={m.to} />
        </linearGradient>
        <filter id={`mi-${uid}`} x="-10%" y="-20%" width="120%" height="130%" colorInterpolationFilters="sRGB">
          <feOffset dx="0.94" dy="-9.4" in="SourceAlpha" />
          <feGaussianBlur stdDeviation="6.5" result="b" />
          <feComposite in="b" in2="SourceAlpha" operator="arithmetic" k2="-1" k3="1" result="inner" />
          <feFlood floodColor={m.glow} floodOpacity="0.72" />
          <feComposite in2="inner" operator="in" />
          <feComposite in2="SourceGraphic" operator="over" />
        </filter>
      </defs>
      <path d={MOTIF_PATHS[i]} fill={`url(#mg-${uid})`} filter={`url(#mi-${uid})`} />
    </svg>
  );
};

/** Sarvam placement: top-right corner, hidden until the card is hovered (desktop only). */
export const CornerMotif: React.FC<{ variant?: number; featured?: boolean; className?: string }> = ({
  variant = 0,
  featured = false,
  className = '',
}) => (
  <Motif
    variant={variant}
    className={`pointer-events-none absolute -top-8 -right-8 hidden h-28 w-28 select-none transition-[opacity,transform] duration-500 ease-out lg:block ${
      featured
        ? 'scale-100 rotate-12 opacity-100'
        : 'scale-75 rotate-45 opacity-0 group-hover:scale-100 group-hover:rotate-0 group-hover:opacity-100'
    } ${className}`}
  />
);

/** Line-art mandala: concentric rings of petal outlines, drawn as hairlines. */
export const Mandala: React.FC<{ className?: string }> = ({ className = '' }) => {
  const rings = [
    { count: 12, r: 70, rx: 12, ry: 30 },
    { count: 18, r: 130, rx: 14, ry: 38 },
    { count: 24, r: 200, rx: 16, ry: 46 },
    { count: 36, r: 280, rx: 15, ry: 50 },
    { count: 48, r: 360, rx: 14, ry: 52 },
  ];
  return (
    <svg viewBox="-450 -450 900 900" className={className} fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="0.72">
        {[40, 100, 165, 240, 320, 410].map((r) => (
          <circle key={r} r={r} />
        ))}
        {rings.map((ring) =>
          Array.from({ length: ring.count }).map((_, i) => (
            <ellipse
              key={`${ring.r}-${i}`}
              cx="0"
              cy={-ring.r}
              rx={ring.rx}
              ry={ring.ry}
              transform={`rotate(${(360 / ring.count) * i})`}
            />
          )),
        )}
      </g>
    </svg>
  );
};
