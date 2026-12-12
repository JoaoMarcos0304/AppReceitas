export type ResultadoCompartilhar = 'compartilhado' | 'copiado' | 'cancelado' | 'erro';

// Celular ou tablet (toque como entrada principal).
function ehToque(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
}

// No celular usa a folha nativa (navigator.share) quando existe; no resto,
// copia o link para a área de transferência.
export async function compartilhar({ titulo, url }: { titulo: string; url: string }): Promise<ResultadoCompartilhar> {
  if (ehToque() && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: titulo, url });
      return 'compartilhado';
    } catch (erro) {
      if (erro instanceof DOMException && erro.name === 'AbortError') return 'cancelado';
      // Se a folha nativa falhar, tenta copiar.
    }
  }
  return (await copiarTexto(url)) ? 'copiado' : 'erro';
}

export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch {
    // cai no método antigo abaixo
  }

  try {
    const area = document.createElement('textarea');
    area.value = texto;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}
