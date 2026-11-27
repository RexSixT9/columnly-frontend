import * as React from 'react';

const MOBILE_BREAKPOINT = 768;
const getQuery = () =>
  window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(
    () => typeof window !== 'undefined' && getQuery().matches,
  );

  React.useEffect(() => {
    const mql = getQuery();
    const onChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);

    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}
