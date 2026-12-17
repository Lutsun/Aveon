import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Entete, Pied, useTitre } from './Communs';
import Guirlande from './Guirlande';
import Neige from './Neige';
import { nom, photo, photos, prix, rayon, SORTIE, useProduits } from './produits';
import './accueil.css';

const BONNETS = [
  { id: '6ae78ac7fca0dde376c13823', nom: 'Noir', image: 'bonnet-noir', pastille: '#111' },
  { id: '6ae78ac8e44978087368970f', nom: 'Blanc', image: 'bonnet-blanc', pastille: '#F2F2F0' },
];

// Le feston doré de l'annonce et ses boules suspendues
const LUMIERES = Array.from({ length: 30 }, (_, i) => {
  const u = (i + 0.5) / 30, t = (u % 0.5) * 2;
  const y = u < 0.5 ? (1 - t) * (1 - t) * 4 + 2 * t * (1 - t) * 46 + t * t * 18 : (1 - t) * (1 - t) * 18 + 2 * t * (1 - t) * -10 + t * t * 4;
  return { x: `${(u * 100).toFixed(2)}%`, y: `${(y * 2).toFixed(1)}px`, d: `${((i * 0.41) % 2.8).toFixed(2)}s` };
});
const BOULES = ([
  ['6%', 150, 64, 'rouge'], ['14%', 70, 44, 'or'], ['22%', 200, 52, 'nuit'], ['31%', 96, 38, 'rouge'],
  ['69%', 70, 40, 'or'], ['77%', 210, 60, 'rouge'], ['86%', 80, 46, 'nuit'], ['94%', 170, 56, 'or'],
] as const).map(([x, l, s, g], i) => ({ x, l, s, g, t: 3.2 + (i % 3) * 0.7, d: -i * 0.9 }));

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

function Feston() {
  return (
    <>
      <div className="feston" aria-hidden="true">
        <svg viewBox="0 0 100 60" preserveAspectRatio="none">
          <path d="M0 4 Q25 46 50 18 T100 4" fill="none" stroke="#C99A4A" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
          <path d="M0 0 Q25 34 50 10 T100 0" fill="none" stroke="#7A5A24" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </svg>
        {LUMIERES.map((a, i) => <span key={i} style={{ left: a.x, top: a.y, '--d': a.d } as Vars} />)}
      </div>
      {BOULES.map((b, i) => (
        <div key={i} className="boule" aria-hidden="true" style={{ left: b.x, '--l': `${b.l}px`, '--s': `${b.s}px`, '--t': `${b.t}s`, '--d': `${b.d}s` } as Vars}>
          <i />
          <svg viewBox="0 0 40 50">
            <rect x="15" y="0" width="10" height="7" rx="1.5" fill="#D9B46A" />
            <circle cx="20" cy="29" r="19" fill={`url(#boule-${b.g})`} />
            <ellipse cx="13" cy="21" rx="5" ry="7" fill="#fff" opacity=".32" transform="rotate(-25 13 21)" />
            <path d="M3 33c7 4.5 27 4.5 34 0" stroke="rgba(255,236,190,.55)" strokeWidth="1" fill="none" />
          </svg>
        </div>
      ))}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <radialGradient id="boule-rouge" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FF5A5F" /><stop offset=".45" stopColor="#C21A24" /><stop offset="1" stopColor="#4A0509" /></radialGradient>
          <radialGradient id="boule-or" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FFF1C8" /><stop offset=".45" stopColor="#D9AE5C" /><stop offset="1" stopColor="#6B4A16" /></radialGradient>
          <radialGradient id="boule-nuit" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#8FA2D6" /><stop offset=".45" stopColor="#22305C" /><stop offset="1" stopColor="#070C1C" /></radialGradient>
        </defs>
      </svg>
    </>
  );
}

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
          <p>La nouveauté de fin d’année AVEON : le pull de Noël, rouge et écru.</p>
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

      <section className="annonce-pulls velours" aria-labelledby="annonce-titre">
        <div className="halo" style={{ width: 520, height: 520, left: '50%', top: '50%', margin: '-260px 0 0 -260px', opacity: 0.55 }} />
        <Feston />
        <Neige className="neige" flocons={50} taille={10} vitesse={0.5} />
        <div className="mot">
          <h2 id="annonce-titre">{pulls.length ? 'Les pulls AVEON sont arrivés.' : 'Les pulls AVEON arrivent.'}</h2>
          <p>Rouge et écru, le logo tricoté sur la poitrine. Juste à temps pour les fêtes.</p>
          <a className="blanc" href="#pulls">Découvrir les pulls</a>
        </div>
      </section>
      <div className="filet" />

      <section className="rayon-pulls velours" id="pulls">
        <Neige className="neige" flocons={80} taille={12} vitesse={0.45} />
        <div className="bord">
          <div className="tete">
            <div>
              <h2>Les pulls de Noël</h2>
              <p>
                {pulls.length
                  ? `${pulls.length > 1 ? `${pulls.length} modèles, à partir de` : `${nom(pulls[0])},`} ${prix(Math.min(...pulls.map((p) => p.prix)))}.`
                  : `${SORTIE} Les modèles et les tailles seront affichés ici.`}
              </p>
            </div>
            {pulls.length > 0 && <Link className="souligne" to="/collection?rayon=pulls">Voir tous les pulls</Link>}
          </div>
          {pulls.length > 0 && (
            <div className="rail">
              {pulls.slice(0, 3).map((p) => (
                <Link key={p._id} className="carte" to={`/produit/${p._id}`}>
                  <div className="studio"><img src={photo(photos(p)[0], 800)} alt={nom(p)} loading="lazy" /></div>
                  <div className="meta"><b>{nom(p)}</b><span>{p.stock > 0 ? prix(p.prix) : 'Épuisé'}</span></div>
                </Link>
              ))}
            </div>
          )}
        </div>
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
          <h2>Vision on, pression none.</h2>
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
