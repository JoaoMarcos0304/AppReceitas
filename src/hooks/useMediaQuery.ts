import { useCallback, useSyncExternalStore } from 'react';

// true enquanto a media query casar. Sem matchMedia (testes), devolve false.
export function useMediaQuery(query: string): boolean {
  const assinar = useCallback(
    (avisar: () => void) => {
      if (typeof window.matchMedia !== 'function') return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener('change', avisar);
      return () => mql.removeEventListener('change', avisar);
    },
    [query],
  );

  return useSyncExternalStore(
    assinar,
    () => (typeof window.matchMedia === 'function' ? window.matchMedia(query).matches : false),
    () => false,
  );
}
