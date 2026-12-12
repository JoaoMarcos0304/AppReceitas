// Telas carregadas sob demanda (Detalhes, Em andamento e Perfil).
export const carregarDetalhe = () => import('../features/recipe/RecipeDetailPage');
export const carregarCozinhando = () => import('../features/cooking/CookingPage');
export const carregarPerfil = () => import('../features/profile/ProfilePage');

// Baixa as telas sob demanda quando o navegador fica ocioso, para a primeira abertura não esperar a rede.
export function precarregarTelas() {
  const baixar = () => {
    void carregarDetalhe();
    void carregarCozinhando();
    void carregarPerfil();
  };
  
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(baixar, { timeout: 3000 });
  else setTimeout(baixar, 1500);
}
