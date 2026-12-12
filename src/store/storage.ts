import { createJSONStorage, type StateStorage } from 'zustand/middleware';

// Chaves versionadas do localStorage.
export const CHAVES = {
  usuarios: 'mesa:v1:usuarios',
  receitas: 'mesa:v1:receitas',
} as const;

// localStorage com try/catch em todo acesso: em navegação privada ou com a
// cota cheia, o app segue funcionando (só não salva).
const localStorageSeguro: StateStorage = {
  getItem(chave) {
    try {
      return window.localStorage.getItem(chave);
    } catch {
      return null;
    }
  },
  setItem(chave, valor) {
    try {
      window.localStorage.setItem(chave, valor);
    } catch {
      // cota cheia ou storage bloqueado: ignora
    }
  },
  removeItem(chave) {
    try {
      window.localStorage.removeItem(chave);
    } catch {
      // storage bloqueado: ignora
    }
  },
};

export const storageSeguro = createJSONStorage(() => localStorageSeguro);
