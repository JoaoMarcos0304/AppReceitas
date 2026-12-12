import { useEffect } from 'react';

type Sentinela = { release: () => Promise<void> };
type NavegadorComWakeLock = Navigator & { wakeLock?: { request: (tipo: 'screen') => Promise<Sentinela> } };

// Mantém a tela acesa enquanto `ativo` (Wake Lock API). Pede de novo ao
// voltar para a aba. Sem suporte ou sem permissão, falha em silêncio.
export function useWakeLock(ativo: boolean) {
  useEffect(() => {
    const wakeLock = (navigator as NavegadorComWakeLock).wakeLock;
    if (!ativo || !wakeLock) return;

    let sentinela: Sentinela | null = null;
    let encerrado = false;

    const pedir = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const nova = await wakeLock.request('screen');
        if (encerrado) void nova.release().catch(() => {});
        else sentinela = nova;
      } catch {
        // sem suporte, sem permissão ou bateria baixa: segue sem manter a tela acesa
      }
    };

    void pedir();
    document.addEventListener('visibilitychange', pedir);

    return () => {
      encerrado = true;
      document.removeEventListener('visibilitychange', pedir);
      void sentinela?.release().catch(() => {});
    };
  }, [ativo]);
}
