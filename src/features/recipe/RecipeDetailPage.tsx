import { useState, type ReactNode } from 'react';
import { useParams } from 'react-router';
import { motion } from 'framer-motion';
import { fotoReduzida } from '../../api/normalize';
import { idTransicaoFoto } from '../../utils/transicao';
import { ArrowLeftIcon, CheckIcon, ShareNetworkIcon } from '@phosphor-icons/react';
import type { Receita, ReceitaResumo, Tipo } from '../../api/types';
import { Button, ButtonLink } from '../../components/Button';
import { ChipInfo } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { FavoriteButton } from '../../components/FavoriteButton';
import { IconButton } from '../../components/IconButton';
import { Skeleton } from '../../components/Skeleton';
import { useRecipe } from '../../hooks/useRecipe';
import { useTituloDaPagina } from '../../hooks/useTituloDaPagina';
import { useToast } from '../../hooks/useToast';
import { ehFavorita, feitaDe, progressoDe, useReceitasDoUsuario, useRecipesStore } from '../../store/recipesStore';
import { useUsuarioLogado } from '../../store/userStore';
import { dataCurta, plural, rotuloTeor } from '../../utils/format';
import { compartilhar } from '../../utils/share';
import { IngredientList } from './IngredientList';
import { Instructions } from './Instructions';
import { Suggestions } from './Suggestions';
import { useVoltar } from './useVoltar';
import { VideoEmbed } from './VideoEmbed';
import styles from './RecipeDetailPage.module.css';

export function RecipeDetailPage({ tipo }: { tipo: Tipo }) {
  const { id = '' } = useParams();
  const receita = useRecipe(tipo, id);
  const voltar = useVoltar(`/${tipo}`);

  useTituloDaPagina(receita.data?.nome);

  if (receita.isPending) return <Carregando tipo={tipo} id={id} onVoltar={voltar} />;

  if (receita.isError) {
    return (
      <Simples onVoltar={voltar}>
        <EmptyState
          role="alert"
          titulo="Não deu para carregar a receita."
          texto="Confira a conexão e tente outra vez."
          acao={<Button onClick={() => void receita.refetch()}>Tentar de novo</Button>}
        />
      </Simples>
    );
  }

  if (!receita.data) {
    return (
      <Simples onVoltar={voltar}>
        <EmptyState
          titulo="Essa receita não está na mesa."
          texto="O endereço pode estar errado, ou ela saiu do cardápio."
          acao={<ButtonLink para={`/${tipo}`}>Voltar para a Home</ButtonLink>}
        />
      </Simples>
    );
  }

  return <Detalhe receita={receita.data} onVoltar={voltar} />;
}

// ---------- Tela carregada ----------

