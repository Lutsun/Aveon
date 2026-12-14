/*
 * RÉGLAGES DU SITE
 *
 * THEME : 'noel' pendant les fêtes, 'classique' pour retrouver le design d'origine.
 * REOUVERTURE : tant que cette date n'est pas passée, les clients voient la page
 * de fermeture. La boutique se rouvre toute seule ensuite. Mettre null pour ouvrir
 * tout de suite. (L'heure de Dakar est l'heure UTC, d'où le « Z » final.)
 */
export const THEME: 'classique' | 'noel' = 'classique';
export const REOUVERTURE: string | null = '2026-12-20T00:00:00Z';

export function boutiqueFermee(): boolean {
  // Une commande déjà passée reste toujours consultable.
  if (window.location.pathname.startsWith('/order-confirmation/')) return false;
  // En local, la boutique reste ouverte : ajouter ?fermeture à l'adresse pour voir la page.
  if (import.meta.env.DEV) return new URLSearchParams(window.location.search).has('fermeture');
  return REOUVERTURE !== null && Date.now() < Date.parse(REOUVERTURE);
}
