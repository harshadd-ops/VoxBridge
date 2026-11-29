import { useEffect, useState } from 'react';

/** Live boolean for a CSS media query, updated when the viewport crosses it. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}

/** Below Tailwind's `md` breakpoint (768px). */
export const useIsNarrow = () => useMediaQuery('(max-width: 767px)');
