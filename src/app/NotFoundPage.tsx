import { Link } from 'react-router';
import { ButtonLink } from '../components/Button';
import { Logo } from '../components/Logo';
import { useTituloDaPagina } from '../hooks/useTituloDaPagina';
import { useTipoAtual } from './tipoAtual';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  const tipo = useTipoAtual();
  useTituloDaPagina('Página não encontrada');

  return (
    <div className={`container ${styles.pagina}`}>
      <Link to={`/${tipo}`} className={styles.logo} aria-label="mesa., ir para a Home">
        <Logo />
      </Link>
      <section className={styles.conteudo}>
        <h1 className="display">
          Essa página saiu da <em>mesa</em>.
        </h1>
        <p className={styles.descricao}>O endereço não existe ou mudou de lugar.</p>
        <ButtonLink para={`/${tipo}`} tamanho="lg">
          Voltar para a Home
        </ButtonLink>
      </section>
    </div>
  );
}
