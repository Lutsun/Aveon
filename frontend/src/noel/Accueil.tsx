import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Entete, Pied, useTitre } from './Communs';
import Guirlande from './Guirlande';
import Logo from './Logo';
import Neige from './Neige';
import { nom, photo, photos, prix, rayon, SORTIE, useProduits, type Product } from './produits';
import './accueil.css';

const BONNETS = [
  { id: '6ae78ac7fca0dde376c13823', nom: 'Noir', image: 'bonnet-noir', pastille: '#111' },
  { id: '6ae78ac8e44978087368970f', nom: 'Blanc', image: 'bonnet-blanc', pastille: '#F2F2F0' },
];

/** Les pulls en manège 3D : il tourne seul, se fait tourner à la main, et le pull de face s'éclaire. */
function Manege({ pulls }: { pulls: Product[] }) {
  const scene = useRef<HTMLDivElement>(null);
  const anneau = useRef<HTMLDivElement>(null);
  const [face, setFace] = useState(0);

  useEffect(() => {
    const el = scene.current, a = anneau.current;
    if (!el || !a) return;
    const faces = [...a.children] as HTMLElement[];
    const n = faces.length, pas = 360 / n;
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle = 0, elan = 0, cible = 0, prochain = 0, avant = -1, id = 0, visible = false, survol = false;
    let tire: { x: number; a: number; dernier: number } | null = null, bouge = false;

    const dessine = () => {
      a.style.transform = `translateZ(calc(var(--r) * -1)) rotateY(${angle}deg)`;
      let devant = 0, meilleur = -2;
      faces.forEach((f, i) => {
        const c = Math.cos(((i * pas + angle) * Math.PI) / 180);
        if (c > meilleur) { meilleur = c; devant = i; }
        const v = Math.max(0, c);
        f.style.filter = `brightness(${(0.35 + 0.65 * v ** 3).toFixed(3)})`;
      });
      if (devant !== avant) { avant = devant; setFace(devant); }
    };
    // Il tourne d'un pull, marque une pause, puis repart ; après un geste il se cale sur le pull le plus proche.
    const boucle = (t: number) => {
      if (!tire) {
        if (Math.abs(elan) > 0.08) {
          angle += elan;
          elan *= 0.92;
          cible = Math.round(angle / pas) * pas;
          prochain = t + 3200;
        } else {
          if (!calme && !survol && t > prochain) { cible -= pas; prochain = t + 2800; }
          angle += (cible - angle) * 0.07;
        }
      }
      dessine();
      id = visible ? requestAnimationFrame(boucle) : 0;
    };
    const vue = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !id) id = requestAnimationFrame(boucle);
    });
    vue.observe(el);
    dessine();

    const appuie = (e: PointerEvent) => { tire = { x: e.clientX, a: angle, dernier: e.clientX }; bouge = false; };
    const glisse = (e: PointerEvent) => {
      if (!tire) return;
      const dx = e.clientX - tire.x;
      if (Math.abs(dx) > 6 && !bouge) { bouge = true; el.setPointerCapture(e.pointerId); el.classList.add('tire'); }
      angle = tire.a + dx * 0.22;
      elan = (e.clientX - tire.dernier) * 0.22;
      tire.dernier = e.clientX;
    };
    const lache = () => { tire = null; el.classList.remove('tire'); };
    const clic = (e: MouseEvent) => { if (bouge) { e.preventDefault(); e.stopPropagation(); bouge = false; } };
    const entre = () => { survol = true; }, sort = () => { survol = false; };
    el.addEventListener('pointerdown', appuie);
    el.addEventListener('pointermove', glisse);
    el.addEventListener('pointerup', lache);
    el.addEventListener('pointercancel', lache);
    el.addEventListener('click', clic, true);
    a.addEventListener('pointerenter', entre);
    a.addEventListener('pointerleave', sort);
    return () => {
      cancelAnimationFrame(id); vue.disconnect();
      el.removeEventListener('pointerdown', appuie); el.removeEventListener('pointermove', glisse);
      el.removeEventListener('pointerup', lache); el.removeEventListener('pointercancel', lache);
      el.removeEventListener('click', clic, true);
      a.removeEventListener('pointerenter', entre); a.removeEventListener('pointerleave', sort);
    };
  }, [pulls.length]);

  const p = pulls[face];
  return (
    <>
      <div ref={scene} className="manege" style={{ '--n': pulls.length } as Vars}>
        <div className="projecteur" aria-hidden="true" />
        <div className="plancher" aria-hidden="true" />
        <div ref={anneau} className="anneau">
          {pulls.map((x, i) => (
            <Link key={x._id} to={`/produit/${x._id}`} className="face" style={{ transform: `rotateY(${(i * 360) / pulls.length}deg) translateZ(var(--r))` }} draggable={false} tabIndex={i === face ? 0 : -1} aria-hidden={i !== face}>
              <img src={photo(photos(x)[0], 600)} alt={nom(x)} draggable={false} />
            </Link>
          ))}
        </div>
      </div>
      <p className="legende" aria-live="polite">
        {p && <><b>{nom(p)}</b><span>{p.stock > 0 ? prix(p.prix) : 'Épuisé'}</span></>}
      </p>
    </>
  );
}

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

