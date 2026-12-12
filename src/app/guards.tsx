import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { precarregarTelas } from './telas';
import { useUserStore } from '../store/userStore';
import { destinoAposLogin, type EstadoRedirecionamento } from './redirect';

// Rotas logadas: sem usuário no store, volta para o login (guardando de onde veio).
export function ExigeLogin() {
  const logado = useUserStore((s) => s.logadoId !== null);
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (logado) precarregarTelas();
  }, [logado]);

  if (!logado) {
    const estado: EstadoRedirecionamento = { de: pathname + search };
    return <Navigate to="/" replace state={estado} />;
  }
  return <Outlet />;
}

// Login: quem já está logado vai para a origem guardada ou para a Home.
export function SoDeslogado() {
  const logado = useUserStore((s) => s.logadoId !== null);
  const { state } = useLocation();
  return logado ? <Navigate to={destinoAposLogin(state)} replace /> : <Outlet />;
}
