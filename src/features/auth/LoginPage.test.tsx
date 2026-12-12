import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, type InitialEntry } from 'react-router';
import { SoDeslogado } from '../../app/guards';
import { useUserStore } from '../../store/userStore';
import { LoginPage } from './LoginPage';

function renderizarLogin(entrada: InitialEntry = '/') {
  const router = createMemoryRouter(
    [
      { element: <SoDeslogado />, children: [{ path: '/', element: <LoginPage /> }] },
      { path: '/meals', element: <p>Home da Cozinha</p> },
      { path: '/drinks/:id', element: <p>Detalhes do drink</p> },
    ],
    { initialEntries: [entrada] },
  );
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { router, user: userEvent.setup() };
}

const campoNome = () => screen.getByLabelText('Nome');
const campoSenha = () => screen.getByLabelText('Senha');
const botaoEntrar = () => screen.getByRole('button', { name: 'Entrar' });

beforeEach(() => {
  localStorage.clear();
  useUserStore.setState({ usuarios: [], logadoId: null });
});

describe('LoginPage', () => {
  it('valida nome e senha e não entra com dados inválidos', async () => {
    const { router, user } = renderizarLogin();

    // Entrar fica sempre clicável e, se algo falha, mostra o erro embaixo do campo.
    await user.click(botaoEntrar());
    expect(screen.getByText('Escreva seu nome.')).toBeInTheDocument();
    expect(screen.getByText('Escreva uma senha.')).toBeInTheDocument();
    expect(campoNome()).toHaveAttribute('aria-invalid', 'true');

    await user.type(campoNome(), 'Ju');
    expect(screen.getByText('Use pelo menos 3 caracteres no nome.')).toBeInTheDocument();

    // Validação em tempo real: o erro some assim que o nome fica válido.
    await user.type(campoNome(), 'liana');
    expect(screen.queryByText(/caracteres no nome/)).not.toBeInTheDocument();

    await user.type(campoSenha(), '123');
    await user.click(botaoEntrar());
    expect(screen.getByText('Use pelo menos 6 caracteres na senha.')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
    expect(useUserStore.getState().usuarios).toHaveLength(0);
  });

  it('só valida o campo depois do primeiro blur', async () => {
    const { user } = renderizarLogin();

    await user.type(campoNome(), 'Ju');
    expect(screen.queryByText(/caracteres no nome/)).not.toBeInTheDocument();

    await user.tab();
    expect(screen.getByText('Use pelo menos 3 caracteres no nome.')).toBeInTheDocument();
  });

  it('cria o perfil e redireciona para a Home ao entrar', async () => {
    const { user } = renderizarLogin();

    await user.type(campoNome(), 'Juliana');
    await user.type(campoSenha(), 'segredo1');
    await user.click(botaoEntrar());

    expect(await screen.findByText('Home da Cozinha')).toBeInTheDocument();
    const { usuarios, logadoId } = useUserStore.getState();
    expect(usuarios).toHaveLength(1);
    expect(usuarios[0]).toMatchObject({ nome: 'Juliana', id: logadoId });
    expect(usuarios[0].senhaHash).not.toContain('segredo1');
  });

  it('volta para o endereço de origem depois de entrar', async () => {
    const { user } = renderizarLogin({ pathname: '/', state: { de: '/drinks/11007' } });

    await user.type(campoNome(), 'Juliana');
    await user.type(campoSenha(), 'segredo1');
    await user.click(botaoEntrar());

    expect(await screen.findByText('Detalhes do drink')).toBeInTheDocument();
  });

  it('confere a senha de um perfil que já existe', async () => {
    await useUserStore.getState().entrar('Juliana', 'segredo1');
    useUserStore.getState().sair();
    const { user } = renderizarLogin();

    await user.type(campoNome(), 'juliana');
    await user.type(campoSenha(), 'errada99');
    await user.click(botaoEntrar());

    expect(await screen.findByText(/não confere com o perfil/)).toBeInTheDocument();
    expect(useUserStore.getState().logadoId).toBeNull();

    await user.clear(campoSenha());
    await user.type(campoSenha(), 'segredo1');
    await user.click(botaoEntrar());

    expect(await screen.findByText('Home da Cozinha')).toBeInTheDocument();
    expect(useUserStore.getState().usuarios).toHaveLength(1);
  });

  it('mostra e esconde a senha', async () => {
    const { user } = renderizarLogin();
    const alternar = screen.getByRole('button', { name: 'Mostrar senha' });

    expect(campoSenha()).toHaveAttribute('type', 'password');
    await user.click(alternar);
    expect(campoSenha()).toHaveAttribute('type', 'text');
    expect(alternar).toHaveAttribute('aria-pressed', 'true');
  });
});
