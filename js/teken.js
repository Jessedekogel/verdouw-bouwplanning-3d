// Teksten en borden als canvas-texturen
import * as THREE from 'three';

export const KLEUR = {
  groen: '#4aae32', groenDonker: '#2f7d1f', navy: '#0d1f2d', navy2: '#173247', blauw: '#2d6080',
  oranje: '#f07f1a', rood: '#c23a2b', geel: '#f5c518', wit: '#ffffff', grijs: '#e6e9ec', tekst: '#0d1f2d', zacht: '#6b7782',
};
const FONT = '"Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif';
let renderer = null;
export function zetRenderer(r) { renderer = r; }

export function wrap(ctx, tekst, maxW) {
  const woorden = String(tekst).split(/\s+/);
  const regels = [];
  let r = '';
  for (const w of woorden) {
    const t = r ? r + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && r) { regels.push(r); r = w; } else r = t;
  }
  if (r) regels.push(r);
  return regels;
}

export function rondRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function maakCanvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

export function textuur(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer ? renderer.capabilities.getMaxAnisotropy() : 4;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

// Bord: blokken met tekst onder elkaar. items: {t, s (px), w (gewicht), c (kleur), gap, lh, align}
export function bord({ w = 1024, h = 512, bg = KLEUR.wit, rand = null, pad = 56, items = [], streep = KLEUR.groen, radius = 0, valign = 'top' }) {
  const [c, ctx] = maakCanvas(w, h);
  if (radius) { rondRect(ctx, 0, 0, w, h, radius); ctx.fillStyle = bg; ctx.fill(); } else if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); }
  if (streep) { ctx.fillStyle = streep; ctx.fillRect(0, 0, w, Math.max(10, h * 0.025)); }
  if (rand) { ctx.strokeStyle = rand; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8); }
  // eerst meten voor verticale centrering
  const blokken = [];
  let totaal = 0;
  for (const it of items) {
    ctx.font = `${it.w || 600} ${it.s || 48}px ${FONT}`;
    const regels = it.t === '' ? [''] : wrap(ctx, it.t, w - pad * 2);
    const lh = (it.s || 48) * (it.lh || 1.22);
    blokken.push({ it, regels, lh });
    totaal += regels.length * lh + (it.gap ?? 14);
  }
  let y = valign === 'midden' ? (h - totaal) / 2 : pad + (streep ? 10 : 0);
  for (const { it, regels, lh } of blokken) {
    ctx.font = `${it.w || 600} ${it.s || 48}px ${FONT}`;
    ctx.fillStyle = it.c || KLEUR.tekst;
    ctx.textBaseline = 'top';
    ctx.textAlign = it.align || 'left';
    const x = it.align === 'center' ? w / 2 : it.align === 'right' ? w - pad : pad;
    for (const r of regels) { ctx.fillText(r, x, y); y += lh; }
    y += it.gap ?? 14;
  }
  return c;
}

export function bordMesh(canvas, breedte, opts = {}) {
  const hoogte = breedte * canvas.height / canvas.width;
  const mat = new THREE.MeshStandardMaterial({
    map: textuur(canvas), roughness: opts.ruw ?? 0.55, metalness: 0,
    emissive: opts.licht ? new THREE.Color(0xffffff) : new THREE.Color(0x000000),
    emissiveMap: opts.licht ? null : null, emissiveIntensity: 0,
    side: opts.dubbel ? THREE.DoubleSide : THREE.FrontSide, transparent: !!opts.transparant,
  });
  if (opts.licht) { mat.emissiveMap = mat.map; mat.emissiveIntensity = opts.licht; mat.color.setScalar(0.25); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(breedte, hoogte), mat);
  m.userData.canvas = canvas;
  return m;
}

// Scherm dat je opnieuw kunt tekenen (lichtgevend)
export class Scherm {
  constructor(w, h, breedte, licht = 0.9) {
    [this.canvas, this.ctx] = maakCanvas(w, h);
    this.tex = textuur(this.canvas);
    const mat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: licht, roughness: 0.35, metalness: 0.1 });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(breedte, breedte * h / w), mat);
  }
  teken(fn) { fn(this.ctx, this.canvas.width, this.canvas.height); this.tex.needsUpdate = true; }
}

export function tekst(ctx, t, x, y, s, w = 600, c = KLEUR.tekst, align = 'left', base = 'top') {
  ctx.font = `${w} ${s}px ${FONT}`; ctx.fillStyle = c; ctx.textAlign = align; ctx.textBaseline = base; ctx.fillText(t, x, y);
}
export function tekstBlok(ctx, t, x, y, maxW, s, w = 500, c = KLEUR.tekst, lh = 1.3, align = 'left') {
  ctx.font = `${w} ${s}px ${FONT}`; ctx.fillStyle = c; ctx.textAlign = align; ctx.textBaseline = 'top';
  const regels = wrap(ctx, t, maxW);
  for (const r of regels) { ctx.fillText(r, x, y); y += s * lh; }
  return y;
}

// Hangend stationsbord met nummer
export function stationBord(nr, titel) {
  const [c, ctx] = maakCanvas(1600, 400);
  ctx.fillStyle = KLEUR.navy; rondRect(ctx, 0, 0, 1600, 400, 36); ctx.fill();
  ctx.fillStyle = KLEUR.groen; rondRect(ctx, 34, 34, 332, 332, 28); ctx.fill();
  tekst(ctx, String(nr), 200, 205, 230, 800, '#fff', 'center', 'middle');
  ctx.font = `700 104px ${FONT}`;
  const regels = wrap(ctx, titel, 1130);
  const lh = 118; let y = 200 - (regels.length * lh) / 2 + 8;
  for (const r of regels) { tekst(ctx, r, 420, y, 104, 700, '#fff'); y += lh; }
  return c;
}

export const fontStack = FONT;
