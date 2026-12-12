import { useRef } from 'react';
import { urlDoVideo } from '../../api/normalize';
import { useNaTela } from '../../hooks/useNaTela';
import styles from './VideoEmbed.module.css';

// Vídeo do YouTube (sem cookies) em 16:9, carregado só quando entra na tela.
export function VideoEmbed({ youtubeId, nome }: { youtubeId: string; nome: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const visivel = useNaTela(ref);

  return (
    <section className={styles.secao} aria-labelledby="titulo-video">
      <h2 id="titulo-video" className="section-title">
        Vídeo
      </h2>
      <div ref={ref} className={styles.moldura}>
        {visivel && (
          <iframe
            src={urlDoVideo(youtubeId)}
            title={`Vídeo da receita ${nome}`}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )}
      </div>
    </section>
  );
}
