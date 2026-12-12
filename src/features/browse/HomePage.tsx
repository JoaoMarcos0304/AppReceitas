import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ShuffleIcon, SlidersHorizontalIcon } from '@phosphor-icons/react';
import { temConsulta } from '../../api/client';
import type { Consulta, ReceitaResumo, Tipo } from '../../api/types';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { useCategorias, useConsultaDaUrl, useGrupos } from '../../hooks/useFilters';
import { usePrefetchReceita } from '../../hooks/useRecipe';
import { useAleatorias, useBuscaReceitas } from '../../hooks/useRecipes';
import { useTituloDaPagina } from '../../hooks/useTituloDaPagina';
import { ehFavorita, useReceitasDoUsuario, useRecipesStore } from '../../store/recipesStore';
import { useUsuarioLogado } from '../../store/userStore';
import { contarResultados, primeiroNome, rotuloTeor, saudacao, TEORES } from '../../utils/format';
import { CategoryChips, type OpcaoChip } from './CategoryChips';
import { FilterSheet } from './FilterSheet';
import { RecipeGrid, RecipeGridSkeleton } from './RecipeGrid';
import { SearchBar } from './SearchBar';
import styles from './HomePage.module.css';

const TITULOS: Record<Tipo, ReactNode> = {
  meals: (
    <>
      O que vai pro <em>fogo</em> hoje?
    </>
  ),
  drinks: (
    <>
      E pra <em>acompanhar?</em>
    </>
  ),
};

const POR_PAGINA = 24;

