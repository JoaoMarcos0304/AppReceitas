import { createContext, useContext } from 'react';
import type { ToastItem } from '../components/Toast';

export type MostrarToast = (mensagem: string, opcoes?: Omit<ToastItem, 'id' | 'mensagem'>) => void;

export const ToastContext = createContext<MostrarToast | null>(null);

// Mostra um toast no rodapé: `toast('Link copiado')`.
export function useToast(): MostrarToast {
  const mostrar = useContext(ToastContext);
  if (!mostrar) throw new Error('useToast precisa estar dentro de <ToastProvider>.');
  return mostrar;
}
