import { useEffect, useState } from 'react';
import Logo from './Logo';
import Neige from './Neige';
import { REOUVERTURE } from '../config/site';
import './fermeture.css';

const FIN = Date.parse(REOUVERTURE ?? '') || Date.now();
const DATE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Africa/Dakar' }).format(FIN);
const whatsapp = (texte: string) => `https://wa.me/221777203162?text=${encodeURIComponent(texte)}`;

function reste(): [number, number, number, number] {
  const s = Math.max(0, Math.floor((FIN - Date.now()) / 1000));
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
}

const UNITES = ['jours', 'heures', 'minutes', 'secondes'];

export default function Fermeture() {
  const [temps, setTemps] = useState(reste);

  // Le compte à rebours avance chaque seconde ; à l'heure dite, la boutique se rouvre
  useEffect(() => {
    const t = setInterval(() => {
      setTemps(reste());
      if (import.meta.env.PROD && Date.now() >= FIN) window.location.reload();
    }, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="fermeture">
      <picture>
        <source media="(max-width: 760px)" srcSet="/noel/drop-m.webp" />
        <img className="fond" src="/noel/drop.webp" alt="Le logo AVEON tricoté en écru sur un pull rouge, entre des rennes et des flocons, éclairé dans la nuit" />
      </picture>
      <div className="voile" />
      <Neige className="flocons" flocons={140} taille={16} vitesse={0.55} opacite={0.8} />

      <header className="top">
        <span role="img" aria-label="AVEON"><Logo /></span>
        <nav>
          <a href="https://www.instagram.com/aveondakar/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.tiktok.com/@aveondakar" target="_blank" rel="noopener noreferrer">TikTok</a>
        </nav>
      </header>

      <main className="bas">
        <div className="annonce">
          <h1>Winter Drop</h1>
          <p>Les pulls AVEON sortent le {DATE} à minuit. D’ici là, la boutique est fermée.</p>
          <div className="acts">
            <a className="btn" href={whatsapp('Salut AVEON ! Préviens-moi quand le Winter Drop sort.')} target="_blank" rel="noopener noreferrer">
              Préviens-moi sur WhatsApp
            </a>
            <a className="ask" href={whatsapp("Salut AVEON ! J'ai une question sur ma commande en cours.")} target="_blank" rel="noopener noreferrer">
              Une commande en cours&nbsp;?
            </a>
          </div>
        </div>
        <div className="compte" role="timer" aria-label={`Ouverture dans ${temps[0]} jours, ${temps[1]} heures et ${temps[2]} minutes`}>
          {temps.map((v, i) => (
            <div key={i}>
              <span className="chiffre" aria-hidden="true">
                <span key={v}>{String(v).padStart(2, '0')}</span>
              </span>
              <span className="unite" aria-hidden="true">{UNITES[i]}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
