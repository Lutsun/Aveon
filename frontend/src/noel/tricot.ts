import motifs from './motifs.json';

/*
 * Le pull de Noël de la page de fermeture : chaque maille est une petite image,
 * posée une par une sur un canvas. Les chiffres du compte à rebours, les rennes et
 * la neige sont décrits maille par maille dans motifs.json ("#" = maille écrue).
 */
type Motif = string[];
const P = motifs as unknown as { D: Record<string, Motif>; L: Record<string, Motif>; deer: Motif; tree: Motif; sl: Motif };

interface Flocon { x: number; y: number; v: number; p: number }
interface Trame {
  g: CanvasRenderingContext2D;
  cw: number; ch: number; cols: number; rows: number;
  band: [number, number];
  groups: [number, number][];
  flakes: Flocon[];
  pat: CanvasPattern;
  at: HTMLCanvasElement;
  w: number; h: number;
}

export function tempsRestant(fin: number): [number, number, number, number] {
  const s = Math.max(0, Math.floor((fin - Date.now()) / 1000));
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
}

const charger = (src: string) =>
  new Promise<HTMLImageElement>((ok, ko) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = ko;
    i.src = src;
  });

const redimensionner = (img: HTMLImageElement, w: number, h: number) => {
  const k = document.createElement('canvas');
  k.width = w;
  k.height = h;
  const x = k.getContext('2d')!;
  x.imageSmoothingQuality = 'high';
  x.drawImage(img, 0, 0, w, h);
  return k;
};

