import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { CartProvider, useCart } from '../context/CartContext';
import Accueil from './Accueil';
import Collection from './Collection';
import Commande from './Commande';
import { Bandeau, Entete, Pied } from './Communs';
import Confirmation from './Confirmation';
import Panier, { PanierLateral } from './Panier';
import Produit from './Produit';
import './noel.css';

/** Nouvelle page : on repart du haut, ou de la section demandée (#bonnets…). */
function Defilement() {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else if (type !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, type]);
  return null;
}

function Message() {
  const { toast, setToast, isCartOpen, setIsCartOpen } = useCart();
  // Panier ouvert, la ligne ajoutée se voit déjà : on ne montre alors que les problèmes
  const visible = toast && (toast.type === 'error' || !isCartOpen);
  const ajoute = toast?.type === 'success' && toast.message.includes('ajouté');
  return (
    <div className="message" role="status" data-type={toast?.type}>
      {visible && (
        <p>
          {ajoute ? 'Ajouté au panier' : toast.message}
          {ajoute && <button type="button" onClick={() => { setToast(null); setIsCartOpen(true); }}>Voir</button>}
        </p>
      )}
    </div>
  );
}

export default function NoelApp() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Defilement />
        <div className="noel">
          <Routes>
            <Route path="/" element={<Accueil />} />
            <Route path="/collection" element={<Collection />} />
            <Route path="/produit/:id" element={<Produit />} />
            <Route path="/cart" element={<Panier />} />
            <Route path="/checkout" element={<Commande />} />
            <Route path="/order-confirmation/:id" element={<Confirmation />} />
            <Route path="*" element={
              <>
                <Entete />
                <Bandeau titre="Perdu dans la neige." texte="Cette page n’existe pas." />
                <main className="page"><div className="souci"><Link className="bouton" to="/">Retour à l’accueil</Link></div></main>
                <Pied compact />
              </>
            } />
          </Routes>
          <PanierLateral />
          <Message />
        </div>
      </CartProvider>
    </BrowserRouter>
  );
}
