import styles from './Skeleton.module.css';

export type SkeletonProps = {
  largura?: string;
  altura?: string;
  forma?: 'bloco' | 'texto' | 'circulo';
  className?: string;
};

// Bloco de carregamento. Decorativo: quem o usa marca a região com aria-busy.
export function Skeleton({ largura, altura, forma = 'bloco', className }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={[styles.skeleton, styles[forma], className].filter(Boolean).join(' ')}
      style={{ width: largura, height: altura }}
    />
  );
}

// Placeholder no formato do RecipeCard.
export function RecipeCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <Skeleton className={styles.cardFoto} />
      <Skeleton forma="texto" largura="80%" />
      <Skeleton forma="texto" largura="45%" altura="12px" />
    </div>
  );
}
