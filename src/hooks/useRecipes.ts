import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { buscarReceitas, sortearReceitas, temConsulta } from '../api/client';
import type { Consulta, Tipo } from '../api/types';

export const chavesReceitas = {
  todas: ['receitas'] as const,
  aleatorias: (tipo: Tipo, quantidade: number, sorteio: string | number) =>
    ['receitas', tipo, 'aleatorias', quantidade, sorteio] as const,
  busca: (tipo: Tipo, consulta: Consulta) => ['receitas', tipo, 'busca', consulta] as const,
};

// Receitas aleatórias sem repetição. `sorteio` muda a chave e força uma nova
// leva ("Me surpreenda"); a mesma chave reaproveita a leva atual.
export function useAleatorias(
  tipo: Tipo,
  { quantidade = 12, sorteio = 0, ativo = true }: { quantidade?: number; sorteio?: string | number; ativo?: boolean } = {},
) {
  return useQuery({
    queryKey: chavesReceitas.aleatorias(tipo, quantidade, sorteio),
    queryFn: ({ signal }) => sortearReceitas(tipo, quantidade, signal),
    enabled: ativo,
    staleTime: Infinity,
  });
}

// Deixa a consulta estável para a chave do cache (sem espaços sobrando, letra única).
export function normalizarConsulta(consulta: Consulta): Consulta {
  const termo = consulta.termo.trim();
  return {
    modo: consulta.modo,
    termo: consulta.modo === 'letra' ? (Array.from(termo)[0] ?? '').toLowerCase() : termo,
    ...(consulta.categoria ? { categoria: consulta.categoria } : {}),
    ...(consulta.grupo ? { grupo: consulta.grupo } : {}),
  };
}

// Busca + filtros na API inteira. Fica desligada quando não há nada para
// buscar; enquanto a próxima busca carrega, mantém os resultados anteriores.
export function useBuscaReceitas(tipo: Tipo, consulta: Consulta) {
  const estavel = normalizarConsulta(consulta);

  return useQuery({
    queryKey: chavesReceitas.busca(tipo, estavel),
    queryFn: ({ signal }) => buscarReceitas(tipo, estavel, signal),
    enabled: temConsulta(estavel),
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
}
