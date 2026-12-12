import { useState, type ReactNode } from 'react';
import {
  ArrowLeftIcon,
  CookingPotIcon,
  GithubLogoIcon,
  LinkedinLogoIcon,
  ShareNetworkIcon,
  SlidersHorizontalIcon,
} from '@phosphor-icons/react';
import type { Tipo } from '../../api/types';
import { AmbienteToggle } from '../../components/AmbienteToggle';
import { Avatar } from '../../components/Avatar';
import { Button, ButtonLink } from '../../components/Button';
import { Chip, ChipInfo } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { FavoriteButton } from '../../components/FavoriteButton';
import { IconButton } from '../../components/IconButton';
import { RecipeCard } from '../../components/RecipeCard';
import { Sheet } from '../../components/Sheet';
import { RecipeCardSkeleton } from '../../components/Skeleton';
import { useToast } from '../../hooks/useToast';
import styles from './Vitrine.module.css';

// Vitrine dos componentes base — só existe em desenvolvimento
// (/meals/_vitrine e /drinks/_vitrine). Não entra no build de produção.
export function Vitrine({ tipo }: { tipo: Tipo }) {
  const toast = useToast();
  const [chip, setChip] = useState('Tudo');
  const [favoritas, setFavoritas] = useState<Record<string, boolean>>({ a: true });
  const [sheet, setSheet] = useState<'painel' | 'modal' | null>(null);
  const [heroFavorita, setHeroFavorita] = useState(false);

  const alternar = (id: string) => setFavoritas((f) => ({ ...f, [id]: !f[id] }));

  return (
    <div className={`container ${styles.vitrine}`}>
      <header className={styles.topo}>
        <h1 className="display">
          Vitrine de <em>componentes</em>
        </h1>
        <AmbienteToggle valor={tipo} destinos={{ meals: '/meals/_vitrine', drinks: '/drinks/_vitrine' }} />
      </header>

      <Secao titulo="Button">
        <div className={styles.linha}>
          <Button>Começar receita</Button>
          <Button variante="destaque">Finalizar receita</Button>
          <Button variante="secundario" icone={<ShareNetworkIcon />}>
            Compartilhar
          </Button>
          <Button variante="fantasma">Limpar</Button>
          <Button disabled>Desabilitado</Button>
        </div>
        <div className={styles.linha}>
          <Button tamanho="lg" variante="destaque">
            Entrar
          </Button>
          <ButtonLink para="https://github.com/JoaoMarcos0304" externo variante="secundario" icone={<GithubLogoIcon />}>
            GitHub
          </ButtonLink>
          <ButtonLink
            para="https://www.linkedin.com/in/joaomarcos-cruz/"
            externo
            variante="secundario"
            icone={<LinkedinLogoIcon />}
          >
            LinkedIn
          </ButtonLink>
        </div>
      </Secao>

      <Secao titulo="IconButton e FavoriteButton">
        <div className={styles.linha}>
          <IconButton rotulo="Voltar" icone={<ArrowLeftIcon />} />
          <IconButton rotulo="Filtros" icone={<SlidersHorizontalIcon />} variante="superficie" />
          <div className={styles.fotoFake}>
            <IconButton rotulo="Compartilhar" icone={<ShareNetworkIcon />} variante="sobreFoto" />
            <FavoriteButton favorita={heroFavorita} onAlternar={() => setHeroFavorita((v) => !v)} />
          </div>
        </div>
      </Secao>

      <Secao titulo="Chip">
        <div className={styles.chips}>
          {['Tudo', 'Beef', 'Chicken', 'Dessert', 'Pasta', 'Seafood', 'Vegetarian'].map((c) => (
            <Chip key={c} ativo={chip === c} onClick={() => setChip(c)} lang={c === 'Tudo' ? undefined : 'en'}>
              {c}
            </Chip>
          ))}
        </div>
        <div className={styles.linha}>
          <ChipInfo lang="en">Pasta</ChipInfo>
          <ChipInfo lang="en">Italian</ChipInfo>
          <ChipInfo lang="en">Cocktail glass</ChipInfo>
        </div>
      </Secao>

      <Secao titulo="Avatar">
        <div className={styles.linha}>
          <Avatar nome="Ju" />
          <Avatar nome="joão" url="https://github.com/JoaoMarcos0304.png" />
          <Avatar nome="Bia" url="https://exemplo.invalido/nao-existe.png" />
          <Avatar nome="Ju" tamanho="lg" />
          <Avatar nome="joão" tamanho="lg" url="https://github.com/JoaoMarcos0304.png" />
        </div>
      </Secao>

      <Secao titulo="RecipeCard e Skeleton">
        <div className={styles.grid}>
          <RecipeCard
            nome="Spicy Arrabiata Penne"
            foto="https://www.themealdb.com/images/media/meals/ustsqw1468250014.jpg/preview"
            href="/meals/52771"
            metadado="Italian"
            favorita={!!favoritas.a}
            onAlternarFavorita={() => alternar('a')}
          />
          <RecipeCard
            nome="Margarita"
            foto="https://www.thecocktaildb.com/images/media/drink/5noda61589575158.jpg/preview"
            href="/drinks/11007"
            metadado="Alcoholic"
            favorita={!!favoritas.b}
            onAlternarFavorita={() => alternar('b')}
            progresso={{ atual: 3, total: 5 }}
          />
          <RecipeCard
            nome="Foto que não carrega com um nome bem comprido"
            foto="https://exemplo.invalido/foto.jpg"
            href="/meals/1"
            metadado="Feita em 12/12"
            metadadoEmIngles={false}
          />
          <RecipeCardSkeleton />
        </div>
      </Secao>

      <Secao titulo="Sheet e Toast">
        <div className={styles.linha}>
          <Button variante="secundario" icone={<SlidersHorizontalIcon />} onClick={() => setSheet('painel')}>
            Abrir filtros (painel)
          </Button>
          <Button variante="secundario" onClick={() => setSheet('modal')}>
            Abrir Sobre (modal)
          </Button>
          <Button variante="secundario" onClick={() => toast('Link copiado')}>
            Mostrar toast
          </Button>
          <Button
            variante="secundario"
            onClick={() => toast('Removida das favoritas', { acao: { rotulo: 'Desfazer', onClick: () => toast('Voltou para as favoritas') } })}
          >
            Toast com ação
          </Button>
        </div>
      </Secao>

      <Secao titulo="EmptyState">
        <EmptyState
          icone={<CookingPotIcon />}
          titulo={
            <>
              Nenhuma <em>favorita</em> ainda.
            </>
          }
          texto="Toque no coração de uma receita para guardá-la aqui."
          acao={<ButtonLink para={`/${tipo}`}>Ir para a Home</ButtonLink>}
        />
      </Secao>

      <Sheet
        aberto={sheet !== null}
        onFechar={() => setSheet(null)}
        desktop={sheet ?? 'painel'}
        titulo={sheet === 'modal' ? 'Sobre o mesa.' : 'Filtros'}
        rodape={
          <>
            <Button variante="secundario" onClick={() => setSheet(null)}>
              Limpar
            </Button>
            <Button onClick={() => setSheet(null)}>Aplicar filtros</Button>
          </>
        }
      >
        <p>Conteúdo do sheet. Esc, o X ou um clique fora fecham.</p>
        <div className={styles.linha}>
          {['Beef', 'Chicken', 'Dessert'].map((c) => (
            <Chip key={c} ativo={chip === c} onClick={() => setChip(c)} lang="en">
              {c}
            </Chip>
          ))}
        </div>
      </Sheet>
    </div>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className={styles.secao}>
      <h2 className={styles.secaoTitulo}>{titulo}</h2>
      {children}
    </section>
  );
}
