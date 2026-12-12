import drinkFixture from '../__fixtures__/drink-11007.json';
import mealFixture from '../__fixtures__/meal-52771.json';
import {
  extrairYoutubeId,
  juntarIngredientes,
  normalizarReceita,
  normalizarResumos,
  paraLista,
} from './normalize';

const meal = paraLista(mealFixture, 'meals')[0];
const drink = paraLista(drinkFixture, 'drinks')[0];

describe('juntarIngredientes', () => {
  it('junta ingrediente + medida e descarta vazios e null (Cozinha)', () => {
    const ingredientes = juntarIngredientes(meal, 'meals');

    expect(ingredientes).toHaveLength(8);
    expect(ingredientes[0]).toEqual({
      nome: 'penne rigate',
      medida: '1 pound',
      imagem: 'https://www.themealdb.com/images/ingredients/penne%20rigate-Small.png',
    });
    // "1 tin " vem com espaço sobrando na API
    expect(ingredientes[3]).toMatchObject({ nome: 'chopped tomatoes', medida: '1 tin' });
    expect(ingredientes.every((i) => i.nome.trim() !== '')).toBe(true);
  });

  it('aceita ingrediente sem medida (Bar)', () => {
    const ingredientes = juntarIngredientes(drink, 'drinks');

    expect(ingredientes.map((i) => i.nome)).toEqual(['Tequila', 'Triple sec', 'Lime juice', 'Salt']);
    expect(ingredientes[3].medida).toBe('');
    expect(ingredientes[1].imagem).toBe('https://www.thecocktaildb.com/images/ingredients/triple%20sec-Small.png');
  });

  it('pula buracos no meio da lista', () => {
    const ingredientes = juntarIngredientes(
      {
        strIngredient1: 'Gin',
        strMeasure1: '2 oz',
        strIngredient2: null,
        strMeasure2: null,
        strIngredient3: '   ',
        strMeasure3: '1 dash',
        strIngredient4: 'Tonic',
        strMeasure4: null,
      },
      'drinks',
    );

    expect(ingredientes.map(({ nome, medida }) => ({ nome, medida }))).toEqual([
      { nome: 'Gin', medida: '2 oz' },
      { nome: 'Tonic', medida: '' },
    ]);
  });
});

describe('extrairYoutubeId', () => {
  it.each([
    ['https://www.youtube.com/watch?v=1IszT_guI08', '1IszT_guI08'],
    ['https://youtube.com/watch?v=abc-DEF_123&t=10s', 'abc-DEF_123'],
    ['https://youtu.be/1IszT_guI08', '1IszT_guI08'],
    ['https://www.youtube.com/embed/1IszT_guI08', '1IszT_guI08'],
  ])('extrai o ID de %s', (url, id) => {
    expect(extrairYoutubeId(url)).toBe(id);
  });

  it.each([[''], ['   '], [null], [undefined], ['não é url'], ['https://vimeo.com/123456']])(
    'devolve undefined para %s',
    (url) => {
      expect(extrairYoutubeId(url)).toBeUndefined();
    },
  );
});

describe('paraLista', () => {
  it('trata lista null, texto e respostas vazias como []', () => {
    expect(paraLista({ meals: null }, 'meals')).toEqual([]);
    expect(paraLista({ drinks: 'no data found' }, 'drinks')).toEqual([]);
    expect(paraLista(null, 'meals')).toEqual([]);
    expect(paraLista('', 'drinks')).toEqual([]);
    expect(paraLista({}, 'drinks')).toEqual([]);
  });

  it('lê só a lista do tipo pedido', () => {
    expect(paraLista(mealFixture, 'drinks')).toEqual([]);
    expect(paraLista(mealFixture, 'meals')).toHaveLength(1);
  });
});

describe('normalizarReceita', () => {
  it('monta a receita da Cozinha', () => {
    const receita = normalizarReceita(meal, 'meals');

    expect(receita).toMatchObject({
      id: '52771',
      tipo: 'meals',
      nome: 'Spicy Arrabiata Penne',
      foto: 'https://www.themealdb.com/images/media/meals/ustsqw1468250014.jpg',
      categoria: 'Vegetarian',
      pais: 'Italian',
      tags: ['Pasta', 'Curry'],
      youtubeId: '1IszT_guI08',
    });
    expect(receita.teorAlcoolico).toBeUndefined();
    expect(receita.copo).toBeUndefined();
    expect(receita.passos).toHaveLength(3);
  });

  it('monta a receita do Bar', () => {
    const receita = normalizarReceita(drink, 'drinks');

    expect(receita).toMatchObject({
      id: '11007',
      tipo: 'drinks',
      nome: 'Margarita',
      categoria: 'Ordinary Drink',
      teorAlcoolico: 'Alcoholic',
      copo: 'Cocktail glass',
      tags: ['IBA', 'ContemporaryClassic'],
    });
    expect(receita.pais).toBeUndefined();
    expect(receita.youtubeId).toBeUndefined();
    expect(receita.passos.length).toBeGreaterThan(1);
  });
});

describe('normalizarResumos', () => {
  it('aceita o formato curto do filter.php e descarta itens sem id', () => {
    const resumos = normalizarResumos(
      {
        drinks: [
          { strDrink: 'Afterglow', strDrinkThumb: 'https://x/afterglow.jpg', idDrink: '12560' },
          { strDrink: 'Sem id', strDrinkThumb: 'https://x/y.jpg', idDrink: null },
        ],
      },
      'drinks',
    );

    expect(resumos).toEqual([{ id: '12560', tipo: 'drinks', nome: 'Afterglow', foto: 'https://x/afterglow.jpg' }]);
  });
});
