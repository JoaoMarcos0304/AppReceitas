import { useEffect, useId, useState, type FormEvent } from 'react';
import { CaretDownIcon, MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import type { ModoBusca } from '../../api/types';
import { IconButton } from '../../components/IconButton';
import styles from './SearchBar.module.css';

const DEBOUNCE_MS = 400;

const MODOS: { valor: ModoBusca; rotulo: string; placeholder: string }[] = [
  { valor: 'nome', rotulo: 'Nome', placeholder: 'Buscar por nome, ingrediente, país…' },
  { valor: 'ingrediente', rotulo: 'Ingrediente', placeholder: 'Ingrediente em inglês, ex.: chicken' },
  { valor: 'letra', rotulo: 'Primeira letra', placeholder: 'Uma letra, ex.: b' },
  { valor: 'id', rotulo: 'ID', placeholder: 'Número da receita, ex.: 52771' },
];

export type SearchBarProps = {
  modo: ModoBusca;
  // Termo que está na URL.
  termo: string;
  onBuscar: (termo: string) => void;
  onMudarModo: (modo: ModoBusca) => void;
};

// Busca com debounce de 400 ms (Primeira letra é imediata e aceita 1 caractere).
// O texto digitado fica local; só o termo "assentado" vai para a URL.
export function SearchBar({ modo, termo, onBuscar, onMudarModo }: SearchBarProps) {
  const idModo = useId();
  const [valor, setValor] = useState(termo);
  const [emitido, setEmitido] = useState(termo);
  const [termoAnterior, setTermoAnterior] = useState(termo);

  // A URL mudou por fora (Limpar, voltar no histórico): o campo acompanha.
  if (termo !== termoAnterior) {
    setTermoAnterior(termo);
    if (termo !== emitido) {
      setValor(termo);
      setEmitido(termo);
    }
  }

  const emitir = (texto: string) => {
    setEmitido(texto);
    onBuscar(texto);
  };

  useEffect(() => {
    if (valor === emitido) return;
    const timer = window.setTimeout(
      () => {
        setEmitido(valor);
        onBuscar(valor);
      },
      modo === 'letra' ? 0 : DEBOUNCE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [valor, emitido, modo, onBuscar]);

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (valor !== emitido) emitir(valor);
  }

  const atual = MODOS.find((m) => m.valor === modo) ?? MODOS[0];

  return (
    <form role="search" className={styles.busca} onSubmit={enviar}>
      <div className={styles.campo}>
        <MagnifyingGlassIcon className={styles.lupa} aria-hidden="true" />
        <input
          type="search"
          className={styles.input}
          aria-label={`Buscar receitas por ${atual.rotulo.toLowerCase()}`}
          placeholder={atual.placeholder}
          value={valor}
          maxLength={modo === 'letra' ? 1 : undefined}
          inputMode={modo === 'id' ? 'numeric' : 'search'}
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setValor(e.target.value)}
        />
        {valor && (
          <IconButton
            rotulo="Limpar busca"
            icone={<XIcon />}
            className={styles.limpar}
            onClick={() => {
              setValor('');
              emitir('');
            }}
          />
        )}
      </div>

      <div className={styles.modo}>
        <label htmlFor={idModo} className="visually-hidden">
          Buscar por
        </label>
        <select
          id={idModo}
          className={styles.select}
          value={modo}
          onChange={(e) => {
            const novo = e.target.value as ModoBusca;
            if (novo === 'letra' && valor.length > 1) {
              const letra = Array.from(valor)[0] ?? '';
              setValor(letra);
              setEmitido(letra);
              onBuscar(letra);
            }
            onMudarModo(novo);
          }}
        >
          {MODOS.map((m) => (
            <option key={m.valor} value={m.valor}>
              {m.rotulo}
            </option>
          ))}
        </select>
        <CaretDownIcon className={styles.seta} aria-hidden="true" />
      </div>
    </form>
  );
}
