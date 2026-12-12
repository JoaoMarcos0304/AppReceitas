import { forwardRef, type ReactNode } from 'react';
import styles from './StepList.module.css';

export type ItemMarcavel = {
  chave: string;
  // Texto principal (nome do ingrediente ou passo).
  principal: ReactNode;
  // Texto à direita (medida).
  secundario?: ReactNode;
  // Algo antes do texto (miniatura ou número).
  inicio?: ReactNode;
};

export type StepListProps = {
  itens: ItemMarcavel[];
  marcados: ReadonlySet<number>;
  onAlternar: (indice: number) => void;
  // Nome acessível da lista (ex.: "Ingredientes").
  rotulo: string;
  lang?: string;
  // Textos longos (passos): checkbox e número alinhados ao topo.
  textoLongo?: boolean;
};

// Lista de checkboxes reais (<input type="checkbox">). A linha inteira é
// clicável (48 px ou mais); ao marcar, o check desenha e o texto fica riscado.
export const StepList = forwardRef<HTMLUListElement, StepListProps>(function StepList(
  { itens, marcados, onAlternar, rotulo, lang, textoLongo },
  ref,
) {
  return (
    <ul
      ref={ref}
      role="list"
      className={styles.lista}
      aria-label={rotulo}
      lang={lang}
      data-texto-longo={textoLongo || undefined}
    >
      {itens.map((item, i) => (
        <li key={item.chave}>
          <label className={styles.linha}>
            <input
              type="checkbox"
              className={styles.input}
              checked={marcados.has(i)}
              onChange={() => onAlternar(i)}
              data-indice={i}
            />
            <span className={styles.caixa} aria-hidden="true">
              <svg viewBox="0 0 20 20" className={styles.check}>
                <path d="M4.5 10.5 8.5 14.5 15.5 6" pathLength={1} />
              </svg>
            </span>
            {item.inicio && <span className={styles.inicio}>{item.inicio}</span>}
            <span className={styles.principal}>{item.principal}</span>
            {item.secundario && <span className={styles.secundario}>{item.secundario}</span>}
          </label>
        </li>
      ))}
    </ul>
  );
});
