import type React from 'react';

/** Feeds the cursor position to `.spotlight` (radial highlight that follows the pointer). */
export function trackSpotlight(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--gx', `${e.clientX - rect.left}px`);
  el.style.setProperty('--gy', `${e.clientY - rect.top}px`);
}
