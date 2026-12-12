// SHA-256 da senha em hexadecimal (crypto.subtle). Evita guardar a senha em
// texto puro; é só uma trava local, não segurança real.
export async function hashSenha(senha: string): Promise<string> {
  const bytes = new TextEncoder().encode(senha);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}
