import { lazy } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router';
import { AppLayout, type RouteHandle } from './AppLayout';
import { NotFoundPage } from './NotFoundPage';
import { ExigeLogin, SoDeslogado } from './guards';
import { TIPOS } from './ambiente';
import { carregarCozinhando, carregarDetalhe, carregarPerfil } from './telas';
import { LoginPage } from '../features/auth/LoginPage';
import { HomePage } from '../features/browse/HomePage';


// Vitrine dos componentes: só em desenvolvimento (o import some do build de produção).
const Vitrine = import.meta.env.DEV
  ? lazy(() => import('./dev/Vitrine').then((m) => ({ default: m.Vitrine })))
  : null;

const comHeader: RouteHandle = { header: true };
// Detalhes e Em andamento trocam o header por voltar + ações da receita.
const semHeader: RouteHandle = { header: false };

// Cozinha e Bar usam as mesmas telas; só o tipo muda.
const rotasPorTipo: RouteObject[] = TIPOS.flatMap((tipo) => [
  ...(Vitrine ? [{ path: `${tipo}/_vitrine`, element: <Vitrine key={tipo} tipo={tipo} /> }] : []),
  { path: tipo, element: <HomePage key={tipo} tipo={tipo} /> },
  {
    path: `${tipo}/:id`,
    handle: semHeader,
    lazy: async () => {
      const { RecipeDetailPage } = await carregarDetalhe();
      return { element: <RecipeDetailPage key={tipo} tipo={tipo} /> };
    },
  },
  {
    path: `${tipo}/:id/cook`,
    handle: semHeader,
    lazy: async () => {
      const { CookingPage } = await carregarCozinhando();
      return { element: <CookingPage key={tipo} tipo={tipo} /> };
    },
  },
]);

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    // Abrindo direto uma tela sob demanda: fundo vazio por um instante enquanto o módulo chega.
    HydrateFallback: () => null,
    children: [
      {
        element: <SoDeslogado />,
        children: [{ index: true, element: <LoginPage /> }],
      },
      {
        // Rotas logadas: sem usuário, redireciona para /.
        element: <ExigeLogin />,
        handle: comHeader,
        children: [
          ...rotasPorTipo,
          {
            path: 'profile',
            lazy: async () => {
              const { ProfilePage } = await carregarPerfil();
              return { Component: ProfilePage };
            },
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
