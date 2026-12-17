import { useCallback, useEffect, useState } from 'react';
import { API_URL } from '../config/api';
import { REOUVERTURE } from '../config/site';
import type { Product } from '../components/ProductGrid';

export type { Product };
export type Rayon = 'tshirts' | 'bonnets' | 'pulls';

/*
 * Produits qui ont leur image « accrochée à la guirlande » dans /public/noel/p/<_id>.webp.
 * Un produit absent de cette liste (par exemple un nouveau pull) s'affiche avec sa
 * photo normale, épinglée à la guirlande.
 */
const SUSPENDUS = new Set([
  '6ae780863004b46e5318832e', '6ae787305f47caf317bccf23', '6ae78731c2a45043ceb9f756', '6ae787323b8bd509f9a55538',
  '6ae787332fb92b1408d38e04', '6ae7873450c886f895f3687c', '6ae7873571c4ee5058ce2cd2', '6ae7873643f268e90d1e0a96',
  '6ae78ac7fca0dde376c13823', '6ae78ac8e44978087368970f', '6a49a73085c042b42446f8bb', '6a49b15e5725210bb38f32dc',
  '6a49b20f5725210bb38f32dd', '6a49b2955725210bb38f32de', '6a49b3645725210bb38f32df', '6a49b4425725210bb38f32e0',
  '6a49b4fd5725210bb38f32e1', '69b59d432629c222bc8e2120', '69dbc2c4c257b5b2b7f9d8bb', '69dbc5a6c257b5b2b7f9d8bc',
]);

export const imageSuspendue = (p: Product) => (SUSPENDUS.has(p._id) ? `/noel/p/${p._id}.webp` : null);

/** Photo Cloudinary redimensionnée et compressée. */
export const photo = (url: string | undefined, largeur: number) =>
  (url ?? '').replace('/image/upload/', `/image/upload/f_auto,q_auto,c_limit,w_${largeur}/`);

/** Photo en pleine qualité pour la grande vue de la fiche. */
export const grande = (url: string | undefined) =>
  (url ?? '').replace('/image/upload/', '/image/upload/f_auto,q_auto:best,c_limit,w_1400/');

export const photos = (p: Product): string[] => {
  const liste = p.images?.length ? p.images : [p.imageUrl || p.image];
  return [...new Set(liste.filter(Boolean))];
};

export const prix = (n: number) => `${new Intl.NumberFormat('fr-FR').format(n).replace(/\s/g, '\u00a0')}\u00a0F`;

export function rayon(p: Product): Rayon {
  const texte = `${p.categorie} ${p.nom} ${(p.tags ?? []).join(' ')}`.toLowerCase();
  if (/\b(pulls?|sweat\w*|hoodies?)\b/.test(texte)) return 'pulls';
  if (/\bbonnets?\b/.test(texte)) return 'bonnets';
  return 'tshirts';
}

/** « T-Shirt Aveon Shadow Ronin » devient « Shadow Ronin », « Pull Aveon Do More » devient « Do More ». */
export function nom(p: Product): string {
  const court = p.nom
    .replace(/\b(t-?shirt|shirt|pull|hoodie|aveon)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (/^bonnet black$/i.test(court)) return 'Bonnet noir';
  if (/^bonnet white$/i.test(court)) return 'Bonnet blanc';
  return court ? court.replace(/(^|\s)\S/g, (c) => c.toUpperCase()) : p.nom;
}

/** La couleur est choisie d'office quand il n'y en a qu'une. */
export const couleurUnique = (p: Product) => (p.couleurs?.length === 1 ? p.couleurs[0] : undefined);

const dateSortie = REOUVERTURE ? Date.parse(REOUVERTURE) : 0;
/** Annonce des pulls tant qu'ils ne sont pas dans le catalogue. */
export const SORTIE = dateSortie > Date.now()
  ? `Sortie le ${new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Africa/Dakar' }).format(dateSortie)}.`
  : 'Encore un peu de patience.';

let memoire: Product[] | null = null;

export function useProduits() {
  const [produits, setProduits] = useState<Product[] | null>(memoire);
  const [erreur, setErreur] = useState(false);

  const charger = useCallback(async () => {
    setErreur(false);
    try {
      const r = await fetch(`${API_URL}/products`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      memoire = (await r.json()) as Product[];
      setProduits(memoire);
    } catch (e) {
      console.error('Chargement des produits :', e);
      setErreur(true);
    }
  }, []);

  useEffect(() => { charger(); }, [charger]);

  return { produits, erreur: erreur && !produits, recharger: charger };
}
