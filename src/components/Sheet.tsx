import { useEffect, useId, useRef, type ReactNode } from 'react';
import { XIcon } from '@phosphor-icons/react';
import { IconButton } from './IconButton';
import styles from './Sheet.module.css';

export type SheetProps = {
  aberto: boolean;
  onFechar: () => void;
  titulo: ReactNode;
  children: ReactNode;
  // Ações fixas no pé do sheet (Salvar, Aplicar…).
  rodape?: ReactNode;
  // No mobile é sempre um sheet inferior. No desktop:
  // "painel" = painel lateral à direita; "modal" = modal pequeno centralizado.
  desktop?: 'painel' | 'modal';
};

// Usa <dialog> nativo com showModal(): prende o foco, fecha com Esc,
// deixa o resto da página inerte e devolve o foco ao fechar.
export function Sheet({ aberto, onFechar, titulo, children, rodape, desktop = 'painel' }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const tituloId = useId();
  const onFecharRef = useRef(onFechar);

  useEffect(() => {
    onFecharRef.current = onFechar;
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (aberto) {
      delete dialog.dataset.saindo;
      if (!dialog.open) abrir(dialog);
      return;
    }

    if (!dialog.open) return;

    // Anima a saída antes de fechar de fato.
    let cancelado = false;
    dialog.dataset.saindo = '';
    const animacoes = typeof dialog.getAnimations === 'function' ? dialog.getAnimations({ subtree: true }) : [];
    const concluir = () => {
      if (cancelado) return;
      delete dialog.dataset.saindo;
      fechar(dialog);
    };
    if (animacoes.length === 0) concluir();
    else Promise.allSettled(animacoes.map((a) => a.finished)).then(concluir);

    return () => {
      cancelado = true;
    };
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      className={`${styles.dialog} ${desktop === 'modal' ? styles.varModal : styles.varPainel}`}
      aria-labelledby={tituloId}
      onCancel={(e) => {
        // Esc: deixa o pai decidir e animar a saída.
        e.preventDefault();
        onFecharRef.current();
      }}
      onClose={() => {
        if (aberto) onFecharRef.current();
      }}
      onClick={(e) => {
        // Clique no fundo (fora do painel) fecha.
        if (e.target === e.currentTarget) onFecharRef.current();
      }}
    >
      <div className={styles.painel}>
        <span className={styles.alca} aria-hidden="true" />
        <header className={styles.cabecalho}>
          <h2 id={tituloId} className={`section-title ${styles.titulo}`}>
            {titulo}
          </h2>
          <IconButton rotulo="Fechar" icone={<XIcon />} onClick={() => onFecharRef.current()} />
        </header>
        <div className={styles.corpo}>{children}</div>
        {rodape && <footer className={styles.rodape}>{rodape}</footer>}
      </div>
    </dialog>
  );
}

function abrir(dialog: HTMLDialogElement) {
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', ''); // jsdom e navegadores antigos
}

function fechar(dialog: HTMLDialogElement) {
  if (typeof dialog.close === 'function') dialog.close();
  else dialog.removeAttribute('open');
}
