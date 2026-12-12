import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ReceitaResumo, Tipo } from '../api/types';
import { CHAVES, storageSeguro } from './storage';

export type Favorita = ReceitaResumo & { salvaEm: string };
export type Feita = ReceitaResumo & { feitaEm: string };
export type EmAndamento = ReceitaResumo & {
  ingredientesMarcados: number[]; // índices
  passosMarcados: number[];
  totalIngredientes: number;
  iniciadaEm: string;
};

export type ReceitasDoUsuario = {
  favoritas: Favorita[];
  feitas: Feita[];
  emAndamento: Record<string, EmAndamento>; // chave: `${tipo}:${id}`
};

export type EstadoReceitas = Record<string, ReceitasDoUsuario>; // chave: usuarioId

type Acoes = {
  // Favorita ou desfavorita. Devolve se ficou favorita.
  alternarFavorita: (usuarioId: string, receita: ReceitaResumo) => boolean;
  // Recoloca uma favorita removida na mesma posição ("Desfazer").
  restaurarFavorita: (usuarioId: string, favorita: Favorita, indice: number) => void;
  // Marca ou desmarca um ingrediente; cria o progresso se ainda não existe.
  alternarIngrediente: (usuarioId: string, receita: ReceitaResumo, indice: number, totalIngredientes: number) => void;
  // Marca ou desmarca um passo (opcional, só para acompanhar).
  alternarPasso: (usuarioId: string, receita: ReceitaResumo, indice: number, totalIngredientes: number) => void;
  limparProgresso: (usuarioId: string, tipo: Tipo, id: string) => void;
  // Salva em Feitas com a data (no topo) e limpa o progresso.
  finalizar: (usuarioId: string, receita: ReceitaResumo) => void;
};

export const chaveReceita = (tipo: Tipo, id: string) => `${tipo}:${id}`;

const VAZIO: ReceitasDoUsuario = Object.freeze({ favoritas: [], feitas: [], emAndamento: {} }) as ReceitasDoUsuario;

// Guarda só os campos do resumo, nunca a receita completa.
export function resumir(r: ReceitaResumo): ReceitaResumo {
  const resumo: ReceitaResumo = { id: r.id, tipo: r.tipo, nome: r.nome, foto: r.foto };
  if (r.categoria) resumo.categoria = r.categoria;
  if (r.pais) resumo.pais = r.pais;
  if (r.teorAlcoolico) resumo.teorAlcoolico = r.teorAlcoolico;
  return resumo;
}

const mesma = (a: ReceitaResumo, b: ReceitaResumo) => a.tipo === b.tipo && a.id === b.id;

function semChave<T>(registro: Record<string, T>, chave: string): Record<string, T> {
  if (!(chave in registro)) return registro;
  const copia = { ...registro };
  delete copia[chave];
  return copia;
}

const alternarIndice =(lista: number[], indice: number) =>
  lista.includes(indice) ? lista.filter((i) => i !== indice) : [...lista, indice].sort((a, b) => a - b);

export const useRecipesStore = create<{ receitas: EstadoReceitas } & Acoes>()(
  persist(
    (set, get) => {
      // Aplica uma mudança nos dados de um usuário.
      const mudar = (usuarioId: string, fn: (atual: ReceitasDoUsuario) => ReceitasDoUsuario) =>
        set((s) => ({ receitas: { ...s.receitas, [usuarioId]: fn(s.receitas[usuarioId] ?? VAZIO) } }));

      const mudarProgresso = (
        usuarioId: string,
        receita: ReceitaResumo,
        totalIngredientes: number,
        fn: (p: EmAndamento) => EmAndamento,
      ) =>
        mudar(usuarioId, (d) => {
          const chave = chaveReceita(receita.tipo, receita.id);
          const atual: EmAndamento = d.emAndamento[chave] ?? {
            ...resumir(receita),
            ingredientesMarcados: [],
            passosMarcados: [],
            totalIngredientes,
            iniciadaEm: new Date().toISOString(),
          };
          return { ...d, emAndamento: { ...d.emAndamento, [chave]: fn({ ...atual, totalIngredientes }) } };
        });

      return {
        receitas: {},

        alternarFavorita(usuarioId, receita) {
          const atual = get().receitas[usuarioId] ?? VAZIO;
          const jaEra = atual.favoritas.some((f) => mesma(f, receita));
          mudar(usuarioId, (d) => ({
            ...d,
            favoritas: jaEra
              ? d.favoritas.filter((f) => !mesma(f, receita))
              : [{ ...resumir(receita), salvaEm: new Date().toISOString() }, ...d.favoritas],
          }));
          return !jaEra;
        },

        restaurarFavorita(usuarioId, favorita, indice) {
          mudar(usuarioId, (d) => {
            if (d.favoritas.some((f) => mesma(f, favorita))) return d;
            const favoritas = [...d.favoritas];
            favoritas.splice(Math.min(Math.max(indice, 0), favoritas.length), 0, favorita);
            return { ...d, favoritas };
          });
        },

        alternarIngrediente(usuarioId, receita, indice, totalIngredientes) {
          mudarProgresso(usuarioId, receita, totalIngredientes, (p) => ({
            ...p,
            ingredientesMarcados: alternarIndice(p.ingredientesMarcados, indice),
          }));
        },

        alternarPasso(usuarioId, receita, indice, totalIngredientes) {
          mudarProgresso(usuarioId, receita, totalIngredientes, (p) => ({
            ...p,
            passosMarcados: alternarIndice(p.passosMarcados, indice),
          }));
        },

        limparProgresso(usuarioId, tipo, id) {
          mudar(usuarioId, (d) => ({ ...d, emAndamento: semChave(d.emAndamento, chaveReceita(tipo, id)) }));
        },

        finalizar(usuarioId, receita) {
          mudar(usuarioId, (d) => ({
            ...d,
            feitas: [
              { ...resumir(receita), feitaEm: new Date().toISOString() },
              ...d.feitas.filter((f) => !mesma(f, receita)),
            ],
            emAndamento: semChave(d.emAndamento, chaveReceita(receita.tipo, receita.id)),
          }));
        },
      };
    },
    {
      name: CHAVES.receitas,
      storage: storageSeguro,
      version: 1,
      partialize: ({ receitas }) => ({ receitas }),
    },
  ),
);

// ---------- Leitura ----------

// Dados de receitas de um usuário (vazio se ainda não tem nada ou não há usuário).
export function useReceitasDoUsuario(usuarioId: string | null | undefined): ReceitasDoUsuario {
  return useRecipesStore((s) => (usuarioId ? s.receitas[usuarioId] : undefined) ?? VAZIO);
}

export function ehFavorita(dados: ReceitasDoUsuario, tipo: Tipo, id: string): boolean {
  return dados.favoritas.some((f) => f.tipo === tipo && f.id === id);
}

export function progressoDe(dados: ReceitasDoUsuario, tipo: Tipo, id: string): EmAndamento | undefined {
  return dados.emAndamento[chaveReceita(tipo, id)];
}

export function feitaDe(dados: ReceitasDoUsuario, tipo: Tipo, id: string): Feita | undefined {
  return dados.feitas.find((f) => f.tipo === tipo && f.id === id);
}
