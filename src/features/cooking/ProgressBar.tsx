import styles from './ProgressBar.module.css';

// Barra fina em --accent com role="progressbar" e o texto "4 de 9 ingredientes".
export function ProgressBar({ atual, total, rotulo }: { atual: number; total: number; rotulo: string }) {
  const fracao = total > 0 ? Math.min(atual / total, 1) : 1;

  return (
    <div className={styles.progresso}>
      <div
        className={styles.trilho}
        role="progressbar"
        aria-label={rotulo}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={atual}
        aria-valuetext={rotulo}
      >
        <span className={styles.barra} style={{ transform: `scaleX(${fracao})` }} />
      </div>
      <p className={styles.texto} aria-hidden="true">
        {rotulo}
      </p>
    </div>
  );
}
