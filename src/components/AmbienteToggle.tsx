import { Link } from 'react-router';
import type { Tipo } from '../api/types';
import styles from './AmbienteToggle.module.css';

export type AmbienteToggleProps = {
  valor: Tipo;
  // Destinos de cada lado. Padrão: as Homes.
  destinos?: Record<Tipo, string>;
  className?: string;
};

const OPCOES: { tipo: Tipo; rotulo: string }[] = [
  { tipo: 'meals', rotulo: 'Cozinha' },
  { tipo: 'drinks', rotulo: 'Bar' },
];

// Pílula Cozinha | Bar. Trocar de lado é navegar; a luz troca junto com a rota.
export function AmbienteToggle({ valor, destinos = { meals: '/meals', drinks: '/drinks' }, className }: AmbienteToggleProps) {
  return (
    <nav aria-label="Ambiente" className={[styles.toggle, className].filter(Boolean).join(' ')}>
      <span className={styles.pilula} data-lado={valor} aria-hidden="true" />
      {OPCOES.map(({ tipo, rotulo }) => (
        <Link
          key={tipo}
          to={destinos[tipo]}
          className={styles.opcao}
          aria-current={valor === tipo ? 'true' : undefined}
        >
          {rotulo}
        </Link>
      ))}
    </nav>
  );
}
