import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import styles from './IconButton.module.css';

export type IconButtonVariante = 'simples' | 'superficie' | 'sobreFoto';

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> & {
  // Obrigatório: o botão só tem ícone.
  rotulo: string;
  icone: ReactNode;
  variante?: IconButtonVariante;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { rotulo, icone, variante = 'simples', className, type = 'button', ...resto },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={rotulo}
      title={rotulo}
      className={[styles.botao, styles[variante], className].filter(Boolean).join(' ')}
      {...resto}
    >
      <span className={styles.icone} aria-hidden="true">
        {icone}
      </span>
    </button>
  );
});
