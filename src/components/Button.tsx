import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import styles from './Button.module.css';

export type ButtonVariante = 'primario' | 'destaque' | 'secundario' | 'fantasma';
export type ButtonTamanho = 'md' | 'lg';

type Aparencia = {
  variante?: ButtonVariante;
  tamanho?: ButtonTamanho;
  // Ícone antes do texto (Phosphor, 20 px).
  icone?: ReactNode;
  larguraTotal?: boolean;
  children: ReactNode;
};

function classes({ variante = 'primario', tamanho = 'md', larguraTotal }: Omit<Aparencia, 'children'>, extra?: string) {
  return [styles.botao, styles[variante], styles[tamanho], larguraTotal && styles.larguraTotal, extra]
    .filter(Boolean)
    .join(' ');
}

function Conteudo({ icone, children }: Pick<Aparencia, 'icone' | 'children'>) {
  return (
    <>
      {icone && (
        <span className={styles.icone} aria-hidden="true">
          {icone}
        </span>
      )}
      <span>{children}</span>
    </>
  );
}

export type ButtonProps = Aparencia & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>;

export function Button({ variante, tamanho, icone, larguraTotal, className, children, type = 'button', ...resto }: ButtonProps) {
  return (
    <button type={type} className={classes({ variante, tamanho, larguraTotal }, className)} {...resto}>
      <Conteudo icone={icone}>{children}</Conteudo>
    </button>
  );
}

export type ButtonLinkProps = Aparencia &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'> & {
    // Caminho interno (React Router) ou URL externa.
    para: string;
    // Abre em nova aba, com rel seguro.
    externo?: boolean;
  };

// Link com cara de botão: navegação interna via React Router ou link externo.
export function ButtonLink({ variante, tamanho, icone, larguraTotal, className, children, para, externo, ...resto }: ButtonLinkProps) {
  const className_ = classes({ variante, tamanho, larguraTotal }, className);

  if (externo) {
    return (
      <a href={para} target="_blank" rel="noopener noreferrer" className={className_} {...resto}>
        <Conteudo icone={icone}>{children}</Conteudo>
      </a>
    );
  }

  return (
    <Link to={para} className={className_} {...resto}>
      <Conteudo icone={icone}>{children}</Conteudo>
    </Link>
  );
}
