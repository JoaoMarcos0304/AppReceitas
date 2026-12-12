import { drinksApi } from './drinks';
import { mealsApi } from './meals';
import { quebrarEmPassos } from './steps';
import type { ApiConfig, ApiItem, Ingrediente, Receita, ReceitaResumo, Tipo } from './types';

export const APIS: Record<Tipo, ApiConfig> = { meals: mealsApi, drinks: drinksApi };

// Texto limpo ou undefined (vazio, só espaços ou null).
function texto(valor: unknown): string | undefined {
  if (typeof valor !== 'string') return undefined;
  const limpo = valor.trim();
  return limpo ? limpo : undefined;
}

function ehItem(valor: unknown): valor is ApiItem {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

// Lê a lista da resposta (`meals` ou `drinks`). Lista `null`, texto
// ("no data found") ou resposta vazia viram [].
export function paraLista(resposta: unknown, tipo: Tipo): ApiItem[] {
  if (!ehItem(resposta)) return [];
  const lista: unknown = resposta[tipo];
  return Array.isArray(lista) ? lista.filter(ehItem) : [];
}

// Junta strIngredientN + strMeasureN e descarta os vazios.
export function juntarIngredientes(item: ApiItem, tipo: Tipo): Ingrediente[] {
  const api = APIS[tipo];
  const ingredientes: Ingrediente[] = [];

  for (let i = 1; i <= api.totalIngredientes; i++) {
    const nome = texto(item[`strIngredient${i}`]);
    if (!nome) continue;
    ingredientes.push({
      nome,
      medida: texto(item[`strMeasure${i}`]) ?? '',
      imagem: api.imagemIngrediente(nome),
    });
  }

  return ingredientes;
}

// Extrai o ID de links do YouTube (watch?v=, youtu.be/, embed/, shorts/).
export function extrairYoutubeId(url: string | null | undefined): string | undefined {
  const limpo = texto(url);
  if (!limpo) return undefined;

  try {
    const u = new URL(limpo);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    let id: string | null = null;

    if (host === 'youtu.be') id = u.pathname.slice(1);
    else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      id = u.searchParams.get('v') ?? u.pathname.match(/^\/(?:embed|shorts|v)\/([^/?#]+)/)?.[1] ?? null;
    }

    return id && /^[\w-]{6,}$/.test(id) ? id : undefined;
  } catch {
    return undefined;
  }
}

// URL de embed sem cookies para o vídeo.
export function urlDoVideo(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}`;
}

// Versão reduzida da foto para o grid (as duas APIs aceitam /preview).
export function fotoReduzida(foto: string): string {
  return foto && !foto.endsWith('/preview') ? `${foto}/preview` : foto;
}

function separarTags(valor: unknown): string[] {
  const tags = texto(valor);
  if (!tags) return [];
  return [...new Set(tags.split(',').map((t) => t.trim()).filter(Boolean))];
}

// Receita completa (search.php, lookup.php, random.php).
export function normalizarReceita(item: ApiItem, tipo: Tipo): Receita {
  const { campos } = APIS[tipo];

  return {
    id: texto(item[campos.id]) ?? '',
    tipo,
    nome: texto(item[campos.nome]) ?? '',
    foto: texto(item[campos.foto]) ?? '',
    categoria: texto(item.strCategory),
    pais: tipo === 'meals' ? texto(item.strArea) : undefined,
    teorAlcoolico: tipo === 'drinks' ? texto(item.strAlcoholic) : undefined,
    copo: tipo === 'drinks' ? texto(item.strGlass) : undefined,
    tags: separarTags(item.strTags),
    ingredientes: juntarIngredientes(item, tipo),
    passos: quebrarEmPassos(item.strInstructions),
    youtubeId: tipo === 'meals' ? extrairYoutubeId(item.strYoutube) : undefined,
  };
}

// Resumo para cards. filter.php traz só id, nome e foto; o resto fica vazio.
export function normalizarResumo(item: ApiItem, tipo: Tipo): ReceitaResumo {
  const { campos } = APIS[tipo];
  const resumo: ReceitaResumo = {
    id: texto(item[campos.id]) ?? '',
    tipo,
    nome: texto(item[campos.nome]) ?? '',
    foto: texto(item[campos.foto]) ?? '',
  };

  const categoria = texto(item.strCategory);
  const pais = tipo === 'meals' ? texto(item.strArea) : undefined;
  const teorAlcoolico = tipo === 'drinks' ? texto(item.strAlcoholic) : undefined;
  if (categoria) resumo.categoria = categoria;
  if (pais) resumo.pais = pais;
  if (teorAlcoolico) resumo.teorAlcoolico = teorAlcoolico;

  return resumo;
}

// Converte uma resposta inteira em resumos válidos (com id e nome).
export function normalizarResumos(resposta: unknown, tipo: Tipo): ReceitaResumo[] {
  return paraLista(resposta, tipo)
    .map((item) => normalizarResumo(item, tipo))
    .filter((r) => r.id && r.nome);
}

// Converte uma resposta inteira em receitas completas válidas.
export function normalizarReceitas(resposta: unknown, tipo: Tipo): Receita[] {
  return paraLista(resposta, tipo)
    .map((item) => normalizarReceita(item, tipo))
    .filter((r) => r.id && r.nome);
}

// Valores de list.php (categorias, países, teores), sem vazios e repetidos.
export function normalizarOpcoes(resposta: unknown, tipo: Tipo, campo: 'strCategory' | 'strArea' | 'strAlcoholic'): string[] {
  const valores = paraLista(resposta, tipo)
    .map((item) => texto(item[campo]))
    .filter((v): v is string => Boolean(v));
  return [...new Set(valores)];
}
