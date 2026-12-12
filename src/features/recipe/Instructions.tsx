import styles from './Instructions.module.css';

// Modo de preparo em passos numerados (números em Fraunces e --accent).
export function Instructions({ passos }: { passos: string[] }) {
  return (
    <section className={styles.secao} aria-labelledby="titulo-preparo">
      <h2 id="titulo-preparo" className="section-title">
        Modo de preparo
      </h2>
      {passos.length === 0 ? (
        <p className={styles.vazio}>Essa receita veio sem modo de preparo.</p>
      ) : (
        <ol className={styles.lista} lang="en">
          {passos.map((passo, i) => (
            <li key={i} className={styles.passo}>
              <span className={styles.numero} aria-hidden="true">
                {i + 1}
              </span>
              <p className={styles.texto}>{passo}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
