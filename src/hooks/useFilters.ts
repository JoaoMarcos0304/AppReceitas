import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation, useSearchParams } from 'react-router';
import { listarCategorias, listarGrupos } from '../api/client';
import type { Consulta, ModoBusca, Tipo } from '../api/types';

// Categorias para os chips e o FilterSheet. Nunca ficam velhas.
export function useCategorias(tipo: Tipo) {
  return useQuery({
    queryKey: ['opcoes', tipo, 'categorias'] as const,
    queryFn: ({ signal }) => listarCategorias(tipo, signal),
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

// Países (Cozinha) ou teores alcoólicos (Bar). Nunca ficam velhos.
export function useGrupos(tipo: Tipo) {
  return useQuery({
    queryKey: ['opcoes', tipo, 'grupos'] as const,
    queryFn: ({ signal }) => listarGrupos(tipo, signal),
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

// ---------- Estado da Home na URL ----------

const MODOS: readonly ModoBusca[] = ['nome', 'ingrediente', 'letra', 'id'];

// Nome do parâmetro do filtro de grupo na URL.
const PARAM_GRUPO: Record<Tipo, string> = { meals: 'pais', drinks: 'teor' };

type EstadoHistorico = { sorteio?: string } | null;

// Busca e filtros vivem na query string (?q=chicken&modo=ingrediente&categoria=…),
// então dá para compartilhar e voltar sem perder o estado.
// `sorteio` identifica a leva de aleatórias: fica no state da entrada do
// histórico. Voltar de Detalhes reencontra a mesma leva; uma visita nova
// à Home (entrada nova) sorteia outra.
export function useConsultaDaUrl(tipo: Tipo) {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const sorteio = (location.state as EstadoHistorico)?.sorteio ?? location.key;

  const modoUrl = params.get('modo') as ModoBusca | null;
  const consulta = useMemo<Consulta>(
    () => ({
      modo: modoUrl && MODOS.includes(modoUrl) ? modoUrl : 'nome',
      termo: params.get('q') ?? '',
      categoria: params.get('categoria') || undefined,
      grupo: params.get(PARAM_GRUPO[tipo]) || undefined,
    }),
    [params, modoUrl, tipo],
  );

  // Muda partes da consulta. `undefined` ou '' remove o parâmetro.
  const definir = useCallback(
    (mudancas: Partial<Consulta>) => {
      setParams(
        (atual) => {
          const proximo = new URLSearchParams(atual);
          const aplicar = (chave: string, valor: string | undefined) => {
            if (valor) proximo.set(chave, valor);
            else proximo.delete(chave);
          };
          if ('termo' in mudancas) aplicar('q', mudancas.termo);
          if ('modo' in mudancas) aplicar('modo', mudancas.modo === 'nome' ? undefined : mudancas.modo);
          if ('categoria' in mudancas) aplicar('categoria', mudancas.categoria);
          if ('grupo' in mudancas) aplicar(PARAM_GRUPO[tipo], mudancas.grupo);
          return proximo;
        },
        { replace: true, state: { sorteio }, preventScrollReset: true },
      );
    },
    [setParams, sorteio, tipo],
  );

  // Limpa busca e filtros (mantém o modo escolhido).
  const limpar = useCallback(
    () => definir({ termo: undefined, categoria: undefined, grupo: undefined }),
    [definir],
  );

  // "Me surpreenda": nova leva de aleatórias.
  const novoSorteio = useCallback(() => {
    setParams((atual) => atual, { replace: true, state: { sorteio: crypto.randomUUID() }, preventScrollReset: true });
  }, [setParams]);

  const filtrosAtivos = Number(Boolean(consulta.categoria)) + Number(Boolean(consulta.grupo));

  return { consulta, definir, limpar, sorteio, novoSorteio, filtrosAtivos };
}
