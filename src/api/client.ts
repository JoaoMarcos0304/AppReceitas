import {
  APIS,
  normalizarOpcoes,
  normalizarReceitas,
  normalizarResumos,
} from './normalize';
import type { Consulta, Receita, ReceitaResumo, Tipo } from './types';

export class ApiErro extends Error {
  readonly status?: number;

  constructor(mensagem: string, status?: number) {
    super(mensagem);
    this.name = 'ApiErro';
    this.status = status;
  }
}

// GET na API do tipo. Devolve o JSON cru (ou null se vier vazio ou inválido);
// quem chama sempre passa o resultado por normalize.ts.
async function pedir(
  tipo: Tipo,
  caminho: string,
  params: Record<string, string> = {},
  signal?: AbortSignal,
): Promise<unknown> {
  const url = new URL(caminho, APIS[tipo].base);
  for (const [chave, valor] of Object.entries(params)) url.searchParams.set(chave, valor);

  const resposta = await fetch(url, { signal });
  if (!resposta.ok) throw new ApiErro(`Falha ao consultar ${url.pathname} (${resposta.status})`, resposta.status);

  const corpo = await resposta.text();
  if (!corpo.trim()) return null;
  try {
    return JSON.parse(corpo) as unknown;
  } catch {
    return null;
  }
}

// ---------- Endpoints ----------

export async function buscarPorNome(tipo: Tipo, nome: string, signal?: AbortSignal): Promise<ReceitaResumo[]> {
  return normalizarResumos(await pedir(tipo, 'search.php', { s: nome }, signal), tipo);
}

export async function buscarPorLetra(tipo: Tipo, letra: string, signal?: AbortSignal): Promise<ReceitaResumo[]> {
  return normalizarResumos(await pedir(tipo, 'search.php', { f: letra }, signal), tipo);
}

export async function buscarPorId(tipo: Tipo, id: string, signal?: AbortSignal): Promise<Receita | null> {
  return normalizarReceitas(await pedir(tipo, 'lookup.php', { i: id }, signal), tipo)[0] ?? null;
}

export async function aleatoria(tipo: Tipo, signal?: AbortSignal): Promise<Receita | null> {
  return normalizarReceitas(await pedir(tipo, 'random.php', {}, signal), tipo)[0] ?? null;
}

// filter.php: i = ingrediente, c = categoria, a = país (Cozinha) ou teor alcoólico (Bar).
export async function filtrar(
  tipo: Tipo,
  chave: 'i' | 'c' | 'a',
  valor: string,
  signal?: AbortSignal,
): Promise<ReceitaResumo[]> {
  return normalizarResumos(await pedir(tipo, 'filter.php', { [chave]: valor }, signal), tipo);
}

export async function listarCategorias(tipo: Tipo, signal?: AbortSignal): Promise<string[]> {
  return normalizarOpcoes(await pedir(tipo, 'list.php', { c: 'list' }, signal), tipo, 'strCategory');
}

// Países (Cozinha) ou teores alcoólicos (Bar).
export async function listarGrupos(tipo: Tipo, signal?: AbortSignal): Promise<string[]> {
  return normalizarOpcoes(await pedir(tipo, 'list.php', { a: 'list' }, signal), tipo, APIS[tipo].campoGrupo);
}

// ---------- Composições ----------

// Sorteia `quantidade` receitas sem repetir. random.php traz uma por chamada:
// faz as chamadas em paralelo, remove IDs repetidos e completa o que faltar
// (até 3 rodadas).
export async function sortearReceitas(tipo: Tipo, quantidade: number, signal?: AbortSignal): Promise<ReceitaResumo[]> {
  const porId = new Map<string, ReceitaResumo>();
  let ultimoErro: unknown = null;

  for (let rodada = 0; rodada < 3 && porId.size < quantidade; rodada++) {
    const faltam = quantidade - porId.size;
    const resultados = await Promise.allSettled(Array.from({ length: faltam }, () => aleatoria(tipo, signal)));

    for (const r of resultados) {
      if (r.status === 'rejected') {
        ultimoErro = r.reason;
        continue;
      }
      const receita = r.value;
      if (receita && !porId.has(receita.id) && porId.size < quantidade) {
        porId.set(receita.id, paraResumo(receita));
      }
    }

    if (signal?.aborted) break;
  }

  if (porId.size === 0 && ultimoErro) throw ultimoErro;
  return [...porId.values()];
}

// Uma consulta tem algo para buscar?
export function temConsulta(consulta: Consulta): boolean {
  return Boolean(consulta.termo.trim() || consulta.categoria || consulta.grupo);
}

// Busca na API inteira combinando busca e filtros. A API aplica um filtro
// por vez, então cada parte é buscada separadamente e os IDs são cruzados
// no cliente. O filtro ativo preenche o metadado que filter.php não traz.
export async function buscarReceitas(tipo: Tipo, consulta: Consulta, signal?: AbortSignal): Promise<ReceitaResumo[]> {
  const termo = consulta.termo.trim();
  const fontes: Promise<ReceitaResumo[]>[] = [];

  if (termo) {
    switch (consulta.modo) {
      case 'nome':
        fontes.push(buscarPorNome(tipo, termo, signal));
        break;
      case 'letra':
        fontes.push(buscarPorLetra(tipo, Array.from(termo)[0], signal));
        break;
      case 'id':
        fontes.push(buscarPorId(tipo, termo, signal).then((r) => (r ? [paraResumo(r)] : [])));
        break;
      case 'ingrediente':
        fontes.push(filtrar(tipo, 'i', termo, signal));
        break;
    }
  }

  const { categoria, grupo } = consulta;
  if (categoria) {
    fontes.push(filtrar(tipo, 'c', categoria, signal).then((lista) => lista.map((r) => ({ ...r, categoria }))));
  }
  if (grupo) {
    const campo = tipo === 'meals' ? 'pais' : 'teorAlcoolico';
    fontes.push(filtrar(tipo, 'a', grupo, signal).then((lista) => lista.map((r) => ({ ...r, [campo]: grupo }))));
  }

  if (fontes.length === 0) return [];
  return cruzarPorId(await Promise.all(fontes));
}

// Mantém só os IDs presentes em todas as listas, juntando os metadados.
export function cruzarPorId(listas: ReceitaResumo[][]): ReceitaResumo[] {
  if (listas.length === 0) return [];
  const [primeira, ...outras] = listas;
  const indices = outras.map((lista) => new Map(lista.map((r) => [r.id, r])));

  const resultado: ReceitaResumo[] = [];
  const vistos = new Set<string>();

  for (const receita of primeira) {
    if (vistos.has(receita.id)) continue;
    const pares = indices.map((indice) => indice.get(receita.id));
    if (pares.some((p) => !p)) continue;

    vistos.add(receita.id);
    resultado.push(Object.assign({}, ...pares, receita) as ReceitaResumo);
  }

  return resultado;
}

function paraResumo(receita: Receita): ReceitaResumo {
  const { id, tipo, nome, foto, categoria, pais, teorAlcoolico } = receita;
  const resumo: ReceitaResumo = { id, tipo, nome, foto };
  if (categoria) resumo.categoria = categoria;
  if (pais) resumo.pais = pais;
  if (teorAlcoolico) resumo.teorAlcoolico = teorAlcoolico;
  return resumo;
}
