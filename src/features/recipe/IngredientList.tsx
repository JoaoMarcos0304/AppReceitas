import { useState } from 'react';
import type { Ingrediente } from '../../api/types';
import { plural } from '../../utils/format';
import styles from './IngredientList.module.css';

// Ingredientes com miniatura, nome e medida alinhada à direita.
export function IngredientList({ ingredientes }: { ingredientes: Ingrediente[] }) {
  return (
    <section className={styles.secao} aria-labelledby="titulo-ingredientes">
      <header className={styles.cabecalho}>
        <h2 id="titulo-ingredientes" className="section-title">
          Ingredientes
        </h2>
        <p className={styles.contador}>{plural(ingredientes.length, 'ingrediente')}</p>
      </header>
      <ul role="list" className={styles.lista} lang="en">
        {ingredientes.map((ing, i) => (
          <li key={`${ing.nome}-${i}`} className={styles.item}>
            <Miniatura src={ing.imagem} />
            <span className={styles.nome}>{ing.nome}</span>
            {ing.medida && <span className={styles.medida}>{ing.medida}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

// Miniatura decorativa (alt=""); se falhar, fica só o círculo de fundo.
export function Miniatura({ src }: { src: string }) {
  const [falhou, setFalhou] = useState(false);
  return (
    <span className={styles.miniatura} aria-hidden="true">
      {!falhou && (
        <img src={src} alt="" width={40} height={40} loading="lazy" decoding="async" onError={() => setFalhou(true)} />
      )}
    </span>
  );
}
