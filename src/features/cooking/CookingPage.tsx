import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowLeftIcon } from '@phosphor-icons/react';
import type { Receita, Tipo } from '../../api/types';
import { Button, ButtonLink } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { IconButton } from '../../components/IconButton';
import { Skeleton } from '../../components/Skeleton';
import { useRecipe } from '../../hooks/useRecipe';
import { useTituloDaPagina } from '../../hooks/useTituloDaPagina';
import { useWakeLock } from '../../hooks/useWakeLock';
import { progressoDe, useReceitasDoUsuario, useRecipesStore } from '../../store/recipesStore';
import { useUsuarioLogado } from '../../store/userStore';
import { plural } from '../../utils/format';
import { Miniatura } from '../recipe/IngredientList';
import { useVoltar } from '../recipe/useVoltar';
import { FinishCelebration } from './FinishCelebration';
import { ProgressBar } from './ProgressBar';
import { StepList } from './StepList';
import styles from './CookingPage.module.css';

// Duração da celebração antes de ir para Feitas.
export const DURACAO_CELEBRACAO = 1500;

export function CookingPage({ tipo }: { tipo: Tipo }) {
  const { id = '' } = useParams();
  const receita = useRecipe(tipo, id);
  const voltar = useVoltar(`/${tipo}/${id}`);

  // Modo cozinha: a tela não apaga enquanto a receita está aberta.
  useWakeLock(true);
  useTituloDaPagina(receita.data?.nome);

  if (receita.isPending) {
    return (
      <div className={`container ${styles.estado}`} aria-busy="true">
        <p className="visually-hidden" role="status">
          Carregando receita
        </p>
        <Skeleton forma="texto" largura="70%" altura="28px" />
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} forma="texto" altura="20px" largura={`${85 - i * 6}%`} />
        ))}
      </div>
    );
  }

  if (receita.isError || !receita.data) {
    return (
      <div className={`container ${styles.estado}`}>
        <IconButton rotulo="Voltar" icone={<ArrowLeftIcon />} variante="superficie" onClick={voltar} />
        <EmptyState
          role={receita.isError ? 'alert' : 'status'}
          titulo={receita.isError ? 'Não deu para carregar a receita.' : 'Essa receita não está na mesa.'}
          texto={receita.isError ? 'Confira a conexão e tente outra vez.' : 'O endereço pode estar errado.'}
          acao={
            receita.isError ? (
              <Button onClick={() => void receita.refetch()}>Tentar de novo</Button>
            ) : (
              <ButtonLink para={`/${tipo}`}>Voltar para a Home</ButtonLink>
            )
          }
        />
      </div>
    );
  }

  return <Cozinhando receita={receita.data} onVoltar={voltar} />;
}

function Cozinhando({ receita, onVoltar }: { receita: Receita; onVoltar: () => void }) {
  const { tipo, id } = receita;
  const navigate = useNavigate();
  const usuario = useUsuarioLogado();
  const minhas = useReceitasDoUsuario(usuario?.id);
  const alternarIngrediente = useRecipesStore((s) => s.alternarIngrediente);
  const alternarPasso = useRecipesStore((s) => s.alternarPasso);
  const finalizar = useRecipesStore((s) => s.finalizar);

  const listaRef = useRef<HTMLUListElement>(null);
  const [finalizada, setFinalizada] = useState(false);
  const [tremidas, setTremidas] = useState(0);

  const total = receita.ingredientes.length;
  const progresso = progressoDe(minhas, tipo, id);
  const ingredientesMarcados = new Set((progresso?.ingredientesMarcados ?? []).filter((i) => i < total));
  const passosMarcados = new Set((progresso?.passosMarcados ?? []).filter((i) => i < receita.passos.length));
  const faltam = total - ingredientesMarcados.size;
  const rotuloProgresso = `${ingredientesMarcados.size} de ${plural(total, 'ingrediente')}`;

  useEffect(() => {
    if (!finalizada) return;
    const timer = window.setTimeout(() => navigate('/profile?aba=feitas', { replace: true }), DURACAO_CELEBRACAO);
    return () => window.clearTimeout(timer);
  }, [finalizada, navigate]);

  function tentarFinalizar() {
    if (!usuario || finalizada) return;
    if (faltam > 0) {
      // Ainda falta ingrediente: o botão treme e o foco vai para o primeiro que falta.
      setTremidas((n) => n + 1);
      listaRef.current?.querySelector<HTMLInputElement>('input:not(:checked)')?.focus();
      return;
    }
    finalizar(usuario.id, receita);
    setFinalizada(true);
  }

  return (
    <article className={styles.pagina}>
      <header className={styles.topo}>
        <div className={`container ${styles.topoInterno}`}>
          <div className={styles.linhaTitulo}>
            <IconButton rotulo="Voltar" icone={<ArrowLeftIcon />} onClick={onVoltar} />
            <h1 className={styles.nome} lang="en">
              {receita.nome}
            </h1>
          </div>
          <ProgressBar atual={ingredientesMarcados.size} total={total} rotulo={rotuloProgresso} />
        </div>
      </header>

      <div className={`container ${styles.conteudo}`}>
        <section className={styles.secao} aria-labelledby="cozinhar-ingredientes">
          <h2 id="cozinhar-ingredientes" className="section-title">
            Ingredientes
          </h2>
          <StepList
            ref={listaRef}
            rotulo="Ingredientes"
            lang="en"
            marcados={ingredientesMarcados}
            onAlternar={(i) => usuario && alternarIngrediente(usuario.id, receita, i, total)}
            itens={receita.ingredientes.map((ing, i) => ({
              chave: `${ing.nome}-${i}`,
              inicio: <Miniatura src={ing.imagem} />,
              principal: <span className={styles.ingrediente}>{ing.nome}</span>,
              secundario: ing.medida || undefined,
            }))}
          />
        </section>

        {receita.passos.length > 0 && (
          <section className={styles.secao} aria-labelledby="cozinhar-passos">
            <div className={styles.cabecalhoPassos}>
              <h2 id="cozinhar-passos" className="section-title">
                Passos
              </h2>
              <p className={styles.dica}>Marque para acompanhar. Não é obrigatório.</p>
            </div>
            <StepList
              rotulo="Passos"
              lang="en"
              textoLongo
              marcados={passosMarcados}
              onAlternar={(i) => usuario && alternarPasso(usuario.id, receita, i, total)}
              itens={receita.passos.map((passo, i) => ({
                chave: String(i),
                inicio: (
                  <span className={styles.numero} aria-hidden="true">
                    {i + 1}
                  </span>
                ),
                principal: passo,
              }))}
            />
          </section>
        )}
      </div>

      <div className={styles.rodape}>
        <div className={styles.rodapeInterno}>
          <motion.div
            key={tremidas}
            animate={tremidas > 0 ? { x: [0, -8, 8, -6, 6, -3, 0] } : undefined}
            transition={{ duration: 0.4 }}
          >
            <Button
              variante={faltam > 0 ? 'primario' : 'destaque'}
              tamanho="lg"
              larguraTotal
              onClick={tentarFinalizar}
              aria-describedby={faltam > 0 ? 'faltam-dica' : undefined}
            >
              {faltam > 0 ? `Faltam ${plural(faltam, 'ingrediente')}` : 'Finalizar receita'}
            </Button>
          </motion.div>
          {faltam > 0 && (
            <p id="faltam-dica" className="visually-hidden">
              Marque todos os ingredientes para finalizar.
            </p>
          )}
        </div>
      </div>

      {finalizada && <FinishCelebration tipo={tipo} />}
    </article>
  );
}
