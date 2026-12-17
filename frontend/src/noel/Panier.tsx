import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart, type CartItem } from '../context/CartContext';
import { Bandeau, Entete, Pied, useTitre } from './Communs';
import { Quantite } from './Produit';
import { imageSuspendue, nom, photo, photos, prix } from './produits';

const manque = (a: CartItem) => {
  const t = a.product.tailles?.length > 0 && !a.size, c = a.product.couleurs?.length > 0 && !a.color;
  return t ? 'taille' : c ? 'couleur' : null;
};

export function Vignette({ article }: { article: CartItem }) {
  const p = article.product;
  return <img className={imageSuspendue(p) ? 'vignette' : 'vignette photo'} src={imageSuspendue(p) ?? photo(photos(p)[0], 240)} alt="" />;
}

export function Ligne({ article, surLien }: { article: CartItem; surLien?: () => void }) {
  const { removeFromCart, updateQuantity } = useCart();
  const p = article.product, lien = `/produit/${p._id}`, oubli = manque(article);
  const options = [article.size, p.couleurs?.length > 1 ? article.color : null].filter(Boolean).join(', ');
  return (
    <li className="ligne">
      <Link to={lien} onClick={surLien} tabIndex={-1} aria-hidden="true"><Vignette article={article} /></Link>
      <div>
        <div className="haut">
          <Link to={lien} onClick={surLien}><b>{nom(p)}</b>{options && <span>{options}</span>}</Link>
          <span className="somme">{prix(p.prix * article.quantity)}</span>
        </div>
        {oubli && <Link className="manque" to={lien} onClick={surLien}>Choisis ta {oubli} sur la fiche du produit</Link>}
        <div className="bas">
          <Quantite n={article.quantity} max={p.stock} changer={(n) => updateQuantity(article.customId, n)} />
          <button type="button" className="lien" onClick={() => removeFromCart(article.customId)} aria-label={`Retirer ${nom(p)} du panier`}>Retirer</button>
        </div>
      </div>
    </li>
  );
}

/** Le panier qui s'ouvre sur le côté. */
export function PanierLateral() {
  const { cart, isCartOpen, setIsCartOpen, getCartTotal, hasItemsWithMissingOptions } = useCart();
  const navigate = useNavigate();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current!;
    if (isCartOpen && !d.open) d.showModal();
    if (!isCartOpen && d.open) d.close();
    document.documentElement.style.overflow = isCartOpen ? 'hidden' : '';
    return () => { document.documentElement.style.overflow = ''; };
  }, [isCartOpen]);

  const fermer = () => setIsCartOpen(false);
  const aller = (vers: string) => { fermer(); navigate(vers); };

  return (
    <dialog ref={ref} className="lateral" aria-label="Panier" onClose={fermer} onClick={(e) => e.target === ref.current && fermer()}>
      <div className="feuille">
        <div className="tete">
          <h2 className="titre">Panier</h2>
          <button type="button" className="lien" onClick={fermer}>Fermer</button>
        </div>
        {cart.length === 0 ? (
          <div className="vide">
            <img src="/noel/couvercle-rouge.webp" alt="" />
            <p>Rien sous le sapin pour l’instant.</p>
            <button type="button" className="bouton" onClick={() => aller('/collection')}>Choisir un cadeau</button>
          </div>
        ) : (
          <>
            <ul>{cart.map((a) => <Ligne key={a.customId} article={a} surLien={fermer} />)}</ul>
            <div className="total">
              <p><span>Sous-total</span><b>{prix(getCartTotal())}</b></p>
              <button type="button" className="bouton" disabled={hasItemsWithMissingOptions()} onClick={() => aller('/checkout')}>Commander</button>
              <button type="button" className="lien" onClick={() => aller('/cart')}>Voir le panier</button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

export default function Panier() {
  useTitre('Panier');
  const { cart, clearCart, getCartTotal, getCartCount, getItemsWithMissingOptions } = useCart();
  const navigate = useNavigate();
  const oublis = getItemsWithMissingOptions().length;

  return (
    <>
      <Entete />
      <Bandeau titre={cart.length ? 'Ton panier' : 'Rien sous le sapin pour l’instant.'} texte={cart.length ? `${getCartCount()} article${getCartCount() > 1 ? 's' : ''}, ${prix(getCartTotal())}.` : 'Ton panier est vide.'} />
      <main className="page">
        {cart.length === 0 ? (
          <div className="souci"><Link className="bouton" to="/collection">Choisir un cadeau</Link></div>
        ) : (
          <>
            <div className="deux">
              <div>
                <ul className="lignes">{cart.map((a) => <Ligne key={a.customId} article={a} />)}</ul>
                <button type="button" className="lien" onClick={clearCart}>Vider le panier</button>
              </div>
              <aside className="recap">
                <p><span>{getCartCount()} article{getCartCount() > 1 ? 's' : ''}</span><span>{prix(getCartTotal())}</span></p>
                <p><span>Livraison</span><span>Selon la zone</span></p>
                <p className="gros"><span>Total</span><b>{prix(getCartTotal())}</b></p>
                {oublis > 0 && <p className="manque">Il manque une taille ou une couleur sur {oublis} article{oublis > 1 ? 's' : ''}.</p>}
                <button type="button" className="bouton" disabled={oublis > 0} onClick={() => navigate('/checkout')}>Commander</button>
                <Link className="lien" to="/collection">Continuer mes achats</Link>
              </aside>
            </div>
          </>
        )}
      </main>
      <Pied compact />
    </>
  );
}
