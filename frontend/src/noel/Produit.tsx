import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { API_URL } from '../config/api';
import { useCart } from '../context/CartContext';
import Article, { intitule, Suspendu } from './Article';
import { Entete, Pied, Souci, useTitre } from './Communs';
import Neige from './Neige';
import { couleurUnique, grande, imageSuspendue, nom, photo, photos, prix, rayon, useProduits, type Product } from './produits';

const MEME_RAYON = { tshirts: 'D’autres t-shirts', bonnets: 'Aussi sur la guirlande', pulls: 'D’autres pulls' };

export default function Produit() {
  const { id } = useParams<{ id: string }>();
  const { produits } = useProduits();
  const { addToCart } = useCart();
  const [seul, setSeul] = useState<Product | null>(null);
  const [introuvable, setIntrouvable] = useState(false);
  const [vue, setVue] = useState(0);
  const [taille, setTaille] = useState('');
  const [couleur, setCouleur] = useState('');
  const [quantite, setQuantite] = useState(1);
  const [manque, setManque] = useState('');

  useEffect(() => {
    let actif = true;
    setSeul(null); setIntrouvable(false); setVue(0); setTaille(''); setCouleur(''); setQuantite(1); setManque('');
    fetch(`${API_URL}/products/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((p) => actif && setSeul(p))
      .catch((e) => { console.error('Chargement du produit :', e); if (actif) setIntrouvable(true); });
    return () => { actif = false; };
  }, [id]);

  const produit = seul ?? produits?.find((p) => p._id === id) ?? null;
  useTitre(produit ? intitule(produit) : 'Produit');

  if (!produit) {
    return (
      <>
        <Entete />
        <main className="page">
          {introuvable
            ? <Souci titre="Cette pièce n’est plus là." texte="Le lien a changé, ou la connexion a coupé."><Link className="bouton" to="/collection">Voir la collection</Link></Souci>
            : <div className="chargement" role="status">Chargement…</div>}
        </main>
        <Pied compact />
      </>
    );
  }

  const tailles = produit.tailles ?? [], couleurs = produit.couleurs ?? [];
  const tailleChoisie = tailles.length === 1 ? tailles[0] : taille;
  const couleurChoisie = couleurUnique(produit) ?? couleur;
  const epuise = produit.stock <= 0;
  const images = photos(produit);
  const aussi = (produits ?? []).filter((p) => p._id !== produit._id && p.stock > 0);
  const suite = [...aussi.filter((p) => rayon(p) === rayon(produit)), ...aussi.filter((p) => rayon(p) !== rayon(produit))].slice(0, 4);

  const ajouter = () => {
    if (tailles.length && !tailleChoisie) return setManque('taille');
    if (couleurs.length && !couleurChoisie) return setManque('couleur');
    setManque('');
    addToCart(produit, quantite, tailleChoisie || undefined, couleurChoisie || undefined);
  };

  const suspendu = imageSuspendue(produit);
  // Les pulls se montrent seulement de face et de dos, en grand
  const guirlande = rayon(produit) !== 'pulls';
  const decalage = guirlande ? 1 : 0;
  const legende = (i: number) => (guirlande ? `photo ${i + 1}` : ['Devant', 'Dos'][i] ?? `Photo ${i + 1}`);

  return (
    <>
      <Entete />
      <main className="fiche">
        <div className={`vitrine${guirlande ? '' : ' studio-pull'}`}>
          <Neige className="neige" flocons={110} taille={8} vitesse={0.6} />
          {guirlande && vue === 0 ? (
            <div className={`accrochage rayon-${rayon(produit)}`} key="accroche"><Suspendu produit={produit} priorite /></div>
          ) : (
            <div className="tirage" key={vue}>
              <img src={grande(images[vue - decalage])} alt={`${intitule(produit)}, ${legende(vue - decalage)}`} />
            </div>
          )}
          {(guirlande ? suspendu || images.length > 1 : images.length > 1) && (
            <div className="vues" role="group" aria-label="Photos">
              {guirlande && (
                <button type="button" aria-pressed={vue === 0} aria-label="Sur la guirlande" onClick={() => setVue(0)}>
                  <img src={suspendu ?? photo(images[0], 160)} alt="" />
                </button>
              )}
              {images.map((u, i) => (
                <button key={u} type="button" aria-pressed={vue === i + decalage} aria-label={legende(i)} onClick={() => setVue(i + decalage)}>
                  <img src={photo(u, 240)} alt="" />
                  {!guirlande && <span>{legende(i)}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="details">
          <Link className="retour" to="/collection">Toute la collection</Link>
          <h1 className="titre">{nom(produit)}</h1>
          <p className="montant">{prix(produit.prix)}{!epuise && produit.stock <= 3 && <span>Plus que {produit.stock} en stock</span>}</p>
          <p>{produit.description}</p>

          {epuise ? (
            <p className="epuise">Épuisé. D’autres pièces t’attendent juste en dessous.</p>
          ) : (
            <>
              {tailles.length > 1 && (
                <fieldset>
                  <legend>Taille</legend>
                  <div className="choix">
                    {tailles.map((t) => <button key={t} type="button" aria-pressed={taille === t} onClick={() => { setTaille(t); setManque(''); }}>{t}</button>)}
                  </div>
                  {manque === 'taille' && <p className="manque" role="alert">Choisis ta taille pour l’ajouter au panier.</p>}
                </fieldset>
              )}
              {couleurs.length > 1 && (
                <fieldset>
                  <legend>Couleur</legend>
                  <div className="choix">
                    {couleurs.map((c) => <button key={c} type="button" aria-pressed={couleur === c} onClick={() => { setCouleur(c); setManque(''); }}>{c}</button>)}
                  </div>
                  {manque === 'couleur' && <p className="manque" role="alert">Choisis ta couleur pour l’ajouter au panier.</p>}
                </fieldset>
              )}
              <div className="achat">
                <Quantite n={quantite} max={produit.stock} changer={setQuantite} />
                <button type="button" className="bouton" onClick={ajouter}>Ajouter au panier, {prix(produit.prix * quantite)}</button>
              </div>
            </>
          )}
          <ul className="infos">
            <li>Paiement à la livraison, en espèces ou par Mobile Money.</li>
            <li>Livraison gratuite pour les commandes de plus de 20&nbsp;000&nbsp;F.</li>
          </ul>
        </div>
      </main>

      {suite.length > 0 && (
        <section className="suite">
          <h2 className="titre">{MEME_RAYON[rayon(produit)]}</h2>
          <div className="corde">{suite.map((p, i) => <Article key={p._id} produit={p} rang={i} dernier={i === suite.length - 1} />)}</div>
        </section>
      )}
      <Pied compact />
    </>
  );
}

export function Quantite({ n, max, changer }: { n: number; max: number; changer: (n: number) => void }) {
  return (
    <div className="quantite" role="group" aria-label="Quantité">
      <button type="button" aria-label="Moins" disabled={n <= 1} onClick={() => changer(n - 1)}>−</button>
      <output>{n}</output>
      <button type="button" aria-label="Plus" disabled={n >= max} onClick={() => changer(n + 1)}>+</button>
    </div>
  );
}
