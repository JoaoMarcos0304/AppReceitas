import { quebrarEmPassos } from './steps';

describe('quebrarEmPassos', () => {
  it('respeita as quebras de linha do autor (\\r\\n)', () => {
    const passos = quebrarEmPassos('Boil the water.\r\nAdd the pasta. Stir well.\r\nServe.');
    expect(passos).toEqual(['Boil the water.', 'Add the pasta. Stir well.', 'Serve.']);
  });

  it('divide por frases quando o texto vem num bloco só', () => {
    const passos = quebrarEmPassos(
      'Rub the rim of the glass with lime. Dip it in salt. Shake the other ingredients with ice, then pour.',
    );
    expect(passos).toEqual([
      'Rub the rim of the glass with lime.',
      'Dip it in salt.',
      'Shake the other ingredients with ice, then pour.',
    ]);
  });

  it('não gera passos vazios com linhas em branco e espaços', () => {
    const passos = quebrarEmPassos('\r\n\r\nMix everything.\r\n   \r\n\r\nChill for 1 hour.\r\n\r\n');
    expect(passos).toEqual(['Mix everything.', 'Chill for 1 hour.']);
  });

  it('remove linhas que são só numeração ("STEP 1", "2.")', () => {
    const passos = quebrarEmPassos('STEP 1\r\nPreheat the oven.\r\n\r\nSTEP 2\r\nBake for 20 mins.\r\n3.\r\nServe.');
    expect(passos).toEqual(['Preheat the oven.', 'Bake for 20 mins.', 'Serve.']);
  });

  it('tira numeração e marcadores do início da linha', () => {
    const passos = quebrarEmPassos('1. Chop the onion.\n2) Fry it.\nStep 3: Add rice.\nSTEP 4 Simmer.\n▢ Season.');
    expect(passos).toEqual(['Chop the onion.', 'Fry it.', 'Add rice.', 'Simmer.', 'Season.']);
  });

  it('não quebra frases em números decimais ou abreviações minúsculas', () => {
    const passos = quebrarEmPassos('Add 1.5 cups of milk and 1 tsp. salt. Stir.');
    expect(passos).toEqual(['Add 1.5 cups of milk and 1 tsp. salt.', 'Stir.']);
  });

  it('devolve [] para texto vazio ou ausente', () => {
    expect(quebrarEmPassos('')).toEqual([]);
    expect(quebrarEmPassos('   \r\n  ')).toEqual([]);
    expect(quebrarEmPassos(null)).toEqual([]);
    expect(quebrarEmPassos(undefined)).toEqual([]);
  });

  it('descarta pedaços sem nenhuma letra', () => {
    expect(quebrarEmPassos('Mix.\n.\n--\n...\nServe.')).toEqual(['Mix.', 'Serve.']);
  });
});
