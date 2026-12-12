// O tipo de receita vem da rota e define a API e o ambiente visual.
export type Tipo = 'meals' | 'drinks';

export type Ingrediente = { nome: string; medida: string; imagem: string };

// Formato único que a UI conhece. Toda resposta das APIs vira isto em normalize.ts.
export type Receita = {
  id: string;
  tipo: Tipo;
  nome: string;
  foto: string;
  categoria?: string;
  pais?: string; // strArea (Cozinha)
  teorAlcoolico?: string; // strAlcoholic (Bar)
  copo?: string; // strGlass (Bar)
  tags: string[];
  ingredientes: Ingrediente[];
  passos: string[]; // strInstructions quebrado em passos
  youtubeId?: string;
};

export type ReceitaResumo = Pick<Receita, 'id' | 'tipo' | 'nome' | 'foto'> &
  Partial<Pick<Receita, 'categoria' | 'pais' | 'teorAlcoolico'>>;

// O que muda entre as duas APIs (meals.ts e drinks.ts). Todo o resto é o mesmo código.
export type ApiConfig = {
  tipo: Tipo;
  base: string;
  campos: { id: string; nome: string; foto: string };
  // Campo listado por list.php?a=list e filtrado por filter.php?a=.
  campoGrupo: 'strArea' | 'strAlcoholic';
  totalIngredientes: number;
  imagemIngrediente: (nome: string) => string;
};

// Item cru das APIs: chaves str*, valores string ou null.
export type ApiItem = Record<string, string | null | undefined>;

// Modos de busca da Home.
export type ModoBusca = 'nome' | 'ingrediente' | 'letra' | 'id';

// Consulta da Home: busca (opcional) + filtros (opcionais).
// `grupo` é o país (Cozinha) ou o teor alcoólico (Bar): os dois usam filter.php?a=.
export type Consulta = {
  modo: ModoBusca;
  termo: string;
  categoria?: string;
  grupo?: string;
};
