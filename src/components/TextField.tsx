import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import styles from './TextField.module.css';

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  rotulo: string;
  // Mensagem de erro embaixo do campo; também marca aria-invalid.
  erro?: string;
  // Dica discreta embaixo do campo (some quando há erro).
  dica?: ReactNode;
  // Controle dentro do campo, à direita (ex.: mostrar senha).
  acao?: ReactNode;
};

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { rotulo, erro, dica, acao, className, ...resto },
  ref,
) {
  const id = useId();
  const idMensagem = `${id}-mensagem`;
  const mensagem = erro ?? dica;

  return (
    <div className={[styles.campo, className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className={styles.rotulo}>
        {rotulo}
      </label>
      <div className={styles.caixa} data-erro={erro ? '' : undefined}>
        <input
          ref={ref}
          id={id}
          className={styles.input}
          aria-invalid={erro ? true : undefined}
          aria-describedby={mensagem ? idMensagem : undefined}
          {...resto}
        />
        {acao && <span className={styles.acao}>{acao}</span>}
      </div>
      {mensagem && (
        <p id={idMensagem} className={erro ? styles.erro : styles.dica}>
          {mensagem}
        </p>
      )}
    </div>
  );
});
