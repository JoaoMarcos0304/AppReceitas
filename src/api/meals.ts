import type { ApiConfig } from './types';

// TheMealDB — Cozinha.
export const mealsApi: ApiConfig = {
  tipo: 'meals',
  base: 'https://www.themealdb.com/api/json/v1/1/',
  campos: { id: 'idMeal', nome: 'strMeal', foto: 'strMealThumb' },
  // Na Cozinha, filter.php?a= filtra por país (strArea).
  campoGrupo: 'strArea',
  totalIngredientes: 20,
  imagemIngrediente: (nome) => `https://www.themealdb.com/images/ingredients/${encodeURIComponent(nome)}-Small.png`,
};
