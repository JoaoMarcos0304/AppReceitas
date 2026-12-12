import { useState } from 'react';
import type { Tipo } from '../../api/types';
import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { Sheet } from '../../components/Sheet';
import { TextField } from '../../components/TextField';
import { ehTeorConhecido, rotuloTeor } from '../../utils/format';
import styles from './FilterSheet.module.css';

export type Filtros = { categoria?: string; grupo?: string };

export type FilterSheetProps = {
  aberto: boolean;
  onFechar: () => void;
  tipo: Tipo;
  categorias: string[];
  // Países (Cozinha) ou teores alcoólicos (Bar).
  grupos: string[];
  valor: Filtros;
  onAplicar: (filtros: Filtros) => void;
};

// A partir de quantas opções aparece o campo para filtrar a lista.
const LIMITE_BUSCA = 16;

// Lista completa de filtros. As escolhas ficam num rascunho e só vão para a
// URL ao aplicar. Sheet inferior no mobile, painel lateral no desktop.
export function FilterSheet({ aberto, onFechar, tipo, categorias, grupos, valor, onAplicar }: FilterSheetProps) {
  const [rascunho, setRascunho] = useState<Filtros>(valor);
  const [filtroGrupos, setFiltroGrupos] = useState('');
  const [abertoAntes, setAbertoAntes] = useState(aberto);

  // Ao abrir, o rascunho parte dos filtros atuais.
  if (aberto !== abertoAntes) {
    setAbertoAntes(aberto);
    if (aberto) {
      setRascunho(valor);
      setFiltroGrupos('');
    }
  }

  const tituloGrupo = tipo === 'meals' ? 'País' : 'Teor alcoólico';
  const termo = filtroGrupos.trim().toLowerCase();
  const gruposVisiveis = termo ? grupos.filter((g) => g.toLowerCase().includes(termo)) : grupos;
  const alternar = (campo: keyof Filtros, opcao: string) =>
    setRascunho((r) => ({ ...r, [campo]: r[campo] === opcao ? undefined : opcao }));

  return (
    <Sheet
      aberto={aberto}
      onFechar={onFechar}
      titulo="Filtros"
      rodape={
        <>
          <Button variante="secundario" onClick={() => setRascunho({})}>
            Limpar filtros
          </Button>
          <Button
            onClick={() => {
              onAplicar(rascunho);
              onFechar();
            }}
          >
            Aplicar filtros
          </Button>
        </>
      }
    >
      <div className={styles.secoes}>
        <fieldset className={styles.secao}>
          <legend className={styles.legenda}>Categoria</legend>
          <div className={styles.opcoes}>
            {categorias.map((c) => (
              <Chip key={c} lang="en" ativo={rascunho.categoria === c} onClick={() => alternar('categoria', c)}>
                {c}
              </Chip>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.secao}>
          <legend className={styles.legenda}>{tituloGrupo}</legend>
          {grupos.length > LIMITE_BUSCA && (
            <TextField
              rotulo={`Procurar ${tituloGrupo.toLowerCase()}`}
              type="search"
              placeholder="Ex.: Italian"
              value={filtroGrupos}
              onChange={(e) => setFiltroGrupos(e.target.value)}
              autoComplete="off"
            />
          )}
          <div className={styles.opcoes}>
            {gruposVisiveis.map((g) => (
              <Chip
                key={g}
                lang={ehTeorConhecido(g) ? undefined : 'en'}
                ativo={rascunho.grupo === g}
                onClick={() => alternar('grupo', g)}
              >
                {rotuloTeor(g)}
              </Chip>
            ))}
            {gruposVisiveis.length === 0 && <p className={styles.nada}>Nenhum {tituloGrupo.toLowerCase()} com esse nome.</p>}
          </div>
        </fieldset>
      </div>
    </Sheet>
  );
}
