import { useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { CaretRightIcon, PencilSimpleIcon, SignOutIcon } from '@phosphor-icons/react';
import type { ReceitaResumo, Tipo } from '../../api/types';
import { useTipoAtual } from '../../app/tipoAtual';
import { Avatar } from '../../components/Avatar';
import { Button, ButtonLink } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { Sheet } from '../../components/Sheet';
import { useTituloDaPagina } from '../../hooks/useTituloDaPagina';
import { useToast } from '../../hooks/useToast';
import { ehFavorita, useReceitasDoUsuario, useRecipesStore, type ReceitasDoUsuario } from '../../store/recipesStore';
import { useUserStore, useUsuarioLogado, type Usuario } from '../../store/userStore';
import { dataCurta, mesAno, metadadoDoCard, plural } from '../../utils/format';
import { AboutSheet } from './AboutSheet';
import { EditProfileSheet } from './EditProfileSheet';
import { RecipeShelf, type ItemEstante } from './RecipeShelf';
import styles from './ProfilePage.module.css';

type Aba = 'favoritas' | 'feitas' | 'andamento';
type FiltroAmbiente = 'tudo' | Tipo;

const ABAS: { id: Aba; rotulo: string }[] = [
  { id: 'favoritas', rotulo: 'Favoritas' },
  { id: 'feitas', rotulo: 'Feitas' },
  { id: 'andamento', rotulo: 'Em andamento' },
];

const FILTROS: { id: FiltroAmbiente; rotulo: string }[] = [
  { id: 'tudo', rotulo: 'Tudo' },
  { id: 'meals', rotulo: 'Cozinha' },
  { id: 'drinks', rotulo: 'Bar' },
];

export function ProfilePage() {
  const usuario = useUsuarioLogado();
  useTituloDaPagina('Perfil');
  // A rota é protegida: sem usuário, o guarda já redirecionou.
  if (!usuario) return null;
  return <Perfil usuario={usuario} />;
}

function Perfil({ usuario }: { usuario: Usuario }) {
  const navigate = useNavigate();
  const toast = useToast();
  const tipoAtual = useTipoAtual();
  const sair = useUserStore((s) => s.sair);
  const minhas = useReceitasDoUsuario(usuario.id);
  const alternarFavorita = useRecipesStore((s) => s.alternarFavorita);
  const restaurarFavorita = useRecipesStore((s) => s.restaurarFavorita);

  const [params, setParams] = useSearchParams();
  const aba = (ABAS.find((a) => a.id === params.get('aba'))?.id ?? 'favoritas') as Aba;
  const filtroUrl = params.get('filtro');
  const filtro: FiltroAmbiente = filtroUrl === 'meals' || filtroUrl === 'drinks' ? filtroUrl : 'tudo';

  const [editando, setEditando] = useState(false);
  const [sobreAberto, setSobreAberto] = useState(false);
  const [confirmandoSaida, setConfirmandoSaida] = useState(false);
  const abasRef = useRef<HTMLDivElement>(null);

  const emAndamento = Object.values(minhas.emAndamento);

  function definirParam(chave: 'aba' | 'filtro', valor: string | null) {
    setParams(
      (atual) => {
        const proximo = new URLSearchParams(atual);
        if (valor) proximo.set(chave, valor);
        else proximo.delete(chave);
        return proximo;
      },
      { replace: true, preventScrollReset: true },
    );
  }

  // Favoritar/desfavoritar; desfavoritar oferece "Desfazer".
  function alternar(r: ReceitaResumo) {
    const indice = minhas.favoritas.findIndex((f) => f.tipo === r.tipo && f.id === r.id);
    const removida = indice >= 0 ? minhas.favoritas[indice] : null;
    alternarFavorita(usuario.id, r);
    if (removida) {
      toast('Removida das favoritas', {
        acao: { rotulo: 'Desfazer', onClick: () => restaurarFavorita(usuario.id, removida, indice) },
      });
    }
  }

  function confirmarSaida() {
    // Vai para o login antes de limpar a sessão (sem guardar /profile como origem).
    navigate('/', { replace: true });
    sair();
  }

  // Teclado nas abas: setas, Home e End.
  function navegarAbas(e: KeyboardEvent<HTMLDivElement>) {
    const atual = ABAS.findIndex((a) => a.id === aba);
    const proximo =
      e.key === 'ArrowRight'
        ? (atual + 1) % ABAS.length
        : e.key === 'ArrowLeft'
          ? (atual - 1 + ABAS.length) % ABAS.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? ABAS.length - 1
              : null;
    if (proximo === null) return;
    e.preventDefault();
    definirParam('aba', ABAS[proximo].id === 'favoritas' ? null : ABAS[proximo].id);
    abasRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[proximo]?.focus();
  }

  const itens = itensDaAba(aba, minhas).filter(({ receita }) => filtro === 'tudo' || receita.tipo === filtro);

  return (
    <div className={`container ${styles.perfil}`}>
      <header className={styles.topo}>
        <Avatar nome={usuario.nome} url={usuario.avatar} tamanho="lg" />
        <div className={styles.identidade}>
          <h1 className={styles.nome}>{usuario.nome}</h1>
          <p className={styles.desde}>na mesa desde {mesAno(usuario.criadoEm)}</p>
        </div>
      </header>

      <dl className={styles.numeros}>
        <div>
          <dt>favoritas</dt>
          <dd>{minhas.favoritas.length}</dd>
        </div>
        <div>
          <dt>feitas</dt>
          <dd>{minhas.feitas.length}</dd>
        </div>
        <div>
          <dt>em andamento</dt>
          <dd>{emAndamento.length}</dd>
        </div>
      </dl>

      <div className={styles.acoes}>
        <Button variante="secundario" icone={<PencilSimpleIcon />} onClick={() => setEditando(true)} aria-haspopup="dialog">
          Editar perfil
        </Button>
        <Button variante="fantasma" icone={<SignOutIcon />} onClick={() => setConfirmandoSaida(true)} aria-haspopup="dialog">
          Sair
        </Button>
      </div>

      <section className={styles.estante}>
        <div ref={abasRef} role="tablist" aria-label="Suas receitas" className={styles.abas} onKeyDown={navegarAbas}>
          {ABAS.map((a) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              id={`aba-${a.id}`}
              aria-selected={aba === a.id}
              aria-controls="painel-estante"
              tabIndex={aba === a.id ? 0 : -1}
              className={styles.aba}
              onClick={() => definirParam('aba', a.id === 'favoritas' ? null : a.id)}
            >
              {a.rotulo}
            </button>
          ))}
        </div>

        <div id="painel-estante" role="tabpanel" aria-labelledby={`aba-${aba}`} className={styles.painel}>
          <div className={styles.filtros} role="group" aria-label="Filtrar por ambiente">
            {FILTROS.map((f) => (
              <Chip key={f.id} ativo={filtro === f.id} onClick={() => definirParam('filtro', f.id === 'tudo' ? null : f.id)}>
                {f.rotulo}
              </Chip>
            ))}
          </div>

          {itens.length === 0 ? (
            <Vazio aba={aba} tipo={filtro === 'tudo' ? tipoAtual : filtro} />
          ) : (
            <RecipeShelf
              // Trocar de aba ou filtro troca a estante inteira; a animação de saída fica para quem desfavoritou.
              key={`${aba}:${filtro}`}
              rotulo={ABAS.find((a) => a.id === aba)!.rotulo}
              itens={itens}
              ehFavorita={(r) => ehFavorita(minhas, r.tipo, r.id)}
              onAlternarFavorita={alternar}
            />
          )}
        </div>
      </section>

      <button type="button" className={styles.sobre} onClick={() => setSobreAberto(true)} aria-haspopup="dialog">
        <span>Sobre o mesa.</span>
        <CaretRightIcon aria-hidden="true" />
      </button>

      <EditProfileSheet aberto={editando} onFechar={() => setEditando(false)} usuario={usuario} />
      <AboutSheet aberto={sobreAberto} onFechar={() => setSobreAberto(false)} />
      <Sheet
        aberto={confirmandoSaida}
        onFechar={() => setConfirmandoSaida(false)}
        titulo="Sair da mesa?"
        desktop="modal"
        rodape={
          <>
            <Button variante="secundario" onClick={() => setConfirmandoSaida(false)}>
              Ficar
            </Button>
            <Button onClick={confirmarSaida}>Sair</Button>
          </>
        }
      >
        <p className={styles.textoSair}>Suas receitas continuam salvas neste navegador.</p>
      </Sheet>
    </div>
  );
}

