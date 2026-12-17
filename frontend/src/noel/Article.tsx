import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { couleurUnique, imageSuspendue, nom, photo, photos, prix, rayon, type Product } from './produits';

const GENRE = { tshirts: 'T-shirt ', bonnets: '', pulls: 'Pull ' };
export const intitule = (p: Product) => (nom(p).toLowerCase().startsWith(GENRE[rayon(p)].trim().toLowerCase()) ? nom(p) : GENRE[rayon(p)] + nom(p));

/** Le vêtement pendu à la guirlande par ses pinces. */
export function Suspendu({ produit, priorite = false }: { produit: Product; priorite?: boolean }) {
  const image = imageSuspendue(produit);
  const alt = `${intitule(produit)} AVEON accroché à la guirlande`;
  if (image) return <img src={image} width={840} height={910} alt={alt} loading={priorite ? 'eager' : 'lazy'} />;
  return (
    <span className="epingle">
      <img src={photo(photos(produit)[0], 700)} alt={alt} loading={priorite ? 'eager' : 'lazy'} />
    </span>
  );
}

/** Une pièce de la collection : image en studio, nom, prix, et ajout au panier en touchant une taille. */
export default function Article({ produit, rang }: { produit: Product; rang: number; dernier?: boolean }) {
  const { cart, addToCart, setIsCartOpen } = useCart();
  const [ajout, setAjout] = useState<string | null>(null);
  const epuise = produit.stock <= 0;
  const lien = `/produit/${produit._id}`;
  // Ajout direct seulement s'il ne reste que la taille à choisir
  const direct = produit.tailles?.length > 0 && (produit.couleurs?.length ?? 0) <= 1;
  // Les pulls montrent leur devant, puis leur dos au survol ; le reste garde son image accrochée
  const [devant, dos] = rayon(produit) === 'pulls' ? photos(produit) : [];
  const nouveau = produit.tags?.includes('nouveau') && rayon(produit) === 'pulls';

  const ajouter = (taille: string) => {
    const deja = cart.find((c) => c.product._id === produit._id && c.size === taille)?.quantity ?? 0;
    addToCart(produit, 1, taille, couleurUnique(produit));
    setIsCartOpen(false); // ici, on reste dans la collection
    if (deja + 1 > produit.stock) return;
    setAjout(taille);
    setTimeout(() => setAjout((t) => (t === taille ? null : t)), 1500);
  };

  return (
    <article className={`piece sorte-${rayon(produit)}${dos ? ' recto-verso' : ''}${epuise ? ' epuisee' : ''}`}>
      <Link className="cadre" to={lien} tabIndex={-1} aria-hidden="true">
        {devant ? (
          <>
            <img className="face" src={photo(devant, 900)} alt="" loading={rang < 6 ? 'eager' : 'lazy'} />
            {dos && <img className="revers" src={photo(dos, 900)} alt="" loading="lazy" />}
          </>
        ) : (
          <span className="cintre"><Suspendu produit={produit} priorite={rang < 6} /></span>
        )}
        {nouveau && <span className="pastille">Nouveau</span>}
      </Link>
      <div className="etiquette">
        <h2><Link to={lien}>{nom(produit)}</Link></h2>
        <b>{prix(produit.prix)}</b>
      </div>
      <div className="tailles">
        {epuise ? (
          <span>Épuisé</span>
        ) : direct ? (
          produit.tailles.map((t) => (
            <button key={t} type="button" className={ajout === t ? 'ok' : undefined} onClick={() => ajouter(t)} aria-label={`Ajouter ${nom(produit)}, taille ${t}, au panier`}>
              {ajout === t ? 'Ajouté' : t}
            </button>
          ))
        ) : (
          <Link to={lien}>Choisir</Link>
        )}
      </div>
    </article>
  );
}
