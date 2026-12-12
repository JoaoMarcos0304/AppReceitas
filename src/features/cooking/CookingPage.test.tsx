import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import mealFixture from '../../__fixtures__/meal-52771.json';
import { feitaDe, progressoDe, useRecipesStore } from '../../store/recipesStore';
import { useUserStore } from '../../store/userStore';
import { CookingPage } from './CookingPage';

const USUARIO = { id: 'u1', nome: 'Juliana', senhaHash: 'x', criadoEm: '2026-12-01T10:00:00.000Z' };

function renderizar() {
  const router = createMemoryRouter(
    [
      { path: '/meals/:id/cook', element: <CookingPage tipo="meals" /> },
      { path: '/meals/:id', element: <p>Detalhes</p> },
      { path: '/profile', element: <p>Perfil</p> },
    ],
    { initialEntries: ['/meals/52771/cook'] },
  );
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { router, user: userEvent.setup() };
}

const dados = () => useRecipesStore.getState().receitas[USUARIO.id];

beforeEach(() => {
  localStorage.clear();
  useUserStore.setState({ usuarios: [USUARIO], logadoId: USUARIO.id });
  useRecipesStore.setState({ receitas: {} });
  // A API responde com a fixture real (Spicy Arrabiata Penne, 8 ingredientes).
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify(mealFixture)));
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('CookingPage', () => {
  it('com ingrediente faltando, Finalizar não conclui; marcando todos, conclui', async () => {
    const { router, user } = renderizar();

    const lista = await screen.findByRole('list', { name: 'Ingredientes' });
    const checkboxes = within(lista).getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(8);

    // Marca 7 de 8: o progresso é salvo a cada marcação.
    for (const checkbox of checkboxes.slice(0, 7)) await user.click(checkbox);
    expect(progressoDe(dados(), 'meals', '52771')?.ingredientesMarcados).toHaveLength(7);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '7');

    // Faltando 1: o botão avisa e não conclui.
    await user.click(screen.getByRole('button', { name: 'Faltam 1 ingrediente' }));
    expect(feitaDe(dados(), 'meals', '52771')).toBeUndefined();
    expect(screen.queryByText('Bom apetite')).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/meals/52771/cook');
    // O foco vai para o ingrediente que falta.
    expect(checkboxes[7]).toHaveFocus();

    // Marcando o último, conclui.
    await user.click(checkboxes[7]);
    await user.click(screen.getByRole('button', { name: 'Finalizar receita' }));

    expect(screen.getByText('Bom apetite')).toBeInTheDocument();
    expect(feitaDe(dados(), 'meals', '52771')).toBeDefined();
    expect(progressoDe(dados(), 'meals', '52771')).toBeUndefined();

    // Depois da celebração, vai para Feitas no Perfil.
    expect(await screen.findByText('Perfil', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?aba=feitas');
  });

  it('passos são opcionais: marcar passos não libera o Finalizar', async () => {
    const { user } = renderizar();

    const passos = await screen.findByRole('list', { name: 'Passos' });
    for (const checkbox of within(passos).getAllByRole('checkbox')) await user.click(checkbox);

    expect(progressoDe(dados(), 'meals', '52771')?.passosMarcados).toEqual([0, 1, 2]);
    expect(screen.getByRole('button', { name: 'Faltam 8 ingredientes' })).toBeInTheDocument();
  });
});