// ---------- Dados e estados ----------

function itensDaAba(aba: Aba, minhas: ReceitasDoUsuario): ItemEstante[] {
  if (aba === 'favoritas') {
    return minhas.favoritas.map((f) => {
      const meta = metadadoDoCard(f);
      return { receita: f, href: `/${f.tipo}/${f.id}`, metadado: meta.texto, metadadoEmIngles: meta.emIngles };
    });
  }
  if (aba === 'feitas') {
    return minhas.feitas.map((f) => ({
      receita: f,
      href: `/${f.tipo}/${f.id}`,
      metadado: `Feita em ${dataCurta(f.feitaEm)}`,
      metadadoEmIngles: false,
    }));
  }
  return Object.values(minhas.emAndamento)
    .sort((a, b) => b.iniciadaEm.localeCompare(a.iniciadaEm))
    .map((p) => ({
      receita: p,
      // Em andamento leva direto para continuar.
      href: `/${p.tipo}/${p.id}/cook`,
      metadado: `${p.ingredientesMarcados.length} de ${plural(p.totalIngredientes, 'ingrediente')}`,
      metadadoEmIngles: false,
      progresso: { atual: p.ingredientesMarcados.length, total: p.totalIngredientes },
    }));
}

const VAZIOS: Record<Aba, { titulo: string; texto: string }> = {
  favoritas: {
    titulo: 'Nenhuma favorita ainda.',
    texto: 'Toque no coração de uma receita para guardá-la aqui.',
  },
  feitas: {
    titulo: 'Nenhuma receita feita ainda.',
    texto: 'Escolha uma e bote a mão na massa.',
  },
  andamento: {
    titulo: 'Nada no fogo agora.',
    texto: 'Quando você começar uma receita, ela espera por você aqui.',
  },
};

function Vazio({ aba, tipo }: { aba: Aba; tipo: Tipo }) {
  const { titulo, texto } = VAZIOS[aba];
  return (
    <EmptyState
      titulo={titulo}
      texto={texto}
      acao={<ButtonLink para={`/${tipo}`}>{tipo === 'meals' ? 'Ir para a Cozinha' : 'Ir para o Bar'}</ButtonLink>}
    />
  );
}
