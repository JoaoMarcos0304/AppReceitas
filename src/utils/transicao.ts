import type { Tipo } from '../api/types';

// layoutId compartilhado entre a foto do card e o hero de Detalhes.
export const idTransicaoFoto = (tipo: Tipo, id: string) => `foto:${tipo}:${id}`;
