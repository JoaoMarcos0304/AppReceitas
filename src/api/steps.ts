// "STEP 1", "Step 2:", "3.", "4)" sozinhos numa linha.
const SO_NUMERACAO = /^(?:step\s*)?\d+\s*[.):-]?$/i;

// Numeração ou marcador no início da linha: "1. ", "Step 2: ", "STEP 3 ", "• ", "▢ ".
const PREFIXO = /^(?:step\s*\d+\s*[.):-]?\s+|\d+\s*[.):-]\s+|[-•*▢]\s*)/i;

// Fim de frase seguido de espaço e de uma letra maiúscula, número ou aspas.
const FIM_DE_FRASE = /(?<=[.!?])\s+(?=[A-Z0-9"“(])/;

// Quebra strInstructions em passos.
// Respeita as quebras de linha do autor; se o texto vier num bloco só,
// divide por frases. Nunca devolve passos vazios.
export function quebrarEmPassos(texto: string | null | undefined): string[] {
  if (!texto) return [];

  const linhas = texto
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !SO_NUMERACAO.test(l))
    .map((l) => l.replace(PREFIXO, '').trim());

  const blocos = linhas.length === 1 ? linhas[0].split(FIM_DE_FRASE) : linhas;

  return blocos.map((b) => b.trim()).filter((b) => /\p{L}/u.test(b));
}
