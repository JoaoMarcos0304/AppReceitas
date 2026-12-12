// Aceita só links http:// ou https:// bem formados.
export function ehUrlDeAvatarValida(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const { protocol } = new URL(url.trim());
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

// Primeira letra do nome, em maiúscula.
export function inicialDoNome(nome: string): string {
  const primeira = Array.from(nome.trim())[0];
  return primeira ? primeira.toLocaleUpperCase('pt-BR') : '?';
}
