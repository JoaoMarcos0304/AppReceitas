import { useEffect, useState, type RefObject } from 'react';

// Vira true na primeira vez que o elemento chega perto da tela (e fica true).
// Sem IntersectionObserver, considera visível.
export function useNaTela(ref: RefObject<Element | null>, margem = '200px'): boolean {
  const semObserver = typeof IntersectionObserver === 'undefined';
  const [visto, setVisto] = useState(semObserver);

  useEffect(() => {
    const alvo = ref.current;
    if (visto || !alvo || semObserver) return;

    const observer = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          setVisto(true);
          observer.disconnect();
        }
      },
      { rootMargin: margem },
    );
    observer.observe(alvo);
    return () => observer.disconnect();
  }, [ref, margem, visto, semObserver]);

  return visto;
}
