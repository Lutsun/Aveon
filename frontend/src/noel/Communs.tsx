import { useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Instagram, ShoppingBag } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTiktok } from '@fortawesome/free-brands-svg-icons';
import { useCart } from '../context/CartContext';
import Logo from './Logo';
import Guirlande from './Guirlande';
import Neige from './Neige';

export const WHATSAPP = '221777203162';
export const lienWhatsapp = (texte: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texte)}`;
const CONTACT = lienWhatsapp("Salut AVEON ! J'ai une question.");
const INSTAGRAM = 'https://www.instagram.com/aveondakar/';
const TIKTOK = 'https://www.tiktok.com/@aveondakar';

function Reseaux() {
  return (
    <>
      <a className="icone" href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="AVEON sur Instagram"><Instagram size={20} strokeWidth={1.8} /></a>
      <a className="icone" href={TIKTOK} target="_blank" rel="noopener noreferrer" aria-label="AVEON sur TikTok"><FontAwesomeIcon icon={faTiktok} style={{ width: 18, height: 18 }} /></a>
    </>
  );
}

export function useTitre(titre: string) {
  useEffect(() => { document.title = `${titre} | AVEON Dakar`; }, [titre]);
}

/** En-tête. `flottant` : posé sur une image. Sinon : bandeau de nuit sous la guirlande. */
export function Entete({ flottant = false, children }: { flottant?: boolean; children?: React.ReactNode }) {
  const { getCartCount, setIsCartOpen } = useCart();
  const n = getCartCount();
  return (
    <header className={flottant ? 'entete flottant' : 'entete'}>
      {!flottant && <Neige className="neige" flocons={50} taille={6} vitesse={0.5} />}
      <Link to="/" aria-label="AVEON, accueil"><Logo height={24} /></Link>
      <nav aria-label="Navigation principale">
        <NavLink to="/collection" end>Collection</NavLink>
        <Link className="grand-ecran" to="/collection?rayon=pulls">Pulls</Link>
        <Link className="grand-ecran" to="/collection?rayon=bonnets">Bonnets</Link>
        {children}
        <span className="reseaux grand-ecran"><Reseaux /></span>
        <button type="button" className="icone sac" onClick={() => setIsCartOpen(true)} aria-label={n ? `Panier, ${n} article${n > 1 ? 's' : ''}` : 'Panier'}>
          <ShoppingBag size={22} strokeWidth={1.8} />
          {n > 0 && <span className="compte">{n}</span>}
        </button>
      </nav>
      {!flottant && <Guirlande />}
    </header>
  );
}

export function Pied({ compact = false }: { compact?: boolean }) {
  const annee = new Date().getFullYear();
  const bas = (
    <div className="bas">
      <span>© {annee} AVEON, Dakar</span>
      <span>Vision on, pression none.</span>
      <span className="reseaux"><Reseaux /></span>
    </div>
  );
  if (compact) return <footer className="pied compact">{bas}</footer>;
  return (
    <footer className="pied">
      <Neige className="neige" flocons={40} taille={8} vitesse={0.4} />
      <div className="haut">
        <div className="voeux">
          <Logo height={46} />
          <p className="titre">Joyeux Noël et bonne année.</p>
          <a className="bouton" href={CONTACT} target="_blank" rel="noopener noreferrer">Nous écrire sur WhatsApp</a>
        </div>
        <nav className="colonnes" aria-label="Pied de page">
          <div>
            <h2>Boutique</h2>
            <Link to="/collection?rayon=pulls">Pulls</Link>
            <Link to="/collection?rayon=tshirts">T-shirts</Link>
            <Link to="/collection?rayon=bonnets">Bonnets</Link>
            <Link to="/collection">Toute la collection</Link>
          </div>
          <div>
            <h2>Commander</h2>
            <p>Paiement à la livraison, en espèces ou par Mobile Money.</p>
            <p>Livraison gratuite dès 20&nbsp;000&nbsp;F.</p>
          </div>
          <div>
            <h2>Suivre AVEON</h2>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer"><Instagram size={18} strokeWidth={1.8} /> Instagram</a>
            <a href={TIKTOK} target="_blank" rel="noopener noreferrer"><FontAwesomeIcon icon={faTiktok} style={{ width: 16, height: 16 }} /> TikTok</a>
          </div>
        </nav>
      </div>
      <div className="signature" aria-hidden="true"><Logo height={400} /></div>
      {bas}
    </footer>
  );
}

/** Titre des pages : sobre, aligné à gauche, sur le fond de nuit. */
export function Bandeau({ titre, texte, children, decor }: { titre: string; texte?: React.ReactNode; children?: React.ReactNode; decor?: React.ReactNode }) {
  return (
    <section className={decor ? 'bandeau avec-decor' : 'bandeau'}>
      <Neige className="neige" flocons={60} taille={9} vitesse={0.45} />
      {decor}
      <div className="contenu">
        <h1 className="titre">{titre}</h1>
        {texte && <p>{texte}</p>}
        {children}
      </div>
    </section>
  );
}

export function Souci({ titre, texte, children }: { titre: string; texte: string; children?: React.ReactNode }) {
  return (
    <div className="souci">
      <h1 className="titre">{titre}</h1>
      <p>{texte}</p>
      {children}
    </div>
  );
}
