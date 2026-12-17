import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { API_URL } from '../config/api';
import { Bandeau, Entete, Pied, Souci, useTitre } from './Communs';
import Neige from './Neige';
import { prix } from './produits';

interface CommandeRecue {
  _id: string;
  customerInfo: { firstName: string; lastName: string; email: string };
  items: { productName: string; quantity: number; price: number; size?: string; color?: string }[];
  total: number;
  date: string;
}

export default function Confirmation() {
  useTitre('Commande confirmée');
  const { id } = useParams<{ id: string }>();
  const whatsapp = (useLocation().state as { whatsapp?: string } | null)?.whatsapp;
  const [commande, setCommande] = useState<CommandeRecue | null>(null);
  const [charge, setCharge] = useState(true);

  useEffect(() => {
    let actif = true;
    fetch(`${API_URL}/commandes/${id}`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((d) => actif && setCommande(d))
      .catch((e) => console.error('Chargement de la commande :', e))
      .finally(() => actif && setCharge(false));
    return () => { actif = false; };
  }, [id]);

  return (
    <>
      <Entete />
      {commande && <Bandeau titre={`Merci ${commande.customerInfo.firstName}, c’est noté.`} texte={`Commande #${commande._id.slice(-8)}`} />}
      <main className="page">
        {charge ? (
          <div className="chargement" role="status">Chargement…</div>
        ) : !commande ? (
          <Souci titre="Commande introuvable." texte="Vérifie le lien, ou réessaie dans un instant.">
            <Link className="bouton" to="/">Retour à l’accueil</Link>
          </Souci>
        ) : (
          <div className="merci">
            <div className="paquet"><Neige className="neige" flocons={90} taille={8} /><img src="/noel/couvercle-rouge.webp" alt="Boîte cadeau AVEON rouge au ruban blanc" /></div>
            <div>
              {whatsapp ? (
                <>
                  <p>Il reste à envoyer ta commande sur WhatsApp. Si la conversation ne s’est pas ouverte, touche le bouton.</p>
                  <a className="bouton" href={whatsapp} target="_blank" rel="noopener noreferrer">Ouvrir WhatsApp</a>
                </>
              ) : (
                <p>On t’écrit sur WhatsApp pour la livraison.</p>
              )}
              <div className="recap">
                <p><span>Commande #{commande._id.slice(-8)}</span><span>{new Date(commande.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span></p>
                {commande.items.map((a, i) => (
                  <p key={i}><span>{a.productName}{a.size ? `, ${a.size}` : ''}{a.color ? `, ${a.color}` : ''}, x{a.quantity}</span><span>{prix(a.price * a.quantity)}</span></p>
                ))}
                <p className="gros"><span>Total à la livraison</span><b>{prix(commande.total)}</b></p>
              </div>
              <Link className="lien" to="/collection">Continuer mes achats</Link>
            </div>
          </div>
        )}
      </main>
      <Pied compact />
    </>
  );
}
