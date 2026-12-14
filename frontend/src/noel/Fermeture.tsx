import { useEffect, useRef, useState } from 'react';
import Logo from './Logo';
import { REOUVERTURE } from '../config/site';
import { tempsRestant, tricoter } from './tricot';
import './fermeture.css';

const FIN = Date.parse(REOUVERTURE ?? '') || Date.now();
const DATE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Africa/Dakar' }).format(FIN);
const whatsapp = (texte: string) => `https://wa.me/221777203162?text=${encodeURIComponent(texte)}`;

export default function Fermeture() {
  const page = useRef<HTMLDivElement>(null);
  const knit = useRef<HTMLCanvasElement>(null);
  const neige = useRef<HTMLImageElement>(null);
  const neigeMobile = useRef<HTMLImageElement>(null);
  const [[jours, heures, minutes], setReste] = useState(() => tempsRestant(FIN));

  useEffect(
    () => tricoter(page.current!, knit.current!, [neige.current!, neigeMobile.current!], FIN),
    []
  );

  // Texte pour les lecteurs d'écran, et réouverture automatique à l'heure dite
  useEffect(() => {
    const t = setInterval(() => {
      setReste(tempsRestant(FIN));
      if (import.meta.env.PROD && Date.now() >= FIN) window.location.reload();
    }, 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="fermeture" ref={page}>
      <canvas
        className="knit"
        ref={knit}
        role="img"
        aria-label="Un pull de Noël rouge tricoté en direct : les rennes et le traîneau chargé de cadeaux traversent la maille au-dessus du compte à rebours"
      />
      <div className="fold" />
      <img className="drift d" ref={neige} src="/noel/f-snow.webp" width={1920} height={900} alt="" />
      <img className="drift m" ref={neigeMobile} src="/noel/f-snow-p.webp" width={900} height={1200} alt="" />
      <header className="top">
        <span role="img" aria-label="AVEON"><Logo /></span>
        <nav>
          <a href="https://www.instagram.com/aveondakar/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.tiktok.com/@aveondakar" target="_blank" rel="noopener noreferrer">TikTok</a>
        </nav>
      </header>
      <main className="say">
        <h1>On revient avec les pulls.</h1>
        <p>Boutique fermée jusqu’au {DATE}.</p>
        <p className="sr">Ouverture dans {jours} jours, {heures} heures et {minutes} minutes.</p>
        <div className="acts">
          <a className="btn" href={whatsapp('Salut AVEON ! Préviens-moi quand les pulls de Noël sortent.')} target="_blank" rel="noopener noreferrer">
            Préviens-moi sur WhatsApp
          </a>
          <a className="ask" href={whatsapp("Salut AVEON ! J'ai une question sur ma commande en cours.")} target="_blank" rel="noopener noreferrer">
            Une commande en cours&nbsp;?
          </a>
        </div>
      </main>
    </div>
  );
}
