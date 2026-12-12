import styles from './Logo.module.css';

export type LogoProps = {
  tamanho?: 'header' | 'grande';
  className?: string;
};

// "mesa." em Fraunces, com o ponto em --accent.
export function Logo({ tamanho = 'header', className }: LogoProps) {
  return (
    <span className={[styles.logo, styles[tamanho], className].filter(Boolean).join(' ')}>
      mesa<span className={styles.ponto}>.</span>
    </span>
  );
}