/** Tricote le pull dans `canvas`. Renvoie la fonction qui arrête tout. */
export function tricoter(page: HTMLElement, canvas: HTMLCanvasElement, neiges: [HTMLImageElement, HTMLImageElement], fin: number) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chiffres: Record<number, { a: string; b: string; t: number }> = {};
  let rouge: HTMLImageElement, ecru: HTMLImageElement;
  let o: Trame | null = null;
  let cle = '', debut = 0, horloge = 0, vivant = true;

  const ajuster = () => {
    const W = page.clientWidth, H = page.clientHeight, d = Math.min(2, devicePixelRatio || 1), wide = W >= 1000;
    const k = [W, H, d, neiges[0].clientHeight, neiges[1].clientHeight].join();
    if (k === cle) return;
    cle = k;
    const cw = Math.max(6, Math.round((W * d) / (wide ? Math.min(150, Math.max(112, W / 12.2)) : W > 760 ? 80 : 54)));
    const ch = Math.round(cw * 0.78);
    canvas.width = Math.round(W * d);
    canvas.height = Math.round(H * d);
    const g = canvas.getContext('2d')!;
    const cols = Math.ceil(canvas.width / cw), rows = Math.ceil(canvas.height / ch);
    const px = (v: number) => Math.round((v * d) / ch);
    const neige = W > 760 ? neiges[0] : neiges[1];
    const crete = px(H - neige.clientHeight * (W > 760 ? 0.66 : 0.775) + W * 0.016);
    const top = px(W > 760 ? 92 : 84);
    const band: [number, number] = [top, top + 17];
    const bh = wide ? 28 : 59, gw = 22;
    const y0 = Math.max(band[1] + 4, Math.round((band[1] + crete - bh) / 2) + 1);
    const gap = wide ? Math.min(12, Math.floor((cols - 88) / 4)) : W > 760 ? 12 : 5;
    const x0 = Math.floor((cols - (wide ? gw * 4 + gap * 3 : gw * 2 + gap)) / 2);
    const groups = [0, 1, 2, 3].map((i): [number, number] =>
      wide ? [x0 + i * (gw + gap), y0] : [x0 + (i % 2) * (gw + gap), y0 + (i > 1 ? 32 : 0)]
    );
    const flakes = o && o.cols === cols
      ? o.flakes
      : Array.from({ length: Math.round(cols * 0.62) }, () => ({
          x: Math.floor(Math.random() * cols), y: Math.random() * rows, v: 2.2 + Math.random() * 3.4, p: Math.random() * 9,
        }));
    o = {
      g, cw, ch, cols, rows, band, groups, flakes,
      pat: g.createPattern(redimensionner(rouge, cw * 8, ch * 8), 'repeat')!,
      at: redimensionner(ecru, cw * 20, ch * 20),
      w: canvas.width, h: canvas.height,
    };
    dessiner();
  };

  const dessiner = () => {
    if (!o || document.hidden) return;
    const { g, cw, ch, cols, rows, band, groups } = o;
    const age = (performance.now() - debut) / 1000;
    const on = new Uint8Array(cols * rows);
    const put = (x: number, y: number) => { if (x >= 0 && y >= 0 && x < cols && y < rows) on[y * cols + x] = 1; };
    const stamp = (a: Motif, x: number, y: number) =>
      a.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') put(x + i, y + j); });

    // Neige, sauf devant la frise et les chiffres
    const libre = (x: number, y: number) =>
      (y < band[0] || y > band[1]) && !groups.some(([a, b]) => x > a - 3 && x < a + 24 && y > b - 3 && y < b + 29);
    for (const f of o.flakes) {
      const y = Math.floor(still ? f.y : (f.y + age * f.v) % rows);
      const x = (f.x + Math.round(Math.sin(f.p + age * 0.5) * 1.5) + cols) % cols;
      if (libre(x, y)) put(x, y);
    }

    // Frise : rennes, traîneau, sapins
    for (let x = 0; x < cols; x++) {
      put(x, band[0]); put(x, band[1]);
      if (x % 2) { put(x, band[0] - 1); put(x, band[1] + 1); }
    }
    const tour = 110, pas = still ? 0 : Math.floor(age * 6), y = band[0] + 3;
    const saut = (i: number) => (!still && (pas + i) % 4 < 1 ? -1 : 0);
    for (let k = 0; k < Math.ceil(cols / tour) + 1; k++) {
      const x = k * tour + 4 - (pas % tour);
      stamp(P.deer, x, y + saut(0)); stamp(P.deer, x + 16, y + saut(2)); stamp(P.deer, x + 32, y + saut(1));
      stamp(P.sl, x + 49, y); stamp(P.tree, x + 82, y); stamp(P.tree, x + 96, y);
    }

    // Compte à rebours : un chiffre qui change se retricote de haut en bas
    const s = tempsRestant(fin).map((v) => String(v).padStart(2, '0'));
    groups.forEach(([x, y], i) => {
      [0, 1].forEach((q) => {
        const id = i * 2 + q, cur = s[i][q], avant = chiffres[id];
        if (!avant) chiffres[id] = { a: cur, b: cur, t: -9 };
        else if (avant.b !== cur) chiffres[id] = { a: avant.b, b: cur, t: age };
        const r = chiffres[id], cut = still ? 20 : Math.min(20, Math.floor(((age - r.t) / 0.32) * 20));
        stamp(P.D[r.a].map((l, j) => (j < cut ? P.D[r.b][j] : l)), x + q * 12, y);
      });
      const nom = ['JOURS', 'HEURES', 'MIN', 'SEC'][i];
      let w = -1;
      for (const c of nom) w += P.L[c][0].length + 1;
      let lx = x + Math.floor((22 - w) / 2);
      for (const c of nom) { stamp(P.L[c], lx, y + 23); lx += P.L[c][0].length + 1; }
    });

    g.fillStyle = o.pat;
    g.fillRect(0, 0, o.w, o.h);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (on[y * cols + x]) {
      const tx = x % 8, ty = y % 8, k = (tx % 2) + ((7 - ty) % 2) * 2;
      const ox = (k % 2) * 10 + 1, oy = (k >> 1) * 10 + 1;
      const sy = Math.round((ty - 0.62) * ch), sh = Math.round(2.08 * ch), sx = Math.round((tx - 0.1) * cw), sw = Math.round(1.2 * cw);
      g.drawImage(o.at, ox * cw + sx, oy * ch + sy, sw, sh, x * cw + sx - tx * cw, y * ch + sy - ty * ch, sw, sh);
    }

    // À l'ouverture, le pull se tricote rang par rang
    if (!still && age < 1.9) {
      const p = Math.max(0.001, 1 - Math.pow(1 - age / 1.9, 2)) * rows, r = Math.floor(p), x = Math.floor((p - r) * cols) * cw;
      g.fillStyle = '#4A0409';
      g.fillRect(0, (r + 1) * ch, o.w, o.h);
      g.fillRect(r % 2 ? 0 : x, r * ch, r % 2 ? o.w - x : o.w, ch);
    }
  };

  const ro = new ResizeObserver(() => ajuster());
  Promise.all([charger('/noel/st-red.webp'), charger('/noel/st-ecru.webp')])
    .then(([a, b]) => {
      if (!vivant) return;
      rouge = a; ecru = b;
      debut = performance.now();
      ajuster();
      [page, ...neiges].forEach((e) => ro.observe(e));
      horloge = window.setInterval(dessiner, still ? 1000 : 70);
    })
    .catch(() => {}); // sans les images, la page reste lisible sur fond rouge

  return () => { vivant = false; clearInterval(horloge); ro.disconnect(); };
}
