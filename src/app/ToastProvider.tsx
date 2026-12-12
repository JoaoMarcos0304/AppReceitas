import { useCallback, useState, type ReactNode } from 'react';
import { ToastViewport, type ToastItem } from '../components/Toast';
import { ToastContext, type MostrarToast } from '../hooks/useToast';

// Guarda a fila de toasts e renderiza a região aria-live. Mostra até 2 por vez.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const mostrar = useCallback<MostrarToast>((mensagem, opcoes) => {
    const id = crypto.randomUUID();
    setToasts((atuais) => [...atuais, { id, mensagem, ...opcoes }].slice(-2));
  }, []);

  const dispensar = useCallback((id: string) => {
    setToasts((atuais) => atuais.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={mostrar}>
      {children}
      <ToastViewport toasts={toasts} onDispensar={dispensar} />
    </ToastContext.Provider>
  );
}
