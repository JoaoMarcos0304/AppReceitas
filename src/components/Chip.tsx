import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Chip.module.css';

type Base = { children: ReactNode; icone?: ReactNode; className?: string };

export type ChipProps = Base &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
    // Chip selecionável (filtro). Usa aria-pressed.
    ativo: boolean;
  };

// Chip de filtro: um botão que liga e desliga.
export function Chip({ ativo, icone, className, children, type = 'button', ...resto }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={ativo}
      className={[styles.chip, styles.filtro, className].filter(Boolean).join(' ')}
      {...resto}
    >
      {icone && (
        <span className={styles.icone} aria-hidden="true">
          {icone}
        </span>
      )}
      {children}
    </button>
  );
}

export type ChipInfoProps = Base & { lang?: string };

// Chip estático de metadado (categoria, país, copo).
export function ChipInfo({ icone, className, children, lang }: ChipInfoProps) {
  return (
    <span lang={lang} className={[styles.chip, styles.info, className].filter(Boolean).join(' ')}>
      {icone && (
        <span className={styles.icone} aria-hidden="true">
          {icone}
        </span>
      )}
      {children}
    </span>
  );
}
