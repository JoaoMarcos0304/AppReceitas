import type { Tipo } from '../api/types';

export type Ambiente = 'cozinha' | 'bar';

export const TIPOS: readonly Tipo[] = ['meals', 'drinks'];

export const AMBIENTE_POR_TIPO: Record<Tipo, Ambiente> = {
  meals: 'cozinha',
  drinks: 'bar',
};

// Lê o tipo a partir do primeiro segmento da rota (`/meals…` ou `/drinks…`).
export function tipoDaRota(pathname: string): Tipo | null {
  const segmento = pathname.split('/')[1];
  return segmento === 'meals' || segmento === 'drinks' ? segmento : null;
}