/** Ouverture : la maille AVEON sous un projecteur qui suit la souris, ou balaie tout seul. */
function Ouverture() {
  const ref = useRef<HTMLElement>(null);
  const [suit, setSuit] = useState(false);
  const suivre = (e: React.PointerEvent) => {
    const h = ref.current;
    if (!h || e.pointerType === 'touch') return;
    const r = h.getBoundingClientRect();
    h.style.setProperty('--x', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    h.style.setProperty('--y', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    if (!suit) setSuit(true);
  };
  return (
    <section ref={ref} className={suit ? 'ouverture suit' : 'ouverture'} onPointerMove={suivre} onPointerLeave={() => setSuit(false)} aria-label="Winter Drop">
      <img className="sombre grand" src="/noel/drop.webp" alt="" />
      <img className="eclaire grand" src="/noel/drop.webp" alt="Le mot AVEON tricoté en écru sur un pull rouge, entre une rangée de rennes et une rangée de flocons" />
      <img className="petit" src="/noel/drop-m.webp" alt="Le mot AVEON tricoté en écru sur un pull rouge" />
      <div className="halo" style={{ width: 420, height: 420, left: -120, top: 120 }} />
      <div className="halo" style={{ width: 360, height: 360, right: -80, top: 60 }} />
      <div className="ombre" />
      <Neige className="neige" flocons={150} taille={14} vitesse={0.6} />
      <div className="congere" />
      <Guirlande />
      <Entete flottant />
      <div className="texte">
        <div>
          <h1>Winter Drop</h1>
          <div className="actions">
            <Link className="blanc" to="/collection?rayon=pulls">Découvrir les pulls</Link>
            <Link className="souligne" to="/collection">Toute la boutique</Link>
          </div>
        </div>
        <div className="astuce" aria-hidden="true"><i />Déplace la lumière sur la maille</div>
      </div>
    </section>
  );
}

export default function Accueil() {
  useTitre('Winter Drop');
  const { produits } = useProduits();
  const pulls = produits?.filter((p) => rayon(p) === 'pulls') ?? [];
  const [bonnet, setBonnet] = useState(0);
  const b = BONNETS[bonnet];
  const prixBonnet = produits?.find((p) => p._id === BONNETS[0].id)?.prix;

  return (
    <div className="ac">
      <Ouverture />

      <section className="vitrine-pulls" id="pulls" aria-labelledby="pulls-titre">
        <Neige className="neige" flocons={70} taille={10} vitesse={0.45} />
        <div className="mot">
          <h2 id="pulls-titre">{pulls.length ? 'Les pulls AVEON sont arrivés.' : 'Les pulls AVEON arrivent.'}</h2>
          <p>
            {pulls.length
              ? `${pulls.length} modèles, du M au 3XL, ${prix(Math.min(...pulls.map((p) => p.prix)))}.`
              : `${SORTIE} Les modèles et les tailles seront affichés ici.`}
          </p>
        </div>
        {pulls.length > 0 && <Manege pulls={pulls} />}
        {pulls.length > 0 && <Link className="blanc" to="/collection?rayon=pulls">Voir tous les pulls</Link>}
      </section>

      <section className="assorti" id="bonnets">
        <div className="bord">
          <div className="bloc">
            <div className="texte">
              <h2>Le bonnet AVEON</h2>
              <p>Jersey de coton, coupe ajustée, taille unique. Le logo brodé sur le revers.{prixBonnet ? ` ${prix(prixBonnet)}.` : ''}</p>
              <div className="choix" role="group" aria-label="Couleur du bonnet">
                {BONNETS.map((c, i) => (
                  <button key={c.id} type="button" className={i === bonnet ? 'on' : ''} aria-pressed={i === bonnet} onClick={() => setBonnet(i)}>
                    <i style={{ background: c.pastille }} />{c.nom}
                  </button>
                ))}
              </div>
              <div><Link className="blanc" to={`/produit/${b.id}`}>Choisir ce bonnet</Link></div>
            </div>
            <div className="studio">
              <Neige className="neige" flocons={40} taille={9} vitesse={0.5} />
              <img key={b.id} src={`/noel/${b.image}.webp`} alt={`Bonnet AVEON ${b.nom.toLowerCase()}`} loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <section className="manifeste" id="about">
        <Neige className="neige" flocons={50} taille={10} vitesse={0.45} />
        <div className="bord grille">
          <div className="signe">
            <Logo height={150} />
            <h2>Vision on, pression none.</h2>
          </div>
          <div className="mots">
            <p>AVEON est plus qu’un vêtement. C’est un état d’esprit. Un mouvement.</p>
            <p>
              L’indépendance ne se revendique pas, elle se porte. Inspirée par l’énergie de Dakar, chaque pièce est
              pensée pour ceux qui vivent selon leurs propres règles : brut, authentique, sans détour.
            </p>
            <p>Dessiné au Sénégal, 100&nbsp;% coton premium.</p>
          </div>
        </div>
      </section>

      <Pied />
    </div>
  );
}
