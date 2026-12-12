import { useState } from 'react';
import { ehUrlDeAvatarValida, inicialDoNome } from '../utils/avatar';
import styles from './Avatar.module.css';

export type AvatarProps = {
  nome: string;
  // Link http(s) da foto. Sem link, ou se a imagem falhar, mostra a inicial.
  url?: string | null;
  tamanho?: 'sm' | 'lg';
  // Se informado, o avatar vira uma imagem com nome acessível; senão é decorativo.
  rotulo?: string;
  // Avisa se a foto carregou ou falhou (preview do Editar perfil).
  onStatus?: (status: 'ok' | 'erro') => void;
  className?: string;
};

// A inicial fica sempre por baixo; a foto só aparece por cima depois de
// carregar. Assim nunca se vê uma imagem quebrada.
export function Avatar({ nome, url, tamanho = 'sm', rotulo, onStatus, className }: AvatarProps) {
  const [carregada, setCarregada] = useState<string | null>(null);
  const [falhou, setFalhou] = useState<string | null>(null);

  const link = ehUrlDeAvatarValida(url) ? url.trim() : null;
  const tentarFoto = link !== null && falhou !== link;
  const fotoVisivel = tentarFoto && carregada === link;

  return (
    <span
      className={[styles.avatar, styles[tamanho], className].filter(Boolean).join(' ')}
      role={rotulo ? 'img' : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
    >
      <span className={styles.inicial} aria-hidden="true">
        {inicialDoNome(nome)}
      </span>
      {tentarFoto && (
        <img
          key={link}
          src={link}
          alt=""
          referrerPolicy="no-referrer"
          decoding="async"
          className={styles.foto}
          data-visivel={fotoVisivel || undefined}
          onLoad={() => {
            setCarregada(link);
            onStatus?.('ok');
          }}
          onError={() => {
            setFalhou(link);
            onStatus?.('erro');
          }}
        />
      )}
    </span>
  );
}
