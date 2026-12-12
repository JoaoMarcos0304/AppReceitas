import type { ApiConfig } from './types';

// TheCocktailDB — Bar.
export const drinksApi: ApiConfig = {
  tipo: 'drinks',
  base: 'https://www.thecocktaildb.com/api/json/v1/1/',
  campos: { id: 'idDrink', nome: 'strDrink', foto: 'strDrinkThumb' },
  // No Bar, filter.php?a= filtra por teor alcoólico (strAlcoholic).
  campoGrupo: 'strAlcoholic',
  totalIngredientes: 15,
  imagemIngrediente: (nome) =>
    `https://www.thecocktaildb.com/images/ingredients/${encodeURIComponent(nome.toLowerCase())}-Small.png`,
};