function Detalhe({ receita, onVoltar }: { receita: Receita; onVoltar: () => void }) {
  const { tipo, id } = receita;
  const usuario = useUsuarioLogado();
  const minhas = useReceitasDoUsuario(usuario?.id);
  const alternarFavorita = useRecipesStore((s) => s.alternarFavorita);
  const toast = useToast();
  const [fotoFalhou, setFotoFalhou] = useState(false);

  const favorita = ehFavorita(minhas, tipo, id);
  const progresso = progressoDe(minhas, tipo, id);
  const feita = feitaDe(minhas, tipo, id);

  const alternar = (r: ReceitaResumo) => usuario && alternarFavorita(usuario.id, r);

  async function compartilharReceita() {
    const url = `${window.location.origin}/${tipo}/${id}`;
    const resultado = await compartilhar({ titulo: `${receita.nome} · mesa.`, url });
    if (resultado === 'copiado') toast('Link copiado');
    else if (resultado === 'erro') toast('Não deu para copiar o link');
  }

  const chips = [
    receita.categoria && { texto: receita.categoria, ingles: true },
    receita.pais && { texto: receita.pais, ingles: true },
    receita.teorAlcoolico && { texto: rotuloTeor(receita.teorAlcoolico), ingles: false },
    receita.copo && { texto: receita.copo, ingles: true },
    ...receita.tags.map((t) => ({ texto: t, ingles: true })),
  ].filter((c): c is { texto: string; ingles: boolean } => Boolean(c));

  // No hero, a foto /preview (já em cache pelo card) segura o lugar enquanto a grande carrega.
  return (
    <article className={styles.pagina}>
      <div className={styles.barra}>
        <IconButton rotulo="Voltar" icone={<ArrowLeftIcon />} variante="sobreFoto" onClick={onVoltar} />
        <div className={styles.acoes}>
          <IconButton
            rotulo="Compartilhar"
            icone={<ShareNetworkIcon />}
            variante="sobreFoto"
            onClick={() => void compartilharReceita()}
          />
          <FavoriteButton favorita={favorita} onAlternar={() => alternar(receita)} />
        </div>
      </div>

      <div className={styles.grade}>
        <div className={styles.colunaA}>
          <Hero tipo={tipo} id={id}>
            {!fotoFalhou && (
              <>
                <img src={fotoReduzida(receita.foto)} alt="" width={700} height={700} className={styles.previa} />
                <img
                  src={receita.foto}
                  alt={receita.nome}
                  lang="en"
                  width={700}
                  height={700}
                  fetchPriority="high"
                  onError={() => setFotoFalhou(true)}
                />
              </>
            )}
          </Hero>
          <div className={styles.ingredientes}>
            <IngredientList ingredientes={receita.ingredientes} />
          </div>
        </div>

        <div className={styles.colunaB}>
          <header className={styles.titulo}>
            <h1 className={styles.nome} lang="en">
              {receita.nome}
            </h1>
            {chips.length > 0 && (
              <ul role="list" className={styles.chips} aria-label="Sobre a receita">
                {chips.map((c, i) => (
                  <li key={`${c.texto}-${i}`}>
                    <ChipInfo lang={c.ingles ? 'en' : undefined}>{c.texto}</ChipInfo>
                  </li>
                ))}
              </ul>
            )}
          </header>
          <div className={styles.preparo}>
            <Instructions passos={receita.passos} />
          </div>
          {receita.youtubeId && (
            <div className={styles.video}>
              <VideoEmbed youtubeId={receita.youtubeId} nome={receita.nome} />
            </div>
          )}
        </div>
      </div>

      <div className={styles.sugestoes}>
        <Suggestions
          tipo={tipo}
          idReceita={id}
          ehFavorita={(r) => ehFavorita(minhas, r.tipo, r.id)}
          onAlternarFavorita={alternar}
        />
      </div>

      <div className={styles.cta}>
        <div className={styles.ctaInterno}>
          {progresso ? (
            <>
              <p className={styles.ctaMeta}>
                {progresso.ingredientesMarcados.length} de {plural(progresso.totalIngredientes, 'ingrediente')}
              </p>
              <ButtonLink para="cook" variante="destaque" tamanho="lg" className={styles.ctaBotao}>
                Continuar receita
              </ButtonLink>
            </>
          ) : feita ? (
            <>
              <p className={styles.selo}>
                <CheckIcon aria-hidden="true" weight="bold" />
                Feita em {dataCurta(feita.feitaEm)}
              </p>
              <ButtonLink para="cook" variante="primario" tamanho="lg" className={styles.ctaBotao}>
                Fazer de novo
              </ButtonLink>
            </>
          ) : (
            <ButtonLink para="cook" variante="destaque" tamanho="lg" className={styles.ctaBotao}>
              Começar receita
            </ButtonLink>
          )}
        </div>
      </div>
    </article>
  );
}

// ---------- Estados ----------

function Simples({ onVoltar, children }: { onVoltar: () => void; children: ReactNode }) {
  return (
    <div className={`container ${styles.simples}`}>
      <IconButton rotulo="Voltar" icone={<ArrowLeftIcon />} variante="superficie" onClick={onVoltar} />
      {children}
    </div>
  );
}

// Foto principal; compartilha o layoutId com a foto do card, que cresce até aqui.
function Hero({ tipo, id, children }: { tipo: Tipo; id: string; children: ReactNode }) {
  return (
    <motion.div
      className={styles.hero}
      layoutId={idTransicaoFoto(tipo, id)}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Carregando({ tipo, id, onVoltar }: { tipo: Tipo; id: string; onVoltar: () => void }) {
  return (
    <div className={styles.pagina} aria-busy="true">
      <p className="visually-hidden" role="status">
        Carregando receita
      </p>
      <div className={styles.barra}>
        <IconButton rotulo="Voltar" icone={<ArrowLeftIcon />} variante="sobreFoto" onClick={onVoltar} />
      </div>
      <div className={styles.grade}>
        <div className={styles.colunaA}>
          <Hero tipo={tipo} id={id}>
            <Skeleton className={styles.heroEsqueleto} />
          </Hero>
        </div>
        <div className={styles.colunaB}>
          <div className={styles.titulo}>
            <Skeleton forma="texto" largura="80%" altura="36px" />
            <Skeleton forma="texto" largura="50%" altura="28px" />
          </div>
          <div className={styles.preparo}>
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} forma="texto" largura={`${90 - i * 10}%`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
