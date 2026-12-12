import type { ReceitaResumo } from '../api/types';
import { CHAVES } from './storage';
import { ehFavorita, feitaDe, progressoDe, useRecipesStore } from './recipesStore';

const USUARIO = 'usuario-1';
const OUTRO = 'usuario-2';

const penne: ReceitaResumo = {
  id: '52771',
  tipo: 'meals',
  nome: 'Spicy Arrabiata Penne',
  foto: 'https://www.themealdb.com/images/media/meals/ustsqw1468250014.jpg',
  categoria: 'Vegetarian',
  pais: 'Italian',
};

const margarita: ReceitaResumo = {
  id: '11007',
  tipo: 'drinks',
  nome: 'Margarita',
  foto: 'https://www.thecocktaildb.com/images/media/drink/5noda61589575158.jpg',
};

const store = () => useRecipesStore.getState();
const dados = (usuarioId = USUARIO) => store().receitas[usuarioId];

beforeEach(() => {
  localStorage.clear();
  useRecipesStore.setState({ receitas: {} });
});

describe('favoritas', () => {
  it('favorita e desfavorita', () => {
    expect(store().alternarFavorita(USUARIO, penne)).toBe(true);
    expect(ehFavorita(dados(), 'meals', '52771')).toBe(true);
    expect(dados().favoritas[0].salvaEm).toEqual(expect.any(String));

    expect(store().alternarFavorita(USUARIO, penne)).toBe(false);
    expect(ehFavorita(dados(), 'meals', '52771')).toBe(false);
  });

  it('não confunde o mesmo id em tipos diferentes', () => {
    store().alternarFavorita(USUARIO, penne);
    expect(ehFavorita(dados(), 'drinks', '52771')).toBe(false);
  });

  it('separa as favoritas por usuário', () => {
    store().alternarFavorita(USUARIO, penne);
    store().alternarFavorita(OUTRO, margarita);

    expect(dados(USUARIO).favoritas.map((f) => f.nome)).toEqual(['Spicy Arrabiata Penne']);
    expect(dados(OUTRO).favoritas.map((f) => f.nome)).toEqual(['Margarita']);
  });

  it('desfazer recoloca a favorita na mesma posição', () => {
    store().alternarFavorita(USUARIO, penne);
    store().alternarFavorita(USUARIO, margarita); // fica no topo
    const removida = dados().favoritas[1];

    store().alternarFavorita(USUARIO, penne);
    store().restaurarFavorita(USUARIO, removida, 1);

    expect(dados().favoritas.map((f) => f.id)).toEqual(['11007', '52771']);
  });

  it('persiste no localStorage na chave versionada', () => {
    store().alternarFavorita(USUARIO, penne);
    const salvo = JSON.parse(localStorage.getItem(CHAVES.receitas) ?? '{}');
    expect(salvo.state.receitas[USUARIO].favoritas[0].id).toBe('52771');
  });
});

describe('progresso', () => {
  it('salva cada marcação de ingrediente e de passo', () => {
    store().alternarIngrediente(USUARIO, penne, 0, 8);
    store().alternarIngrediente(USUARIO, penne, 3, 8);
    store().alternarPasso(USUARIO, penne, 1, 8);

    const progresso = progressoDe(dados(), 'meals', '52771');
    expect(progresso).toMatchObject({
      id: '52771',
      ingredientesMarcados: [0, 3],
      passosMarcados: [1],
      totalIngredientes: 8,
    });
    expect(progresso?.iniciadaEm).toEqual(expect.any(String));
  });

  it('desmarcar remove o índice e mantém o resto', () => {
    store().alternarIngrediente(USUARIO, penne, 0, 8);
    store().alternarIngrediente(USUARIO, penne, 2, 8);
    store().alternarIngrediente(USUARIO, penne, 0, 8);

    expect(progressoDe(dados(), 'meals', '52771')?.ingredientesMarcados).toEqual([2]);
  });
});

describe('finalizar', () => {
  it('move para Feitas com a data e limpa o progresso', () => {
    store().alternarIngrediente(USUARIO, penne, 0, 8);
    store().finalizar(USUARIO, penne);

    expect(progressoDe(dados(), 'meals', '52771')).toBeUndefined();
    const feita = feitaDe(dados(), 'meals', '52771');
    expect(feita).toMatchObject({ id: '52771', nome: 'Spicy Arrabiata Penne' });
    expect(Number.isNaN(Date.parse(feita!.feitaEm))).toBe(false);
  });

  it('fazer de novo atualiza a data sem duplicar', () => {
    store().finalizar(USUARIO, penne);
    store().finalizar(USUARIO, margarita);
    store().finalizar(USUARIO, penne);

    expect(dados().feitas.map((f) => f.id)).toEqual(['52771', '11007']);
  });
});
