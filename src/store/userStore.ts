import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ehUrlDeAvatarValida } from '../utils/avatar';
import { hashSenha } from '../utils/hash';
import { CHAVES, storageSeguro } from './storage';

export type Usuario = {
  id: string; // crypto.randomUUID()
  nome: string;
  senhaHash: string; // SHA-256 via crypto.subtle
  avatar?: string; // URL http(s) de uma imagem colada pelo usuário
  criadoEm: string; // ISO
};

export type EstadoUsuarios = { usuarios: Usuario[]; logadoId: string | null };

export type ResultadoEntrar = { ok: true; usuario: Usuario; criado: boolean } | { ok: false; erro: 'senha-incorreta' };

export type DadosPerfil = {
  nome?: string;
  // null remove a foto (volta para a inicial).
  avatar?: string | null;
  novaSenha?: string;
  // Obrigatória para trocar nome ou senha.
  senhaAtual?: string;
};

export type ResultadoPerfil = { ok: true } | { ok: false; erro: 'senha-incorreta' | 'nome-em-uso' | 'sem-usuario' };

type Acoes = {
  // Se o nome já existe, confere a senha; se não existe, cria o perfil.
  entrar: (nome: string, senha: string) => Promise<ResultadoEntrar>;
  // Limpa só o logadoId; perfis e receitas continuam salvos.
  sair: () => void;
  atualizarPerfil: (dados: DadosPerfil) => Promise<ResultadoPerfil>;
};

// Nomes comparados sem diferenciar maiúsculas e espaços nas pontas.
export function mesmoNome(a: string, b: string): boolean {
  return a.trim().localeCompare(b.trim(), 'pt-BR', { sensitivity: 'accent' }) === 0;
}

export const useUserStore = create<EstadoUsuarios & Acoes>()(
  persist(
    (set, get) => ({
      usuarios: [],
      logadoId: null,

      async entrar(nome, senha) {
        const nomeLimpo = nome.trim();
        const senhaHash = await hashSenha(senha);
        const existente = get().usuarios.find((u) => mesmoNome(u.nome, nomeLimpo));

        if (existente) {
          if (existente.senhaHash !== senhaHash) return { ok: false, erro: 'senha-incorreta' };
          set({ logadoId: existente.id });
          return { ok: true, usuario: existente, criado: false };
        }

        const usuario: Usuario = {
          id: crypto.randomUUID(),
          nome: nomeLimpo,
          senhaHash,
          criadoEm: new Date().toISOString(),
        };
        set((s) => ({ usuarios: [...s.usuarios, usuario], logadoId: usuario.id }));
        return { ok: true, usuario, criado: true };
      },

      sair() {
        set({ logadoId: null });
      },

      async atualizarPerfil({ nome, avatar, novaSenha, senhaAtual }) {
        const { usuarios, logadoId } = get();
        const atual = usuarios.find((u) => u.id === logadoId);
        if (!atual) return { ok: false, erro: 'sem-usuario' };

        const nomeNovo = nome?.trim();
        const trocaNome = Boolean(nomeNovo && nomeNovo !== atual.nome);
        const trocaSenha = Boolean(novaSenha);

        if (trocaNome || trocaSenha) {
          if (!senhaAtual || (await hashSenha(senhaAtual)) !== atual.senhaHash) {
            return { ok: false, erro: 'senha-incorreta' };
          }
        }
        if (trocaNome && usuarios.some((u) => u.id !== atual.id && mesmoNome(u.nome, nomeNovo!))) {
          return { ok: false, erro: 'nome-em-uso' };
        }

        const atualizado: Usuario = { ...atual };
        if (trocaNome) atualizado.nome = nomeNovo!;
        if (trocaSenha) atualizado.senhaHash = await hashSenha(novaSenha!);
        if (avatar === null || avatar === '') delete atualizado.avatar;
        else if (avatar !== undefined && ehUrlDeAvatarValida(avatar)) atualizado.avatar = avatar.trim();

        set((s) => ({ usuarios: s.usuarios.map((u) => (u.id === atual.id ? atualizado : u)) }));
        return { ok: true };
      },
    }),
    {
      name: CHAVES.usuarios,
      storage: storageSeguro,
      version: 1,
      partialize: ({ usuarios, logadoId }) => ({ usuarios, logadoId }),
    },
  ),
);

// Usuário logado, ou null.
export function useUsuarioLogado(): Usuario | null {
  return useUserStore((s) => s.usuarios.find((u) => u.id === s.logadoId) ?? null);
}
