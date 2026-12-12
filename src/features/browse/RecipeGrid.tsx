import { motion } from 'framer-motion';
import type { ReceitaResumo } from '../../api/types';
import { fotoReduzida } from '../../api/normalize';
import { RecipeCard } from '../../components/RecipeCard';
import { RecipeCardSkeleton } from '../../components/Skeleton';
import { metadadoDoCard } from '../../utils/format';
import { idTransicaoFoto } from '../../utils/transicao';
import styles from './RecipeGrid.module.css';

// Cards entram com fade + 8 px, escalonados em 30 ms (por leva de até 12).
const ESCALONAR_ATE = 12;

export type RecipeGridProps = {
  receitas: ReceitaResumo[];
  ehFavorita: (r: ReceitaResumo) => boolean;
  onAlternarFavorita: (r: ReceitaResumo) => void;
  onIntencao?: (r: ReceitaResumo) => void;
  // A próxima busca está carregando: o grid atual fica esmaecido.
  esmaecido?: boolean;
  // A partir de qual índice começa a leva nova ("Ver mais").
  inicioDaLeva?: number;
};

export function RecipeGrid({
  receitas,
  ehFavorita,
  onAlternarFavorita,
  onIntencao,
  esmaecido,
  inicioDaLeva = 0,
}: RecipeGridProps) {
  return (
    <ul role="list" className={styles.grid} data-esmaecido={esmaecido || undefined}>
      {receitas.map((r, i) => {
        const meta = metadadoDoCard(r);
        const ordem = Math.max(0, Math.min(i - inicioDaLeva, ESCALONAR_ATE));
        return (
          <motion.li
            key={`${r.tipo}:${r.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1], delay: ordem * 0.03 }}
          >
            <RecipeCard
              nome={r.nome}
              foto={fotoReduzida(r.foto)}
              href={`/${r.tipo}/${r.id}`}
              metadado={meta.texto}
              metadadoEmIngles={meta.emIngles}
              favorita={ehFavorita(r)}
              onAlternarFavorita={() => onAlternarFavorita(r)}
              onIntencao={onIntencao ? () => onIntencao(r) : undefined}
              nivelTitulo={2}
              idTransicao={idTransicaoFoto(r.tipo, r.id)}
            />
          </motion.li>
        );
      })}
    </ul>
  );
}

// Esqueleto do grid: 8 cards.
export function RecipeGridSkeleton({ quantidade = 8 }: { quantidade?: number }) {
  return (
    <ul role="list" className={styles.grid} aria-hidden="true">
      {Array.from({ length: quantidade }, (_, i) => (
        <li key={i}>
          <RecipeCardSkeleton />
        </li>
      ))}
    </ul>
  );
}
