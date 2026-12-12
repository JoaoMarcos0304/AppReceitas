import { HeartIcon } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { IconButton, type IconButtonVariante } from './IconButton';

export type FavoriteButtonProps = {
  favorita: boolean;
  onAlternar: () => void;
  variante?: IconButtonVariante;
  className?: string;
};

// Coração com aria-pressed; ao favoritar, preenche em --accent e dá um pulo.
export function FavoriteButton({ favorita, onAlternar, variante = 'sobreFoto', className }: FavoriteButtonProps) {
  return (
    <IconButton
      rotulo="Favoritar"
      aria-pressed={favorita}
      variante={variante}
      className={className}
      onClick={onAlternar}
      icone={
        <motion.span
          style={{ display: 'inline-flex' }}
          initial={false}
          animate={favorita ? { scale: [1, 1.25, 1] } : { scale: 1 }}
          transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <HeartIcon weight={favorita ? 'fill' : 'regular'} />
        </motion.span>
      }
    />
  );
}
