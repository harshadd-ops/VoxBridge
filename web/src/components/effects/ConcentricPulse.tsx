/**
 * Adapted from Amicro "Concentric Pulse" loader (MIT, Subhan-code/Amicro--Micro-transitions-).
 * Rings expand from a gaze target — used as the calibration / dwell indicator.
 * Pure CSS (transform + opacity), so the rings run on the compositor with no main-thread work.
 */
import React from 'react';

export const ConcentricPulse: React.FC<{ size?: number; color?: string; className?: string }> = ({
  size = 48,
  color = 'var(--orange)',
  className = '',
}) => (
  <span aria-hidden="true" className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="pulse-ring absolute inset-0 rounded-full border-2"
        style={{ borderColor: color, animationDelay: `${i * 0.6}s` }}
      />
    ))}
    <span className="relative h-2.5 w-2.5 rounded-full" style={{ background: color }} />
  </span>
);
