// La guirlande lumineuse : deux festons, ampoules blanc chaud, or et rouge
const pente = (u: number) => { const v = (u * 2) % 1; return 14 + 58 * 4 * v * (1 - v); };
const COULEURS = [['#FFE9BD', 'rgba(255,214,140,.55)'], ['#FFC45E', 'rgba(255,190,80,.5)'], ['#FF4A4A', 'rgba(255,60,60,.45)']];
const AMPOULES = Array.from({ length: 26 }, (_, i) => {
  const u = (i + 0.5) / 26, c = COULEURS[i % 3];
  return { x: `${(u * 100).toFixed(2)}%`, y: `${pente(u).toFixed(1)}px`, c: c[0], h: c[1], d: `${((i * 0.37) % 3).toFixed(2)}s` };
});
const CORDON = 'M0 14' + Array.from({ length: 40 }, (_, k) => ` L${(((k + 1) / 40) * 100).toFixed(2)} ${pente((k + 1) / 40).toFixed(1)}`).join('');


type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

/** Guirlande lumineuse en deux festons, ampoules blanc chaud, or et rouge. */
export default function Guirlande() {
  return (
    <div className="guirlande" aria-hidden="true">
      <svg viewBox="0 0 100 90" preserveAspectRatio="none"><path d={CORDON} fill="none" stroke="#1E2230" strokeWidth="1.4" vectorEffect="non-scaling-stroke" /></svg>
      {AMPOULES.map((a, i) => <span key={i} style={{ left: a.x, top: a.y, '--c': a.c, '--h': a.h, '--d': a.d } as Vars} />)}
    </div>
  );
}
