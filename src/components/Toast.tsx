import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import styles from './Toast.module.css';

export type ToastItem = {
  id: string;
  mensagem: string;
  acao?: { rotulo: string; onClick: () => void };
  // Em ms. Padrão: 2500 (5000 quando há ação).
  duracao?: number;
};

export type ToastViewportProps = {
  toasts: ToastItem[];
  onDispensar: (id: string) => void;
};

// Região aria-live sempre presente no DOM, para o leitor de tela anunciar
// cada toast que entra.
export function ToastViewport({ toasts, onDispensar }: ToastViewportProps) {
  return (
    <div className={styles.viewport} aria-live="polite" aria-atomic="false">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onDispensar={onDispensar} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function Toast({ toast, onDispensar }: { toast: ToastItem; onDispensar: (id: string) => void }) {
  const [pausado, setPausado] = useState(false);
  const duracao = toast.duracao ?? (toast.acao ? 5000 : 2500);

  useEffect(() => {
    if (pausado) return;
    const timer = window.setTimeout(() => onDispensar(toast.id), duracao);
    return () => window.clearTimeout(timer);
  }, [pausado, duracao, toast.id, onDispensar]);

  return (
    <motion.div
      layout
      className={styles.toast}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }}
      transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
      onPointerEnter={() => setPausado(true)}
      onPointerLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      <span className={styles.mensagem}>{toast.mensagem}</span>
      {toast.acao && (
        <button
          type="button"
          className={styles.acao}
          onClick={() => {
            toast.acao?.onClick();
            onDispensar(toast.id);
          }}
        >
          {toast.acao.rotulo}
        </button>
      )}
    </motion.div>
  );
}
