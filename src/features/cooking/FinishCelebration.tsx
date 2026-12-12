import { motion } from 'framer-motion';
import type { Tipo } from '../../api/types';
import styles from './FinishCelebration.module.css';

// Celebração curta (~1,5 s): o ponto do logo pulsa e aparece "Bom apetite" ou "Saúde".
export function FinishCelebration({ tipo }: { tipo: Tipo }) {
  const frase = tipo === 'meals' ? 'Bom apetite' : 'Saúde';

  return (
    <motion.div
      className={styles.celebracao}
      role="status"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <p className={styles.logo} aria-hidden="true">
        mesa
        <motion.span
          className={styles.ponto}
          animate={{ scale: [1, 1.8, 1, 1.5, 1] }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
        >
          .
        </motion.span>
      </p>
      <motion.p
        className={styles.frase}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {frase}
      </motion.p>
      <span className="visually-hidden">Receita salva em Feitas.</span>
    </motion.div>
  );
}