export function HomePage({ tipo }: { tipo: Tipo }) {
  useTituloDaPagina(tipo === 'meals' ? 'Cozinha' : 'Bar');
  const usuario = useUsuarioLogado();
  const minhas = useReceitasDoUsuario(usuario?.id);
  const alternarFavorita = useRecipesStore((s) => s.alternarFavorita);
  const prefetch = usePrefetchReceita();

  const { consulta, definir, limpar, sorteio, novoSorteio, filtrosAtivos } = useConsultaDaUrl(tipo);
  const buscando = temConsulta(consulta);

  const aleatorias = useAleatorias(tipo, { sorteio, ativo: !buscando });
  const busca = useBuscaReceitas(tipo, consulta);
  const query = buscando ? busca : aleatorias;

  const categorias = useCategorias(tipo);
  const grupos = useGrupos(tipo);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);

  // Paginação no cliente: volta para 24 quando a consulta muda.
  const chaveConsulta = JSON.stringify(consulta);
  const [visiveis, setVisiveis] = useState(POR_PAGINA);
  const [chaveAnterior, setChaveAnterior] = useState(chaveConsulta);
  if (chaveConsulta !== chaveAnterior) {
    setChaveAnterior(chaveConsulta);
    setVisiveis(POR_PAGINA);
  }

  const receitas = query.data ?? [];
  const mostradas = buscando ? receitas.slice(0, visiveis) : receitas;
  const carregandoPrimeiraVez = query.isPending && query.fetchStatus !== 'idle';

  const chips = opcoesDeChip(tipo, categorias.data ?? []);
  const chipAtivo = chipDaConsulta(consulta);

  function escolherChip(id: string | null) {
    if (!id) return definir({ categoria: undefined, grupo: undefined });
    const valor = id.slice(2);
    if (id.startsWith('g:')) definir({ grupo: valor, categoria: undefined });
    else definir({ categoria: valor, grupo: undefined });
  }

  return (
    <div className={`container ${styles.home}`}>
      <header className={styles.topo}>
        {usuario && (
          <p className={styles.saudacao}>
            {saudacao()}, {primeiroNome(usuario.nome)}
          </p>
        )}
        <motion.h1
          className="display"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {TITULOS[tipo]}
        </motion.h1>
      </header>

      <div className={styles.controles}>
        <SearchBar
          modo={consulta.modo}
          termo={consulta.termo}
          onBuscar={(termo) => definir({ termo })}
          onMudarModo={(modo) => definir({ modo })}
        />
        <CategoryChips
          opcoes={chips}
          ativo={chipAtivo}
          onEscolher={escolherChip}
          carregando={categorias.isPending}
        />
      </div>

      <section className={styles.resultados} aria-labelledby="rotulo-resultados" aria-busy={query.isFetching}>
        <div className={styles.barra}>
          <p id="rotulo-resultados" className={styles.rotulo} aria-live="polite">
            {rotuloResultados(tipo, consulta, buscando, query.isSuccess ? receitas.length : null)}
          </p>
          <div className={styles.acoes}>
            {buscando ? (
              <Button variante="fantasma" onClick={limpar}>
                Limpar busca
              </Button>
            ) : (
              <Button variante="fantasma" icone={<ShuffleIcon />} onClick={novoSorteio} disabled={query.isFetching}>
                Me surpreenda
              </Button>
            )}
            <Button
              variante="secundario"
              icone={<SlidersHorizontalIcon />}
              onClick={() => setFiltrosAbertos(true)}
              aria-haspopup="dialog"
            >
              Filtros
              {filtrosAtivos > 0 && (
                <>
                  <span className={styles.contador} aria-hidden="true">
                    {filtrosAtivos}
                  </span>
                  <span className="visually-hidden">, {filtrosAtivos} {filtrosAtivos === 1 ? 'ativo' : 'ativos'}</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {carregandoPrimeiraVez ? (
          <>
            <p className="visually-hidden" role="status">
              Carregando receitas
            </p>
            <RecipeGridSkeleton />
          </>
        ) : query.isError && receitas.length === 0 ? (
          <EmptyState
            role="alert"
            titulo="Não deu para carregar as receitas."
            texto="Confira a conexão e tente outra vez."
            acao={
              <Button variante="primario" onClick={() => void query.refetch()}>
                Tentar de novo
              </Button>
            }
          />
        ) : receitas.length === 0 ? (
          <Vazio consulta={consulta} onMudarModo={(modo) => definir({ modo })} onLimpar={limpar} />
        ) : (
          <>
            <RecipeGrid
              receitas={mostradas}
              ehFavorita={(r) => ehFavorita(minhas, r.tipo, r.id)}
              onAlternarFavorita={(r: ReceitaResumo) => usuario && alternarFavorita(usuario.id, r)}
              onIntencao={(r) => prefetch(r.tipo, r.id)}
              esmaecido={query.isPlaceholderData || (query.isFetching && !buscando)}
              inicioDaLeva={visiveis - POR_PAGINA}
            />
            {buscando && receitas.length > visiveis && (
              <div className={styles.mais}>
                <Button variante="secundario" onClick={() => setVisiveis((v) => v + POR_PAGINA)}>
                  Ver mais
                </Button>
                <p className={styles.meta}>
                  Mostrando {visiveis} de {receitas.length}
                </p>
              </div>
            )}
          </>
        )}
      </section>

      <FilterSheet
        aberto={filtrosAbertos}
        onFechar={() => setFiltrosAbertos(false)}
        tipo={tipo}
        categorias={categorias.data ?? []}
        grupos={grupos.data ?? []}
        valor={{ categoria: consulta.categoria, grupo: consulta.grupo }}
        onAplicar={(f) => definir({ categoria: f.categoria, grupo: f.grupo })}
      />
    </div>
  );
}

// ---------- Partes ----------

function Vazio({
  consulta,
  onMudarModo,
  onLimpar,
}: {
  consulta: Consulta;
  onMudarModo: (modo: Consulta['modo']) => void;
  onLimpar: () => void;
}) {
  const termo = consulta.termo.trim();

  if (!termo) {
    return (
      <EmptyState
        titulo="Nenhuma receita com esses filtros."
        texto="Tente outra combinação ou volte para tudo."
        acao={<Button onClick={onLimpar}>Limpar filtros</Button>}
      />
    );
  }

  const sugestao =
    consulta.modo === 'nome'
      ? { texto: 'Que tal procurar por ingrediente?', modo: 'ingrediente' as const, botao: 'Buscar por ingrediente' }
      : consulta.modo === 'ingrediente'
        ? { texto: 'Os ingredientes estão em inglês: tente “chicken” ou “lime”. Ou procure pelo nome.', modo: 'nome' as const, botao: 'Buscar por nome' }
        : { texto: 'Confira o que foi digitado ou procure pelo nome.', modo: 'nome' as const, botao: 'Buscar por nome' };

  return (
    <EmptyState
      titulo={<>Nada com “{termo}”.</>}
      texto={sugestao.texto}
      acao={<Button onClick={() => onMudarModo(sugestao.modo)}>{sugestao.botao}</Button>}
    />
  );
}

function opcoesDeChip(tipo: Tipo, categorias: string[]): OpcaoChip[] {
  const deCategoria = categorias.map((c) => ({ id: `c:${c}`, rotulo: c, lang: 'en' }));
  if (tipo === 'meals') return deCategoria;
  return [...TEORES.map((t) => ({ id: `g:${t}`, rotulo: rotuloTeor(t) })), ...deCategoria];
}

// Chip ativo: só quando há um filtro só. Com dois, nenhum chip representa a consulta.
function chipDaConsulta({ categoria, grupo }: Consulta): string | null {
  if (categoria && grupo) return 'varios';
  if (categoria) return `c:${categoria}`;
  if (grupo) return `g:${grupo}`;
  return null;
}

function rotuloResultados(tipo: Tipo, consulta: Consulta, buscando: boolean, total: number | null): ReactNode {
  if (!buscando) return 'Sorteados pra você';
  if (total === null) return 'Buscando…';

  const termo = consulta.termo.trim();
  const filtros = [consulta.categoria, consulta.grupo && (tipo === 'drinks' ? rotuloTeor(consulta.grupo) : consulta.grupo)]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      {contarResultados(total)}
      {termo && (
        <>
          {' '}
          para <strong>{termo}</strong>
        </>
      )}
      {filtros && <> em {filtros}</>}
    </>
  );
}
