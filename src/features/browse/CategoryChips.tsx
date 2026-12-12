import { useState } from 'react';
import { Chip } from '../../components/Chip';
import { Skeleton } from '../../components/Skeleton';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import styles from './CategoryChips.module.css';

export type OpcaoChip = { id: string; rotulo: string; lang?: string };

export type CategoryChipsProps = {
  opcoes: OpcaoChip[];
  // id do chip ativo; null = "Tudo".
  ativo: string | null;
  onEscolher: (id: string | null) => void;
  carregando?: boolean;
};

// Até quantas opções aparecem antes do "Ver todas" (telas menores).
const VISIVEIS = 7;

// Chips que quebram linha, um ativo por vez. O primeiro é sempre "Tudo".
// Em telas menores mostra só as primeiras opções (e a ativa) até tocar em "Ver todas".
export function CategoryChips({ opcoes, ativo, onEscolher, carregando }: CategoryChipsProps) {
  const desktop = useMediaQuery('(min-width: 1024px)');
  const [todas, setTodas] = useState(false);

  const recolher = !desktop && !todas && opcoes.length > VISIVEIS + 1;
  const visiveis = recolher
    ? opcoes.filter((o, i) => i < VISIVEIS || o.id === ativo)
    : opcoes;

  return (
    <div className={styles.chips} role="group" aria-label="Filtro rápido">
      <Chip ativo={ativo === null} onClick={() => onEscolher(null)}>
        Tudo
      </Chip>
      {carregando
        ? Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} forma="circulo" largura="88px" altura="44px" className={styles.esqueleto} />
          ))
        : visiveis.map((o) => (
            <Chip key={o.id} ativo={ativo === o.id} lang={o.lang} onClick={() => onEscolher(ativo === o.id ? null : o.id)}>
              {o.rotulo}
            </Chip>
          ))}
      {!carregando && !desktop && opcoes.length > VISIVEIS + 1 && (
        <button type="button" className={styles.mais} onClick={() => setTodas((t) => !t)} aria-expanded={todas}>
          {todas ? 'Ver menos' : `Ver todas (${opcoes.length})`}
        </button>
      )}
    </div>
  );
}
