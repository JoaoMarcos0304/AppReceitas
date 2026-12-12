import { AnimatePresence, motion } from 'framer-motion';
import type { ReceitaResumo } from '../../api/types';
import { fotoReduzida } from '../../api/normalize';
import { RecipeCard, type RecipeCardProps } from '../../components/RecipeCard';
import { idTransicaoFoto } from '../../utils/transicao';
import styles from './RecipeShelf.module.css';

export type ItemEstante = {
  receita: ReceitaResumo;
  href: string;
  metadado?: string;
  metadadoEmIngles?: boolean;
  progresso?: RecipeCardProps['progresso'];
};

export type RecipeShelfProps = {
  itens: ItemEstante[];
  ehFavorita: (r: ReceitaResumo) => boolean;
  onAlternarFavorita: (r: ReceitaResumo) => void;
  rotulo: string;
};

// Grid de cards do Perfil. Cards que saem (desfavoritar) somem com animação.
export function RecipeShelf({ itens, ehFavorita, onAlternarFavorita, rotulo }: RecipeShelfProps) {
  return (
    <ul role="list" className={styles.grid} aria-label={rotulo}>
      <AnimatePresence initial={false}>
        {itens.map(({ receita, href, metadado, metadadoEmIngles, progresso }) => (
          <motion.li
            key={`${receita.tipo}:${receita.id}`}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <RecipeCard
              nome={receita.nome}
              foto={fotoReduzida(receita.foto)}
              href={href}
              metadado={metadado}
              metadadoEmIngles={metadadoEmIngles}
              favorita={ehFavorita(receita)}
              onAlternarFavorita={() => onAlternarFavorita(receita)}
              progresso={progresso}
              idTransicao={idTransicaoFoto(receita.tipo, receita.id)}
            />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
