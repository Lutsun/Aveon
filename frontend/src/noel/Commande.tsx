import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';
import { useCart } from '../context/CartContext';
import { Bandeau, Entete, lienWhatsapp, Pied, useTitre } from './Communs';
import { Vignette } from './Panier';
import { nom, prix } from './produits';

const VIDE = { firstName: '', lastName: '', email: '', phone: '', address: '', city: 'Dakar', country: 'Sénégal', deliveryInstructions: '' };
type Fiche = typeof VIDE;

const CHAMPS: { cle: keyof Fiche; texte: string; type?: string; auto: string; large?: boolean; exemple?: string }[] = [
  { cle: 'firstName', texte: 'Prénom', auto: 'given-name' },
  { cle: 'lastName', texte: 'Nom', auto: 'family-name' },
  { cle: 'phone', texte: 'Téléphone', type: 'tel', auto: 'tel', exemple: '+221 XX XXX XX XX' },
  { cle: 'email', texte: 'E-mail', type: 'email', auto: 'email' },
  { cle: 'address', texte: 'Adresse', auto: 'street-address', large: true, exemple: 'Numéro, rue, quartier' },
  { cle: 'city', texte: 'Ville', auto: 'address-level2' },
  { cle: 'country', texte: 'Pays', auto: 'country-name' },
];

function preparer(cart: ReturnType<typeof useCart>['cart'], total: number, f: Fiche) {
  return {
    items: cart.map((a) => ({
      productId: a.product._id,
      productName: a.product.nom,
      quantity: a.quantity,
      size: a.size,
      color: a.color,
      price: a.product.prix,
      totalPrice: a.product.prix * a.quantity,
    })),
    customerInfo: {
      firstName: f.firstName,
      lastName: f.lastName,
      email: f.email,
      phone: f.phone,
      address: { street: f.address, city: f.city, country: f.country },
      deliveryInstructions: f.deliveryInstructions,
    },
    paymentMethod: 'Paiement à la livraison',
    total,
  };
}

function messageWhatsapp(o: ReturnType<typeof preparer>, id: string) {
  const c = o.customerInfo;
  const articles = o.items.map((i) =>
    `• ${i.productName} x${i.quantity}${i.size ? ` (Taille: ${i.size})` : ''}${i.color ? ` (Couleur: ${i.color})` : ''} - ${i.totalPrice} FCFA`
  ).join('\n');
  return `NOUVELLE COMMANDE AVEON 🛒

Commande #${id.slice(-8)}

👤 Client: ${c.firstName} ${c.lastName}
📞 Téléphone: ${c.phone}
📧 Email: ${c.email}

📍 Adresse de livraison:
${c.address.street}
${c.address.city}, ${c.address.country}

📝 Instructions: ${c.deliveryInstructions || 'Aucune'}

📦 Articles commandés:
${articles}

💰 Total: ${o.total} FCFA
💳 Paiement: À la livraison

Merci de traiter cette commande rapidement ! 🙏`;
}

