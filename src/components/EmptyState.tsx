import type { ReactNode } from 'react';
import styles from './EmptyState.module.css';

export type EmptyStateProps = {
  // Frase-convite em Fraunces; pode ter um <em>.
  titulo: ReactNode;
  texto?: ReactNode;
  icone?: ReactNode;
  // Botão ou link para seguir em frente.
  acao?: ReactNode;
  // Use "alert" para estados de erro.
  role?: 'status' | 'alert';
};

export function EmptyState({ titulo, texto, icone, acao, role = 'status' }: EmptyStateProps) {
  return (
    <div className={styles.vazio} role={role}>
      {icone && (
        <span className={styles.icone} aria-hidden="true">
          {icone}
        </span>
      )}
      <p className={`section-title ${styles.titulo}`}>{titulo}</p>
      {texto && <p className={styles.texto}>{texto}</p>}
      {acao && <div className={styles.acao}>{acao}</div>}
    </div>
  );
}
