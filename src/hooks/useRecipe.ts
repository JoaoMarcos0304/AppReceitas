import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { buscarPorId } from '../api/client';
import type { Tipo } from '../api/types';

const UMA_HORA = 60 * 60 * 1000;

// Opções da query de detalhes, compartilhadas entre o hook e o prefetch.
export function receitaQuery(tipo: Tipo, id: string) {
  return queryOptions({
    queryKey: ['receita', tipo, id] as const,
    queryFn: ({ signal }) => buscarPorId(tipo, id, signal),
    staleTime: UMA_HORA,
  });
}

// Detalhes de uma receita. `data` é null quando o ID não existe.
export function useRecipe(tipo: Tipo, id: string | undefined) {
  return useQuery({ ...receitaQuery(tipo, id ?? ''), enabled: Boolean(id) });
}

// Prefetch dos detalhes ao passar o mouse ou focar um card.
export function usePrefetchReceita() {
  const queryClient = useQueryClient();
  return useCallback(
    (tipo: Tipo, id: string) => {
      void queryClient.prefetchQuery(receitaQuery(tipo, id));
    },
    [queryClient],
  );
}
