import { useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { FavoriteButton } from './FavoriteButton';
import styles from './RecipeCard.module.css';

export type RecipeCardProps = {
  nome: string;
  foto: string;
  // Destino ao abrir a receita.
  href: string;
  // Uma linha de metadado: país, categoria, teor alcoólico, data…
  metadado?: string;
  // O metadado vem da API (inglês)? Padrão: sim.
  metadadoEmIngles?: boolean;
  favorita?: boolean;
  // Sem este callback, o coração não aparece.
  onAlternarFavorita?: () => void;
  // Barra de progresso (aba Em andamento).
  progresso?: { atual: number; total: number };
  // Hover ou foco no card: bom momento para prefetch.
  onIntencao?: () => void;
  // Título de nível adequado ao contexto.
  nivelTitulo?: 2 | 3;
  // layoutId da foto: ao abrir a receita, ela cresce até virar o hero.
  idTransicao?: string;
};

export function RecipeCard({
  nome,
  foto,
  href,
  metadado,
  metadadoEmIngles = true,
  favorita = false,
  onAlternarFavorita,
  progresso,
  onIntencao,
  nivelTitulo = 3,
  idTransicao,
}: RecipeCardProps) {
  const [fotoFalhou, setFotoFalhou] = useState(false);
  const Titulo = nivelTitulo === 2 ? 'h2' : 'h3';
  const tom = nome.length % 2 === 0 ? 'tom1' : 'tom2';

  return (
    <article className={styles.card} onPointerEnter={onIntencao} onFocus={onIntencao}>
      <motion.div
        className={`${styles.midia} ${styles[tom]}`}
        layoutId={idTransicao}
        transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {!fotoFalhou && (
          <img
            src={foto}
            alt={nome}
            lang="en"
            width={300}
            height={300}
            loading="lazy"
            decoding="async"
            className={styles.foto}
            onError={() => setFotoFalhou(true)}
          />
        )}
        {onAlternarFavorita && (
          <FavoriteButton favorita={favorita} onAlternar={onAlternarFavorita} className={styles.favoritar} />
        )}
      </motion.div>

      <div className={styles.texto}>
        <Titulo className={styles.nome} lang="en">
          <Link to={href} className={styles.link}>
            {nome}
          </Link>
        </Titulo>
        {metadado && (
          <p className={styles.meta} lang={metadadoEmIngles ? 'en' : undefined}>
            {metadado}
          </p>
        )}
      </div>

      {progresso && progresso.total > 0 && (
        <div
          className={styles.progresso}
          role="progressbar"
          aria-label={`${progresso.atual} de ${progresso.total} ingredientes`}
          aria-valuemin={0}
          aria-valuemax={progresso.total}
          aria-valuenow={progresso.atual}
        >
          <span
            className={styles.progressoBarra}
            style={{ transform: `scaleX(${Math.min(progresso.atual / progresso.total, 1)})` }}
          />
        </div>
      )}
    </article>
  );
}
