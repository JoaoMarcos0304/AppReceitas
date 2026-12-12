import { useEffect } from 'react';

// Título da aba: "Margarita · mesa.". Sem título, só "mesa.".
export function useTituloDaPagina(titulo?: string | null) {
  useEffect(() => {
    document.title = titulo ? `${titulo} · mesa.` : 'mesa.';
  }, [titulo]);
}
