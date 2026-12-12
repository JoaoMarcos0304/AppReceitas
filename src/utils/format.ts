import type { ReceitaResumo } from '../api/types';

// "Bom dia", "Boa tarde" ou "Boa noite", pela hora local.
export function saudacao(agora = new Date()): string {
  const hora = agora.getHours();
  if (hora >= 5 && hora < 12) return 'Bom dia';
  if (hora >= 12 && hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

// Primeiro nome, para a saudação.
export function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? '';
}

// Rótulos em pt-BR dos teores alcoólicos fixos do TheCocktailDB.
const ROTULOS_TEOR: Record<string, string> = {
  Alcoholic: 'Alcoólico',
  'Non alcoholic': 'Sem álcool',
  'Optional alcohol': 'Opcional',
};

// Valores da API para os chips do Bar, na ordem do SPEC.
export const TEORES = ['Alcoholic', 'Non alcoholic', 'Optional alcohol'] as const;

export function rotuloTeor(valor: string): string {
  return ROTULOS_TEOR[valor] ?? valor;
}

export function ehTeorConhecido(valor: string): boolean {
  return valor in ROTULOS_TEOR;
}

// Linha de metadado do card. Cozinha: país ou categoria. Bar: teor alcoólico
// (em pt-BR) ou categoria. `emIngles` diz se o texto veio cru da API.
export function metadadoDoCard(r: ReceitaResumo): { texto?: string; emIngles: boolean } {
  if (r.tipo === 'meals') return { texto: r.pais ?? r.categoria, emIngles: true };
  if (r.teorAlcoolico) return { texto: rotuloTeor(r.teorAlcoolico), emIngles: !ehTeorConhecido(r.teorAlcoolico) };
  return { texto: r.categoria, emIngles: true };
}

// "12/12" a partir de uma data ISO.
export function dataCurta(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(data);
}

// "dez/2026" a partir de uma data ISO.
export function mesAno(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '';
  const mes = new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(data).replace('.', '');
  return `${mes}/${data.getFullYear()}`;
}

// "1 ingrediente", "9 ingredientes".
export function plural(total: number, singular: string, pluralForma = `${singular}s`): string {
  return `${total} ${total === 1 ? singular : pluralForma}`;
}

// "1 resultado", "23 resultados".
export function contarResultados(total: number): string {
  return `${total} ${total === 1 ? 'resultado' : 'resultados'}`;
}
