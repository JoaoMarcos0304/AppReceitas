import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';

// Volta no histórico quando há uma tela anterior do app; se a pessoa abriu
// o link direto, vai para o destino informado.
export function useVoltar(destinoPadrao: string) {
  const navigate = useNavigate();
  const { key } = useLocation();

  return useCallback(() => {
    if (key !== 'default' && window.history.length > 1) navigate(-1);
    else navigate(destinoPadrao, { replace: true });
  }, [key, navigate, destinoPadrao]);
}
