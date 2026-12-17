import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Article from './Article';
import { Bandeau, Entete, Pied, useTitre } from './Communs';
import Neige from './Neige';
import { photo, photos, rayon, SORTIE, useProduits } from './produits';

const RAYONS = [['tout', 'Tout'], ['tshirts', 'T-shirts'], ['bonnets', 'Bonnets'], ['pulls', 'Pulls']] as const;

export default function Collection() {
  useTitre('La collection de Noël');
  const { produits, erreur, recharger } = useProduits();
  const [params, setParams] = useSearchParams();
  const demande = params.get('rayon');
  const choix = RAYONS.some(([r]) => r === demande) ? demande! : 'tout';
  const [tri, setTri] = useState('nouveautes');
  const barre = useRef<HTMLDivElement>(null);

  const liste = useMemo(() => {
    const l = (produits ?? []).filter((p) => choix === 'tout' || rayon(p) === choix);
    // Les pièces épuisées passent à la fin, sans changer l'ordre du reste
    l.sort((a, b) => Number(a.stock <= 0) - Number(b.stock <= 0));
    if (tri !== 'nouveautes') l.sort((a, b) => (tri === 'prix-croissant' ? a.prix - b.prix : b.prix - a.prix));
    return l;
  }, [produits, choix, tri]);
  const pullsSortis = produits?.some((p) => rayon(p) === 'pulls') ?? false;
  // Le pull mis en avant dans le bandeau : le premier des pulls en stock
  const vedette = produits?.find((p) => rayon(p) === 'pulls' && p.stock > 0 && photos(p).length > 1);
  const compte = (r: string) => (produits ?? []).filter((p) => r === 'tout' || rayon(p) === r).length;

  // Arrivée par un lien « Pulls » ou « Bonnets » : on descend directement à la guirlande
  useEffect(() => {
    if (demande && produits) barre.current?.scrollIntoView({ block: 'start' });
  }, [demande, produits]);

  const pieces = liste.map((p, i) => <Article key={p._id} produit={p} rang={i} />);
  const bandeau = !pullsSortis && produits && (choix === 'tout' || choix === 'pulls') && (
    <section className="annonce" key="pulls">
      <img src="/noel/maille.webp" alt="Maille rouge et écrue en gros plan, avec le logo AVEON, des rennes et des sapins" loading="lazy" />
      <div>
        <h2 className="titre">Le pull de Noël arrive.</h2>
        <p>{SORTIE} Il viendra s’accrocher ici.</p>
      </div>
    </section>
  );
  if (bandeau) pieces.splice(8, 0, bandeau);

  return (
    <>
      <Entete />
      <Bandeau
        titre="La collection de Noël"
        texte="Les pulls du Winter Drop, les t-shirts et les bonnets AVEON, à offrir ou à garder."
        decor={vedette && (
          <div className="vedette" aria-hidden="true">
            <img className="arriere" src={photo(photos(vedette)[1] ?? photos(vedette)[0], 700)} alt="" />
            <img className="avant" src={photo(photos(vedette)[0], 700)} alt="" />
          </div>
        )}
      />

      <div className="barre" ref={barre}>
        <div className="onglets" role="group" aria-label="Filtrer la collection">
          {RAYONS.map(([r, texte]) => (
            <button key={r} type="button" aria-pressed={choix === r} onClick={() => setParams(r === 'tout' ? {} : { rayon: r }, { replace: true, preventScrollReset: true })}>
              {texte}{produits && <span className="nombre">{compte(r)}</span>}
            </button>
          ))}
        </div>
        <label className="tri">
          Trier par{' '}
          <select value={tri} onChange={(e) => setTri(e.target.value)}>
            <option value="nouveautes">Nouveautés</option>
            <option value="prix-croissant">Prix croissant</option>
            <option value="prix-decroissant">Prix décroissant</option>
          </select>
        </label>
      </div>

      <div className="etendoir">
        <div className="chute" aria-hidden="true"><Neige flocons={130} taille={8} vitesse={0.6} opacite={0.85} /></div>
        {erreur ? (
          <div className="souci">
            <h2 className="titre">La collection n’a pas pu se charger.</h2>
            <p>Vérifie ta connexion, puis réessaie.</p>
            <button type="button" className="bouton" onClick={recharger}>Réessayer</button>
          </div>
        ) : (
          <main className={choix === 'bonnets' ? 'corde que-bonnets' : 'corde'} aria-busy={!produits}>
            {produits ? pieces : Array.from({ length: 8 }, (_, i) => <div key={i} className="piece attente" />)}
          </main>
        )}
      </div>
      <Pied />
    </>
  );
}
