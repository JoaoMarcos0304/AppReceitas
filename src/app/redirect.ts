export type EstadoRedirecionamento = { de?: string };

// Para onde ir depois de entrar: o endereço que a pessoa tentou abrir
// (ex.: link compartilhado de uma receita) ou a Home da Cozinha.
// Só aceita caminhos internos.
export function destinoAposLogin(estado: unknown): string {
  const de = (estado as EstadoRedirecionamento | null)?.de;
  if (typeof de === 'string' && de.startsWith('/') && !de.startsWith('//') && de !== '/') return de;
  return '/meals';
}