export default function Commande() {
  useTitre('Commander');
  const { cart, getCartTotal, clearCart, setToast, hasItemsWithMissingOptions } = useCart();
  const navigate = useNavigate();
  const [etape, setEtape] = useState<1 | 2>(1);
  const [f, setF] = useState<Fiche>(VIDE);
  const [connu, setConnu] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [echec, setEchec] = useState(false);
  const fini = useRef(false);

  // Un client déjà venu retrouve ses informations (cookie du backend)
  useEffect(() => {
    fetch(`${API_URL}/customers/me`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const c = d?.customer;
        if (!c) return;
        setF((avant) => Object.values({ ...avant, city: '', country: '' }).some(Boolean) ? avant : {
          firstName: c.firstName || '', lastName: c.lastName || '', email: c.email || '', phone: c.phone || '',
          address: c.address?.street || '', city: c.address?.city || 'Dakar', country: c.address?.country || 'Sénégal',
          deliveryInstructions: c.deliveryInstructions || '',
        });
        setConnu(Boolean(c.firstName));
      })
      .catch(() => {});
  }, []);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [etape]);

  if (cart.length === 0 && !fini.current) return <Navigate to="/cart" replace />;
  if (hasItemsWithMissingOptions()) return <Navigate to="/cart" replace />;

  const total = getCartTotal();

  const valider = async (e: React.FormEvent) => {
    e.preventDefault();
    if (etape === 1) return setEtape(2);
    if (envoi) return;
    setEnvoi(true);
    setEchec(false);
    // L'onglet est ouvert pendant le clic : plus tard, les téléphones le bloqueraient
    const onglet = window.open('', '_blank');
    try {
      const commande = preparer(cart, total, f);
      const r = await fetch(`${API_URL}/commandes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(commande),
      });
      if (!r.ok) throw new Error(await r.text());
      const { commandeId } = await r.json();
      const whatsapp = lienWhatsapp(messageWhatsapp(commande, commandeId));
      if (onglet) { onglet.opener = null; onglet.location.href = whatsapp; }

      fetch(`${API_URL}/notifications/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ orderId: commandeId, orderData: commande, customerEmail: f.email }),
      }).catch((err) => console.error('E-mail de confirmation :', err));

      fini.current = true;
      navigate(`/order-confirmation/${commandeId}`, { replace: true, state: { whatsapp } });
      clearCart();
      setToast(null);
    } catch (err) {
      console.error('Création de la commande :', err);
      onglet?.close();
      setEchec(true);
      setEnvoi(false);
    }
  };

  return (
    <>
      <Entete />
      <Bandeau
        titre={etape === 1 ? 'On livre où ?' : 'Tout est bon ?'}
        texte={etape === 1 ? 'Étape 1 sur 2 : ton adresse de livraison.' : 'Étape 2 sur 2 : relis ta commande avant de l’envoyer.'}
        decor={<Ciel cle={etape} />}
      >
        <ol className="trajet" aria-label="Étapes de la commande">
          {['Adresse', 'Relecture', 'WhatsApp'].map((t, i) => (
            <li key={t} className={i + 1 < etape ? 'faite' : i + 1 === etape ? 'en-cours' : undefined} aria-current={i + 1 === etape ? 'step' : undefined}>{t}</li>
          ))}
        </ol>
      </Bandeau>
      <main className="page">
        <form className="deux" onSubmit={valider}>
          {etape === 1 ? (
            <div className="formulaire">
              {connu && <p className="large">Bon retour {f.firstName}. Tes informations sont déjà remplies.</p>}
              {CHAMPS.map((c) => (
                <label key={c.cle} className={c.large ? 'large' : undefined}>
                  {c.texte}
                  <input type={c.type ?? 'text'} name={c.cle} autoComplete={c.auto} placeholder={c.exemple} required value={f[c.cle]} onChange={(e) => setF({ ...f, [c.cle]: e.target.value })} />
                </label>
              ))}
              <label className="large">
                Instructions pour le livreur (facultatif)
                <textarea name="deliveryInstructions" rows={3} placeholder="Point de repère, code d’accès…" value={f.deliveryInstructions} onChange={(e) => setF({ ...f, deliveryInstructions: e.target.value })} />
              </label>
            </div>
          ) : (
            <div className="relecture">
              <section>
                <h2>Livraison</h2>
                <p>{f.firstName} {f.lastName}<br />{f.address}<br />{f.city}, {f.country}</p>
                <p>{f.phone}<br />{f.email}</p>
                {f.deliveryInstructions && <p>{f.deliveryInstructions}</p>}
                <button type="button" className="lien" onClick={() => setEtape(1)}>Modifier</button>
              </section>
              <section>
                <h2>Paiement</h2>
                <p>Tu paies {prix(total)} à la réception, en espèces ou par Mobile Money.</p>
              </section>
              <section>
                <h2>Dernière étape sur WhatsApp</h2>
                <p>WhatsApp va s’ouvrir avec ta commande déjà écrite. Appuie sur Envoyer, et on s’en occupe.</p>
              </section>
            </div>
          )}

          <aside className="recap">
            <ul>
              {cart.map((a) => (
                <li key={a.customId}>
                  <Vignette article={a} />
                  <span><b>{nom(a.product)}</b>{[a.size, `x${a.quantity}`].filter(Boolean).join(', ')}</span>
                  <span>{prix(a.product.prix * a.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="gros"><span>Total</span><b>{prix(total)}</b></p>
            {echec && <p className="manque" role="alert">La commande n’est pas partie. Vérifie ta connexion et réessaie, ton panier est gardé.</p>}
            <button type="submit" className="bouton" disabled={envoi}>{etape === 1 ? 'Continuer' : envoi ? 'Envoi…' : 'Confirmer la commande'}</button>
            {etape === 1 && <Link className="lien" to="/cart">Retour au panier</Link>}
          </aside>
        </form>
      </main>
      <Pied compact />
    </>
  );
}

/** Le ciel du bandeau : la lune, et le traîneau du Père Noël qui traverse à chaque étape. */
function Ciel({ cle }: { cle: number }) {
  return (
    <div className="ciel" aria-hidden="true">
      <span className="lune" />
      <span className="vol" key={cle}><img src="/noel/traineau.webp" alt="" /></span>
    </div>
  );
}
