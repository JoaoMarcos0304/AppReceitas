import type { ReceitaResumo, Tipo } from '../../api/types';
import { fotoReduzida } from '../../api/normalize';
import { RecipeCard } from '../../components/RecipeCard';
import { RecipeCardSkeleton } from '../../components/Skeleton';
import { usePrefetchReceita } from '../../hooks/useRecipe';
import { useAleatorias } from '../../hooks/useRecipes';
import { metadadoDoCard } from '../../utils/format';
import { idTransicaoFoto } from '../../utils/transicao';
import styles from './Suggestions.module.css';

export type SuggestionsProps = {
  // Tipo da receita aberta; as sugestões são do outro ambiente.
  tipo: Tipo;
  idReceita: string;
  ehFavorita: (r: ReceitaResumo) => boolean;
  onAlternarFavorita: (r: ReceitaResumo) => void;
};

// Sugestões cruzadas: a Cozinha sugere 6 drinks, o Bar sugere 6 pratos.
// Os cards levam ao outro ambiente, e a luz muda junto.
export function Suggestions({ tipo, idReceita, ehFavorita, onAlternarFavorita }: SuggestionsProps) {
  const outro: Tipo = tipo === 'meals' ? 'drinks' : 'meals';
  // Uma leva fixa por receita: voltar para ela mostra as mesmas sugestões.
  const sugestoes = useAleatorias(outro, { quantidade: 6, sorteio: `sugestoes:${tipo}:${idReceita}` });
  const prefetch = usePrefetchReceita();

  if (sugestoes.isError) return null;

  return (
    <section className={styles.secao} aria-labelledby="titulo-sugestoes">
      <h2 id="titulo-sugestoes" className="section-title">
        {tipo === 'meals' ? (
          <>
            Pra <em>acompanhar</em>
          </>
        ) : (
          <>
            Pra <em>beliscar</em>
          </>
        )}
      </h2>
      <ul role="list" className={styles.trilho} aria-busy={sugestoes.isPending}>
        {sugestoes.isPending
          ? Array.from({ length: 4 }, (_, i) => (
              <li key={i} className={styles.item} aria-hidden="true">
                <RecipeCardSkeleton />
              </li>
            ))
          : (sugestoes.data ?? []).map((r) => {
              const meta = metadadoDoCard(r);
              return (
                <li key={r.id} className={styles.item}>
                  <RecipeCard
                    nome={r.nome}
                    foto={fotoReduzida(r.foto)}
                    href={`/${r.tipo}/${r.id}`}
                    metadado={meta.texto}
                    metadadoEmIngles={meta.emIngles}
                    favorita={ehFavorita(r)}
                    onAlternarFavorita={() => onAlternarFavorita(r)}
                    onIntencao={() => prefetch(r.tipo, r.id)}
                    idTransicao={idTransicaoFoto(r.tipo, r.id)}
                  />
                </li>
              );
            })}
      </ul>
    </section>
  );
}
