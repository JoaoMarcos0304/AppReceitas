import { useState } from 'react';
import type { ReceitaResumo } from '../../api/types';
import { useAleatorias } from '../../hooks/useRecipes';
import styles from './LoginPage.module.css';

// Colagem do desktop: 2 pratos e 2 drinks aleatórios. Decorativa.
export function LoginColagem() {
  const pratos = useAleatorias('meals', { quantidade: 2 });
  const drinks = useAleatorias('drinks', { quantidade: 2 });

  const [p1, p2] = pratos.data ?? [];
  const [d1, d2] = drinks.data ?? [];
  const fotos = [p1, d1, d2, p2];

  return (
    <div className={styles.colagem} aria-hidden="true">
      {fotos.map((receita, i) => (
        <Foto key={receita?.id ?? i} receita={receita} posicao={i} />
      ))}
    </div>
  );
}

function Foto({ receita, posicao }: { receita?: ReceitaResumo; posicao: number }) {
  const [carregou, setCarregou] = useState(false);

  return (
    <div className={`${styles.foto} ${styles[`foto${posicao + 1}`]}`}>
      {receita && (
        <img
          src={receita.foto}
          alt=""
          className={styles.img}
          data-carregou={carregou || undefined}
          onLoad={() => setCarregou(true)}
        />
      )}
    </div>
  );
}
