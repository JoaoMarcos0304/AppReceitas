import { Suspense, useEffect, useState } from 'react';
import { Link, Outlet, ScrollRestoration, useLocation, useMatches } from 'react-router';
import { AMBIENTE_POR_TIPO, tipoDaRota } from './ambiente';
import { TipoAtualContext } from './tipoAtual';
import type { Tipo } from '../api/types';
import { AmbienteToggle } from '../components/AmbienteToggle';
import { Avatar } from '../components/Avatar';
import { Logo } from '../components/Logo';
import { useUsuarioLogado } from '../store/userStore';
import styles from './AppLayout.module.css';

export type RouteHandle = { header?: boolean };

// Raiz de todas as rotas. Aplica `data-ambiente` no <html> a partir da rota
// (/meals → cozinha, /drinks → bar). Telas sem tipo (Perfil, Login, 404)
// herdam o último ambiente visitado.
export function AppLayout() {
  const { pathname } = useLocation();
  const matches = useMatches();
  const tipoAtual = tipoDaRota(pathname);

  const [ultimoTipo, setUltimoTipo] = useState<Tipo>(tipoAtual ?? 'meals');
  if (tipoAtual && tipoAtual !== ultimoTipo) {
    setUltimoTipo(tipoAtual);
  }
  const tipo = tipoAtual ?? ultimoTipo;

  useEffect(() => {
    document.documentElement.dataset.ambiente = AMBIENTE_POR_TIPO[tipo];
  }, [tipo]);

  // A rota mais específica que define `header` decide (Detalhes e Em andamento têm o próprio topo).
  const handles = matches.map((m) => m.handle as RouteHandle | undefined);
  const comHeader = Boolean(handles.reverse().find((h) => h?.header !== undefined)?.header);

  // ScrollRestoration: volta para a mesma altura da página ao retornar (ex.: Detalhes → Home).
  return (
    <TipoAtualContext.Provider value={tipo}>
      <a href="#conteudo" className={styles.pular}>
        Pular para o conteúdo
      </a>
      {comHeader && <Header tipo={tipo} />}
      <main id="conteudo" tabIndex={-1} className={comHeader ? styles.main : styles.mainSemHeader}>
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </main>
      <ScrollRestoration />
    </TipoAtualContext.Provider>
  );
}

function Header({ tipo }: { tipo: Tipo }) {
  const rolou = useRolou(8);
  // O header só aparece nas rotas protegidas, então sempre há usuário.
  const usuario = useUsuarioLogado() ?? { nome: '', avatar: undefined };

  return (
    <header className={styles.header} data-rolou={rolou || undefined}>
      <div className={`container ${styles.headerInner}`}>
        <Link to={`/${tipo}`} className={styles.logo} aria-label="mesa., ir para a Home">
          <Logo />
        </Link>

        <AmbienteToggle valor={tipo} />

        <Link to="/profile" className={styles.perfil} aria-label={`Abrir perfil de ${usuario.nome}`}>
          <Avatar nome={usuario.nome} url={usuario.avatar} />
        </Link>
      </div>
    </header>
  );
}

function useRolou(limite: number) {
  const [rolou, setRolou] = useState(false);

  useEffect(() => {
    const verificar = () => setRolou(window.scrollY > limite);
    verificar();
    window.addEventListener('scroll', verificar, { passive: true });
    return () => window.removeEventListener('scroll', verificar);
  }, [limite]);

  return rolou;
}
