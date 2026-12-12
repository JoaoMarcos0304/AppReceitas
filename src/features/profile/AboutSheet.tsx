import { GithubLogoIcon, LinkedinLogoIcon } from '@phosphor-icons/react';
import { AUTOR, LINKS_APIS, LINKS_AUTOR } from '../../app/creditos';
import { ButtonLink } from '../../components/Button';
import { Logo } from '../../components/Logo';
import { Sheet } from '../../components/Sheet';
import styles from './AboutSheet.module.css';

// "Sobre o mesa.": autor, links e créditos às APIs.
export function AboutSheet({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  return (
    <Sheet aberto={aberto} onFechar={onFechar} titulo="Sobre o mesa." desktop="modal">
      <div className={styles.sobre}>
        <Logo tamanho="grande" />
        <p>
          Um livro de receitas para a Cozinha e para o Bar, feito para ficar aberto na bancada. Tudo o que você guarda
          fica só neste navegador.
        </p>

        <div className={styles.autor}>
          <p className={styles.feitoPor}>Feito por {AUTOR}</p>
          <div className={styles.links}>
            <ButtonLink para={LINKS_AUTOR.github} externo variante="secundario" icone={<GithubLogoIcon />}>
              GitHub
            </ButtonLink>
            <ButtonLink para={LINKS_AUTOR.linkedin} externo variante="secundario" icone={<LinkedinLogoIcon />}>
              LinkedIn
            </ButtonLink>
          </div>
        </div>

        <div className={styles.creditos}>
          <p>
            Receitas de{' '}
            <a href={LINKS_APIS.themealdb} target="_blank" rel="noopener noreferrer">
              TheMealDB
            </a>{' '}
            e drinks de{' '}
            <a href={LINKS_APIS.thecocktaildb} target="_blank" rel="noopener noreferrer">
              TheCocktailDB
            </a>
            .
          </p>
          <p>Feito com React, TypeScript e Vite.</p>
        </div>
      </div>
    </Sheet>
  );
}
