import React from 'react';

interface IrisMarkProps {
  size?: number;
  className?: string;
  ariaLabel?: string;
}

/**
 * Vakyam app mark, traced from the Android launcher icon: an eye with a cut-out catch-light,
 * wrapped in broken concentric rings. Drawn in currentColor so it adapts to any surface.
 */
type Ring = { r: number; w: number; arcs: [number, number][] };

const RINGS: Ring[] = [
  { r: 120, w: 12, arcs: [[48, 132.5], [138, 312], [317.6, 402.2]] },
  { r: 143, w: 11.5, arcs: [[47.6, 133], [137.6, 222.5], [227.6, 312.5], [317, 402.5]] },
  { r: 167, w: 12, arcs: [[137.2, 180.2], [316.8, 360]] },
  { r: 179, w: 12.8, arcs: [[47, 133.4]] },
];

const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(256 + r * Math.cos(a)).toFixed(2)} ${(256 + r * Math.sin(a)).toFixed(2)}`;
};

const ARC_PATHS = RINGS.flatMap(({ r, w, arcs }) =>
  arcs.map(([from, to]) => ({
    w,
    d: `M${pt(r, from)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${pt(r, to)}`,
  })),
);

// Pupil disc with the catch-light punched out (even-odd).
const PUPIL = 'M188 256a68 68 0 1 0 136 0a68 68 0 1 0 -136 0ZM263 228a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z';

export const IrisMark: React.FC<IrisMarkProps> = ({ size = 28, className = '', ariaLabel }) => (
  <svg
    width={size}
    height={size}
    viewBox="62 62 388 388"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role={ariaLabel ? 'img' : undefined}
    aria-label={ariaLabel}
    aria-hidden={ariaLabel ? undefined : 'true'}
  >
    <g stroke="currentColor">
      <circle cx="256" cy="256" r="188.5" strokeWidth="7" />
      {ARC_PATHS.map((p) => (
        <path key={p.d} d={p.d} strokeWidth={p.w} />
      ))}
    </g>
    <path d={PUPIL} fill="currentColor" fillRule="evenodd" />
  </svg>
);

interface FourBoxIconProps {
  size?: number;
  className?: string;
  activeQuadrant?: 1 | 2 | 3 | 4;
}

/** 2x2 grid glyph representing the 4-Box Eye Keyboard. */
export const FourBoxMotif: React.FC<FourBoxIconProps> = ({
  size = 24,
  className = '',
  activeQuadrant = 1,
}) => {
  const boxes = [
    { q: 1, x: 3, y: 3 },
    { q: 2, x: 15, y: 3 },
    { q: 3, x: 3, y: 15 },
    { q: 4, x: 15, y: 15 },
  ] as const;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {boxes.map((b) => {
        const isActive = b.q === activeQuadrant;
        return (
          <rect
            key={b.q}
            x={b.x}
            y={b.y}
            width="10"
            height="10"
            rx="3"
            fill={isActive ? 'var(--orange)' : 'currentColor'}
            fillOpacity={isActive ? 1 : 0.18}
          />
        );
      })}
    </svg>
  );
};
