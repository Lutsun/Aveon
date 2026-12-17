import { useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Logo from './Logo';
import Guirlande from './Guirlande';
import Neige from './Neige';

export const WHATSAPP = '221777203162';
export const lienWhatsapp = (texte: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texte)}`;
const CONTACT = lienWhatsapp("Salut AVEON ! J'ai une question.");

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
        <button type="button" onClick={() => setIsCartOpen(true)}>{n ? `Panier (${n})` : 'Panier'}</button>
      </nav>
      {!flottant && <Guirlande />}
    </header>
  );
}

export function Pied({ compact = false }: { compact?: boolean }) {
  const liens = (
    <div className="liens">
      <Logo height={18} />
      <span>Vision on, pression none.</span>
      <Link to="/collection">Collection</Link>
      <a href={CONTACT} target="_blank" rel="noopener noreferrer">Contact</a>
      <a href="https://www.instagram.com/aveondakar/" target="_blank" rel="noopener noreferrer">Instagram</a>
      <a href="https://www.tiktok.com/@aveondakar" target="_blank" rel="noopener noreferrer">TikTok</a>
      <span>© {new Date().getFullYear()} AVEON</span>
    </div>
  );
  if (compact) return <footer className="pied compact">{liens}</footer>;
  return (
    <footer className="pied">
      <img src="/noel/boule.webp" alt="Boule de Noël rouge AVEON suspendue à une branche de sapin enneigée" loading="lazy" />
      <div className="voile" aria-hidden="true" />
      <div className="contenu">
        <h2 className="titre">Joyeux Noël et bonne année.</h2>
        {liens}
      </div>
    </footer>
  );
}

/** Bandeau de titre des pages : velours rouge, neige et filet doré, comme l'annonce de l'accueil. */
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
