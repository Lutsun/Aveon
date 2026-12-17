import { useEffect, useRef } from 'react';

interface Props { className?: string; flocons?: number; taille?: number; vitesse?: number; opacite?: number }

const flocon = (bord: number) => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(bord, 'rgba(255,255,255,.75)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return c;
};

/** Neige qui tombe et dérive doucement du côté du pointeur. En pause hors de l'écran. */
export default function Neige({ className, flocons = 190, taille = 11, vitesse = 0.8, opacite = 0.9 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!, g = cv.getContext('2d')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const net = flocon(0.45), flou = flocon(0.12);
    let w = 0, h = 0, vent = 0.25, cible = 0.25, raf = 0, visible = true, avant = performance.now();
    let p: { x: number; y: number; z: number; r: number; a: number; s: number }[] = [];

    const dessiner = (dt: number) => {
      g.clearRect(0, 0, w, h);
      for (const q of p) {
        q.a += 0.012 * q.s * dt;
        q.y += (0.35 + q.z * 1.9) * vitesse * dt;
        q.x += (Math.sin(q.a) * 0.45 + vent * (0.35 + q.z * 1.3)) * dt;
        if (q.y > h + 30) { q.y = -30; q.x = Math.random() * w; }
        if (q.x > w + 30) q.x = -30;
        if (q.x < -30) q.x = w + 30;
        const gros = q.r > 7;
        g.globalAlpha = (gros ? 0.34 : 0.45 + 0.5 * q.z) * opacite;
        g.drawImage(gros ? flou : net, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2);
      }
    };
    const ajuster = () => {
      const d = Math.min(1.5, devicePixelRatio || 1);
      if (cv.clientWidth === w && cv.clientHeight === h) return;
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * d; cv.height = h * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      p = Array.from({ length: Math.round(flocons * Math.min(1, Math.max(0.4, w / 1440))) }, () => {
        const z = Math.pow(Math.random(), 2.5);
        return { x: Math.random() * w, y: Math.random() * h, z, r: 1 + (taille - 1) * z, a: Math.random() * 6.28, s: 0.4 + Math.random() * 0.9 };
      });
      dessiner(0);
    };
    const boucle = (t: number) => {
      const dt = Math.min(40, t - avant) / 16.7;
      avant = t;
      vent += (cible - vent) * 0.015 * dt;
      if (visible) dessiner(dt);
      raf = requestAnimationFrame(boucle);
    };
    const bouger = (e: PointerEvent) => { cible = (e.clientX / innerWidth - 0.5) * 2.4; };

    ajuster();
    const ro = new ResizeObserver(ajuster);
    const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; });
    ro.observe(cv);
    io.observe(cv);
    if (!still) {
      addEventListener('pointermove', bouger);
      raf = requestAnimationFrame(boucle);
    }
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', bouger); ro.disconnect(); io.disconnect(); };
  }, [flocons, taille, vitesse, opacite]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
