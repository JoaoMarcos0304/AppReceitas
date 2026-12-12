import { createContext, useContext } from 'react';
import type { Tipo } from '../api/types';

// Tipo do ambiente atual (ou o último visitado, em telas sem tipo como o Perfil).
export const TipoAtualContext = createContext<Tipo>('meals');

export function useTipoAtual(): Tipo {
  return useContext(TipoAtualContext);
}
