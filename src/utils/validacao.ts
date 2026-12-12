export const MIN_NOME = 3;
export const MIN_SENHA = 6;

// Devolve a mensagem de erro do nome, ou undefined se estiver ok.
export function validarNome(nome: string): string | undefined {
  const tamanho = Array.from(nome.trim()).length;
  if (tamanho === 0) return 'Escreva seu nome.';
  if (tamanho < MIN_NOME) return `Use pelo menos ${MIN_NOME} caracteres no nome.`;
  return undefined;
}

// Devolve a mensagem de erro da senha, ou undefined se estiver ok.
export function validarSenha(senha: string): string | undefined {
  if (senha.length === 0) return 'Escreva uma senha.';
  if (senha.length < MIN_SENHA) return `Use pelo menos ${MIN_SENHA} caracteres na senha.`;
  return undefined;
}
