# mesa.

Receitas de comida e de drink num só lugar, com duas atmosferas: a **Cozinha**, clara e quente, e o **Bar**, escuro e noturno. Troque de ambiente e a luz da casa muda junto.

**Deploy:** _em breve_

## Sobre o projeto

O mesa. nasceu como o projeto de conclusão do módulo de Front-End do curso da [Trybe](https://www.betrybe.com/), feito em grupo com o nome "Vô e Vó". Esta versão é uma reconstrução completa, com código novo, interface redesenhada e uma nova identidade visual.

Os dados vêm de duas APIs públicas: [TheMealDB](https://www.themealdb.com/) (comidas) e [TheCocktailDB](https://www.thecocktaildb.com/) (drinks).

## Funcionalidades

- **Dois ambientes** com a mesma estrutura: Cozinha (`/meals`) e Bar (`/drinks`).
- **Busca na API inteira**, não só nos itens da tela: por nome, ingrediente, primeira letra ou ID.
- **Filtros** por categoria e país (Cozinha) ou por teor alcoólico (Bar). Busca e filtros ficam na URL, então dá para compartilhar e voltar sem perder o estado.
- **Receitas aleatórias** na home, com o botão "Me surpreenda".
- **Detalhes da receita** com foto, ingredientes com imagem, passos numerados, vídeo do YouTube (comidas) e sugestões cruzadas: pratos sugerem drinks e drinks sugerem pratos.
- **Modo "receita em andamento":** os ingredientes viram checklist, a barra de progresso avança, a tela não apaga enquanto você cozinha e o progresso fica salvo. Só dá para finalizar com todos os ingredientes marcados.
- **Perfil** com favoritas, receitas feitas e em andamento, edição de nome, senha e avatar (por link).
- **Compartilhar** receita copiando o link.

## Tecnologias

- **Base:** React, TypeScript e Vite
- **Rotas:** React Router
- **Dados das APIs:** TanStack Query (cache, loading e erro)
- **Estado do usuário:** Zustand com persistência no localStorage
- **Estilo:** CSS Modules + tokens CSS (variáveis)
- **Animação:** Framer Motion
- **Testes:** Vitest + React Testing Library

## Decisões de projeto

- **Um código para as duas APIs.** O tipo da receita (`meals` ou `drinks`) vem da rota e define a API e o ambiente visual. Toda resposta passa por uma camada de normalização antes de chegar à interface.
- **Tema por tokens.** O ambiente é um atributo no `<html>` (`data-ambiente`), e toda a paleta troca por variáveis CSS, com transição suave.
- **Sem backend.** Login, favoritas, receitas feitas e em andamento ficam no `localStorage`, separados por usuário. A senha é só uma trava local e a interface deixa isso claro.
- **Acessibilidade.** Navegação por teclado, contraste mínimo de 4.5:1, controles nativos, `aria-label` em botões de ícone e respeito a `prefers-reduced-motion`.
- **Mobile-first.** Pensado para usar com o celular na bancada da cozinha.

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) 18 ou superior.

```bash
git clone https://github.com/JoaoMarcos0304/NOME-DO-REPO.git
cd NOME-DO-REPO
npm install
npm run dev
```

Outros comandos úteis:

- `npm run build`: gera o build de produção
- `npm run lint`: analisa o código com ESLint
- `npm run test`: roda os testes com Vitest

## Estrutura

```text
src/
  app/          rotas, providers e layout
  api/          clientes das APIs e normalização
  hooks/        hooks de dados e utilitários
  store/        usuários e receitas (Zustand)
  features/     auth, browse, recipe, cooking, profile
  components/   componentes de interface reutilizáveis
  styles/       tokens, reset e estilos globais
  utils/        funções auxiliares
```

## Autor

**João Marcos Cruz Ribas**

[![GitHub](https://img.shields.io/badge/GitHub-JoaoMarcos0304-181717?logo=github)](https://github.com/JoaoMarcos0304)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-joaomarcos--cruz-0A66C2?logo=linkedin)](https://www.linkedin.com/in/joaomarcos-cruz/)