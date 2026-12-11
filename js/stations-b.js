// Stations 6 t/m 11
import * as THREE from 'three';
import { V, mat, doos, zet, basis, standbord, lampje, ease, easeOut, botsDoos, KLEUR, maakCanvas, textuur, bord, bordMesh } from './gemeen.js';
import { Scherm, tekst, tekstBlok, rondRect, wrap, fontStack } from './teken.js';
import * as D from './data.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// gevalideerde categorische volgorde (dataviz-palet, slot 1-6)
export const CRIT_KLEUR = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17'];

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function kies(r, n, k, uit = new Set()) { const s = new Set(); while (s.size < k) { const i = Math.floor(r() * n); if (!uit.has(i)) s.add(i); } return s; }

// ───────────────────────── 6. AI-analyse: 318 projecten ─────────────────────────
export function station6(scene) {
  const st = { nr: 6, titel: 'AI-analyse: 318 projecten', zone: V(-7, 0, -95), cam: { pos: V(-3.6, 8.8, -95), kijk: V(-18.6, 1.4, -95) }, sel: 0, fase: 0 };
  basis(scene, st, { bordPos: [-11, 7.4, -84.5], bordRy: Math.PI / 2 });
  const N = 318, RIJ = 15, KOL = 22, S = 0.85, cx = -18, cz = -95;
  const plaat = doos(RIJ * S + 0.8, 0.12, KOL * S + 0.8, mat.navy2); zet(plaat, cx, 0.06, cz); scene.add(plaat); botsDoos(cx, cz, RIJ * S + 1, KOL * S + 1);
  const rand = doos(0.1, 0.14, KOL * S + 0.8, mat.geel); zet(rand, cx + (RIJ * S + 0.8) / 2, 0.07, cz); scene.add(rand);
  const geo = new THREE.BoxGeometry(0.07, 0.66, 0.48); geo.translate(0, 0.33, 0);
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  const inst = new THREE.InstancedMesh(geo, m, N); inst.castShadow = true; inst.receiveShadow = true; scene.add(inst);
  const grid = (i, rij = RIJ, offZ = 0, kolTot = KOL) => { const r = i % rij, k = Math.floor(i / rij); return V(cx + (r - (rij - 1) / 2) * S, 0.12, cz + (k - (kolTot - 1) / 2) * S + offZ); };
  const r = rng(20261211);
  const bron = kies(r, N, 13);
  const top10 = kies(r, N, 157);
  const zonderPloeg = kies(r, N, 101);
  const zp = [...zonderPloeg]; const toekomst = new Set(zp.slice(0, 67));
  // 87 paren dichtbij elkaar, alleen projecten met een ploeg
  const paren = []; const gebruikt = new Set();
  while (paren.length < 87) {
    const a = Math.floor(r() * N); if (zonderPloeg.has(a)) continue;
    const pa = grid(a); let b = -1;
    for (let t = 0; t < 40; t++) { const c = Math.floor(r() * N); if (c === a || zonderPloeg.has(c)) continue; const pc = grid(c); if (Math.abs(pc.x - pa.x) <= 2.6 && Math.abs(pc.z - pa.z) <= 5.2 && Math.abs(pc.z - pa.z) >= 1.2) { b = c; break; } }
    const key = Math.min(a, b) + '-' + Math.max(a, b); if (b < 0 || gebruikt.has(key)) continue; gebruikt.add(key); paren.push([a, b, paren.length < 57 ? 'kort' : 'lang']);
  }
  st.data = { bron, top10, zonderPloeg, toekomst, paren };
  const pos = []; const doel = []; const kleur = []; const doelKleur = []; const hoog = []; const doelHoog = [];
  const basisKleur = new THREE.Color('#f3efe6');
  for (let i = 0; i < N; i++) { pos.push(grid(i)); doel.push(grid(i)); kleur.push(basisKleur.clone()); doelKleur.push(basisKleur.clone()); hoog.push(0); doelHoog.push(0); }
  const dummy = new THREE.Object3D();
  function schrijf() {
    for (let i = 0; i < N; i++) { dummy.position.copy(pos[i]); dummy.position.y += hoog[i]; dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix); inst.setColorAt(i, kleur[i]); }
    inst.instanceMatrix.needsUpdate = true; inst.instanceColor.needsUpdate = true;
  }
  schrijf();
  // bogen voor dubbelboekingen
  const bogen = new THREE.Group(); scene.add(bogen); bogen.visible = false;
  const boogMat = { kort: new THREE.MeshStandardMaterial({ color: KLEUR.geel, emissive: KLEUR.geel, emissiveIntensity: 0.5 }), lang: new THREE.MeshStandardMaterial({ color: KLEUR.rood, emissive: KLEUR.rood, emissiveIntensity: 0.6 }) };
  for (const [a, b, soort] of paren) {
    const pa = grid(a).add(V(0, 0.8, 0)), pb = grid(b).add(V(0, 0.8, 0));
    const mid = pa.clone().lerp(pb, 0.5); mid.y += 0.6 + pa.distanceTo(pb) * 0.25;
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(pa, mid, pb), 20, soort === 'lang' ? 0.035 : 0.025, 6), boogMat[soort]);
    bogen.add(tube);
  }
  // groepslabels voor vraag 3
  const lab = (t, s) => bordMesh(bord({ w: 900, h: 260, bg: '#ffffff', streep: s, pad: 26, valign: 'midden', items: [{ t, s: 56, w: 800, c: KLEUR.navy, align: 'center', lh: 1.1 }] }), 3.2);
  const labTop = lab('Top-10 aannemers: 157 (49%)', KLEUR.groen); const labRest = lab('79 andere aannemers: 161 (51%)', KLEUR.blauw);
  for (const l of [labTop, labRest]) { l.rotation.y = Math.PI / 2; l.visible = false; scene.add(l); }
  labTop.position.set(cx + 1.0, 2.6, cz - 5.0); labRest.position.set(cx + 1.0, 2.6, cz + 5.0);
  // groot resultaatbord boven het veld
  st.bord = new Scherm(1600, 760, 8.2, 0.95);
  st.bord.mesh.rotation.order = 'YXZ'; st.bord.mesh.rotation.y = Math.PI / 2; st.bord.mesh.rotation.x = -0.32;
  st.bord.mesh.position.set(cx - 7.2, 4.4, cz); scene.add(st.bord.mesh);
  const rug = doos(0.1, 4.0, 8.4, mat.navy); rug.rotation.z = -0.32; rug.position.set(cx - 7.32, 4.4, cz); scene.add(rug);
  for (const z of [-3.6, 3.6]) { const p = doos(0.14, 4.4, 0.14, mat.staal); p.position.set(cx - 7.6, 2.2, cz + z); scene.add(p); }
  let typ = { tekst: '', n: 0 };
  function tekenBord(q, uitkomst, deel = 1) {
    st.bord.teken((ctx, w, h) => {
      ctx.fillStyle = '#0d1f2d'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = KLEUR.groen; ctx.fillRect(0, 0, w, 14);
      tekst(ctx, q ? 'AI-ZOEKOPDRACHT' : '318 PROJECTEN · ELKE DEUR IS EEN PROJECT', 56, 50, 40, 800, '#9fd88f');
      if (q) {
        ctx.fillStyle = '#071521'; rondRect(ctx, 56, 115, w - 112, 250, 18); ctx.fill();
        ctx.font = `500 38px "SF Mono", Menlo, Consolas, monospace`; ctx.fillStyle = '#cde8ff'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        const zichtbaar = q.slice(0, Math.floor(q.length * deel));
        zichtbaar.split('\n').forEach((regel, i) => ctx.fillText(regel, 86, 140 + i * 54));
        if (uitkomst && deel >= 1) tekstBlok(ctx, uitkomst, 56, 400, w - 112, 46, 600, '#ffffff', 1.3);
      } else {
        tekstBlok(ctx, 'Kies een vraag met ← → en druk op spatie. AI schrijft de zoekopdracht, de deuren laten de uitkomst zien.', 56, 140, w - 112, 52, 600, '#fff', 1.3);
        tekstBlok(ctx, 'De verdeling over het veld is willekeurig; de aantallen kloppen met mijn analyse van de oude planningsdata (niet actueel). Geen namen, alleen totalen.', 56, 420, w - 112, 38, 500, '#9fb3c2', 1.35);
      }
    });
  }
  tekenBord(null);
  function zetDoelen(fn) { for (let i = 0; i < N; i++) { const [p, c, hgt] = fn(i); doel[i].copy(p); doelKleur[i].set(c); doelHoog[i] = hgt; } st.anim = 0; }
  function reset() { bogen.visible = false; labTop.visible = labRest.visible = false; zetDoelen((i) => [grid(i), '#f3efe6', 0]); }
  function vraag(q, api) {
    st.fase = 1; st.q = q; reset(); typ = { t: 0 };
    const Q = D.VRAGEN_AI[q];
    api.geluid('tik');
    if (q === 0) zetDoelen((i) => bron.has(i) ? [grid(i), '#4aae32', 0.5] : [grid(i), '#c23a2b', 0]);
    if (q === 1) { const betrokken = new Set(paren.flat()); zetDoelen((i) => [grid(i), betrokken.has(i) ? '#f07f1a' : '#5d666d', 0]); bogen.visible = true; bogen.scale.set(1, 0.01, 1); st.boogGroei = 0; }
    if (q === 2) {
      let a = 0, b = 0; const kol = 11;
      zetDoelen((i) => top10.has(i) ? [grid(a++, RIJ, -5.0, kol), '#4aae32', 0] : [grid(b++, RIJ, 5.0, kol), '#2d6080', 0]);
      labTop.visible = labRest.visible = true;
    }
    if (q === 3) zetDoelen((i) => zonderPloeg.has(i) ? [grid(i), '#f07f1a', 0.35] : [grid(i), '#5d666d', 0]);
    st.uitTekst = q === 3 ? 'Eerste telling van AI: 101 projecten (32%) zonder ploeg. Is dat echt een fout? Druk nog eens op spatie voor de controle.' : Q.uitkomst;
    api.ververs();
  }
  function controle(api) {
    st.fase = 2; zetDoelen((i) => zonderPloeg.has(i) ? (toekomst.has(i) ? [grid(i), '#2d6080', 0.15] : [grid(i), '#c23a2b', 0.5]) : [grid(i), '#5d666d', 0]);
    st.uitTekst = D.VRAGEN_AI[3].uitkomst; typ = { t: 99 }; tekenBord(D.VRAGEN_AI[3].query, st.uitTekst, 1); api.geluid('tik'); api.ververs();
  }
  st.paneel = () => {
    const Q = D.VRAGEN_AI[st.sel];
    return `<p>Met AI heb ik de data doorzocht op patronen, oorzaken en risico's. Elke deur in het veld is één van de 318 projecten uit het oude planbord.</p>
      <div class="keuzes">${D.VRAGEN_AI.map((v, i) => `<div class="keuze ${i === st.sel ? 'aan' : ''}">${i + 1}. ${esc(v.knop)}</div>`).join('')}</div>
      ${st.fase && st.q === st.sel ? `<div class="kaart"><b>${esc(Q.bevinding)}</b><br>${esc(st.uitTekst)}</div>` : '<p class="klein">Druk op spatie om deze vraag aan AI te stellen.</p>'}
      ${st.fase && st.q === 1 ? '<p class="klein"><span class="blok" style="background:#f5c518"></span>week of korter (57) &nbsp; <span class="blok" style="background:#c23a2b"></span>langer (30)</p>' : ''}
      ${st.fase && st.q === 2 ? '<p class="klein">Verdeling per aannemer binnen de top-10 staat niet in deze weergave; alleen het totaal.</p>' : ''}`;
  };
  st.knoppen = '← → vraag kiezen · Spatie: vraag stellen';
  st.start = (api) => { api.cam(st.cam.pos, st.cam.kijk); };
  st.toets = (k, api) => {
    if (k === 'links' || k === 'rechts') { st.sel = (st.sel + (k === 'rechts' ? 1 : -1) + 4) % 4; api.ververs(); }
    else if (k === 'actie') { if (st.fase === 1 && st.q === 3 && st.sel === 3) controle(api); else vraag(st.sel, api); }
  };
  st.update = (dt, t, api) => {
    if (st.anim !== undefined && st.anim < 1) {
      st.anim = Math.min(1, st.anim + dt / 1.3); const e = ease(st.anim);
      for (let i = 0; i < N; i++) { pos[i].lerp(doel[i], e * 0.25 + (st.anim === 1 ? 1 : 0)); kleur[i].lerp(doelKleur[i], Math.min(1, e * 0.3 + (st.anim === 1 ? 1 : 0))); hoog[i] += (doelHoog[i] - hoog[i]) * Math.min(1, e * 0.3 + (st.anim === 1 ? 1 : 0)); }
      schrijf();
    }
    if (bogen.visible && st.boogGroei < 1) { st.boogGroei = Math.min(1, st.boogGroei + dt / 1.2); bogen.scale.y = easeOut(st.boogGroei); bogen.position.y = 0; }
    if (st.fase === 1 && typ.t !== undefined && typ.t < 1.6) {
      typ.t += dt; const Q = D.VRAGEN_AI[st.q];
      tekenBord(Q.query, st.uitTekst, Math.min(1, typ.t / 1.2));
    }
  };
  return st;
}

// ───────────────────────── 7. Kritische controle ─────────────────────────
export function station7(scene) {
  const st = { nr: 7, titel: 'Jij controleert de AI', zone: V(7, 0, -112), cam: { pos: V(6.6, 2.7, -112), kijk: V(15, 2.3, -112) }, i: 0, fase: 'vraag', goed: 0, antwoord: null };
  basis(scene, st, { bordPos: [12, 7.2, -112], bordRy: -Math.PI / 2 });
  const sx = 15.2;
  st.scherm = new Scherm(1600, 900, 5.4, 0.95); zet(st.scherm.mesh, sx - 0.08, 2.75, -112, -Math.PI / 2); scene.add(st.scherm.mesh);
  const kader = doos(0.12, 3.3, 5.7, mat.donker, 0.04); zet(kader, sx, 2.75, -112); scene.add(kader);
  for (const z of [-2.2, 2.2]) { const p = doos(0.14, 1.2, 0.14, mat.staal); p.position.set(sx + 0.05, 0.6, -112 + z); scene.add(p); }
  botsDoos(sx, -112, 0.8, 5.8);
  // twee knoppen
  st.knoppen3d = [];
  [['KLOPT', KLEUR.groen, -114.6], ['BIJSTELLEN', KLEUR.oranje, -109.4]].forEach(([t, k, z]) => {
    const g = new THREE.Group(); zet(g, 11.8, 0, z); scene.add(g);
    const zuil = doos(0.9, 1.0, 0.9, mat.navy, 0.05); zuil.position.y = 0.5; g.add(zuil);
    const knop = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.16, 32), new THREE.MeshStandardMaterial({ color: k, emissive: k, emissiveIntensity: 0.3, roughness: 0.35 }));
    knop.position.y = 1.08; g.add(knop);
    const l = bordMesh(bord({ w: 600, h: 180, bg: '#fff', streep: k, pad: 14, valign: 'midden', items: [{ t: (t === 'KLOPT' ? '←  ' : '') + t + (t === 'KLOPT' ? '' : '  →'), s: 70, w: 800, c: KLEUR.navy, align: 'center' }] }), 1.3);
    l.position.set(-0.47, 0.62, 0); l.rotation.y = -Math.PI / 2; g.add(l);
    botsDoos(11.8, z, 1.1, 1.1);
    st.knoppen3d.push({ knop, mat: knop.material });
  });
  // AI-assistent
  const robot = new THREE.Group(); zet(robot, 14.0, 0, -116.4, -Math.PI / 2 - 0.5); scene.add(robot); st.robot = robot;
  const romp = doos(0.8, 1.0, 0.55, mat.wit, 0.18); romp.position.y = 1.0; robot.add(romp);
  const borst = doos(0.5, 0.3, 0.05, mat.navy, 0.04); borst.position.set(0, 1.08, 0.28); robot.add(borst);
  const hoofd = doos(0.7, 0.48, 0.5, mat.wit, 0.16); hoofd.position.y = 1.85; robot.add(hoofd); st.hoofd = hoofd;
  const vizier = doos(0.56, 0.24, 0.04, mat.navy, 0.08); vizier.position.set(0, 1.86, 0.25); robot.add(vizier);
  const oogMat = new THREE.MeshStandardMaterial({ color: 0x9ff0ff, emissive: 0x6fe3ff, emissiveIntensity: 2 });
  for (const x of [-0.12, 0.12]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), oogMat); o.position.set(x, 1.87, 0.28); robot.add(o); }
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.25), mat.staal); ant.position.y = 2.2; robot.add(ant);
  const bol = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshStandardMaterial({ color: KLEUR.groen, emissive: KLEUR.groen, emissiveIntensity: 1.5 })); bol.position.y = 2.34; robot.add(bol);
  const voet = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.5, 24), mat.navy); voet.position.y = 0.25; robot.add(voet);
  const robL = bordMesh(bord({ w: 500, h: 140, bg: '#fff', streep: null, pad: 10, valign: 'midden', items: [{ t: 'AI-assistent', s: 60, w: 800, c: KLEUR.navy, align: 'center' }] }), 0.8); robL.position.set(0, 0.6, 0.41); robot.add(robL);
  botsDoos(14.0, -116.4, 1, 1);
  // stempel
  st.stempel = new Scherm(900, 360, 3.0, 1.1);
  st.stempel.mesh.material.transparent = true; st.stempel.mesh.material.emissiveIntensity = 1.0; st.stempel.mesh.material.color.set(0x000000);
  zet(st.stempel.mesh, sx - 0.2, 1.62, -110.9, -Math.PI / 2); st.stempel.mesh.rotation.z = 0.08; st.stempel.mesh.visible = false; scene.add(st.stempel.mesh);

  function teken() {
    const c = D.CLAIMS[st.i];
    st.scherm.teken((ctx, w, h) => {
      ctx.fillStyle = '#f7f8f9'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = KLEUR.navy; ctx.fillRect(0, 0, w, 110);
      tekst(ctx, st.fase === 'klaar' ? 'CONTROLE AFGEROND' : `AI-UITKOMST ${st.i + 1} VAN ${D.CLAIMS.length}`, 60, 55, 46, 800, '#fff', 'left', 'middle');
      tekst(ctx, `score ${st.goed}/${D.CLAIMS.length}`, w - 60, 55, 40, 600, '#9fd88f', 'right', 'middle');
      if (st.fase === 'klaar') {
        tekstBlok(ctx, `Je beoordeelde ${st.goed} van de ${D.CLAIMS.length} uitkomsten zoals ik ze na controle heb beoordeeld.`, 60, 170, w - 120, 58, 700, KLEUR.navy, 1.25);
        tekstBlok(ctx, D.LES_CONTROLE, 60, 400, w - 120, 46, 500, '#33414d', 1.35);
        tekstBlok(ctx, 'Drie van de vijf uitkomsten moest ik bijstellen; één daarvan was een echte fout van AI.', 60, 660, w - 120, 44, 700, KLEUR.oranje, 1.3);
        return;
      }
      tekstBlok(ctx, c.claim, 60, 170, w - 120, 84, 800, KLEUR.navy, 1.15);
      tekstBlok(ctx, c.herkomst, 60, 410, w - 120, 40, 500, KLEUR.zacht, 1.3);
      if (st.fase === 'vraag') tekstBlok(ctx, 'Wat doe jij met deze uitkomst?   ← klopt      bijstellen →', 60, 760, w - 120, 44, 700, KLEUR.blauw);
      else tekstBlok(ctx, c.uitleg, 60, 520, w - 120, 38, 500, '#22303c', 1.32);
    });
  }
  function stempel(t, kleur) {
    st.stempel.teken((ctx, w, h) => { ctx.clearRect(0, 0, w, h); ctx.strokeStyle = kleur; ctx.lineWidth = 18; rondRect(ctx, 20, 20, w - 40, h - 40, 30); ctx.stroke(); tekst(ctx, t, w / 2, h / 2 + 6, t.length > 9 ? 110 : 140, 900, kleur, 'center', 'middle'); });
    st.stempel.mesh.material.emissiveMap = st.stempel.tex; st.stempel.mesh.material.alphaMap = null; st.stempel.mesh.material.map = st.stempel.tex; st.stempel.mesh.material.needsUpdate = true;
    st.stempel.mesh.visible = true; st.stempelT = 0;
  }
  teken();
  st.paneel = () => {
    if (st.fase === 'klaar') return `<div class="kaart"><b>Jouw score: ${st.goed} van ${D.CLAIMS.length}</b><br>${esc(D.LES_CONTROLE)}</div><p>De 87 overlappingen leg ik nog voor aan de planner: een deel kan bewust zijn, bijvoorbeeld als een ploeg een project afrondt en al aan het volgende begint.</p><p class="klein">Spatie: opnieuw.</p>`;
    const c = D.CLAIMS[st.i];
    return `<p>AI geeft snel antwoord, maar niet altijd het goede. Ik heb elke bevinding die mijn conclusie bepaalt naast de data, de organisatie en mijn eigen kennis gelegd. Nu jij: klopt deze uitkomst, of moet hij bijgesteld worden?</p>
      <div class="kaart"><b>${esc(c.claim)}</b><br><span class="klein">${esc(c.herkomst)}</span></div>
      ${st.fase === 'antwoord' ? `<div class="kaart ${c.juist === 'klopt' ? '' : 'oranje'}"><span class="tag" style="background:${c.juist === 'klopt' ? KLEUR.groen : KLEUR.oranje}">${c.stempel}</span>${st.antwoord === c.juist ? '<b>Goed gezien.</b>' : '<b>Ik kwam tot een ander oordeel.</b>'}<br>${esc(c.uitleg)}</div><p class="klein">Spatie: volgende uitkomst.</p>` : ''}`;
  };
  st.knoppen = '← klopt · bijstellen → · Spatie: volgende';
  st.start = (api) => { api.cam(st.cam.pos, st.cam.kijk); teken(); };
  st.toets = (k, api) => {
    if (st.fase === 'vraag' && (k === 'links' || k === 'rechts')) {
      const c = D.CLAIMS[st.i]; st.antwoord = k === 'links' ? 'klopt' : 'bijstellen';
      if (st.antwoord === c.juist) st.goed++;
      st.fase = 'antwoord'; st.knoppen3d[k === 'links' ? 0 : 1].druk = 0;
      stempel(c.stempel, c.juist === 'klopt' ? KLEUR.groen : c.stempel === 'FOUT VAN AI' ? KLEUR.rood : KLEUR.oranje);
      api.geluid(st.antwoord === c.juist ? 'goed' : 'plof'); teken(); api.ververs();
    } else if (k === 'actie') {
      if (st.fase === 'antwoord') { st.i++; st.stempel.mesh.visible = false; if (st.i >= D.CLAIMS.length) st.fase = 'klaar'; else st.fase = 'vraag'; teken(); api.ververs(); }
      else if (st.fase === 'klaar') { st.i = 0; st.goed = 0; st.fase = 'vraag'; teken(); api.ververs(); }
    }
  };
  st.update = (dt, t) => {
    st.hoofd.rotation.y = Math.sin(t * 0.9) * 0.25; st.robot.position.y = Math.sin(t * 2) * 0.03;
    for (const kn of st.knoppen3d) { if (kn.druk !== undefined) { kn.druk += dt * 4; kn.knop.position.y = 1.08 - Math.max(0, Math.sin(Math.min(1, kn.druk) * Math.PI)) * 0.08; kn.mat.emissiveIntensity = 0.3 + Math.max(0, 1 - kn.druk) * 1.5; } }
    if (st.stempel.mesh.visible && st.stempelT < 1) { st.stempelT = Math.min(1, st.stempelT + dt * 5); const s = 1.4 - 0.8 * easeOut(st.stempelT); st.stempel.mesh.scale.setScalar(s); }
  };
  return st;
}

// ───────────────────────── 8. Drie deuren ─────────────────────────
export function station8(scene) {
  const st = { nr: 8, titel: 'Drie routes, drie deuren', zone: V(0, 0, -121), cam: { pos: V(0, 3.9, -112.5), kijk: V(0, 3.3, -128) }, sel: 1 };
  basis(scene, st, {});
  const wz = -128, xs = [-6.5, 0, 6.5];
  // scheidingswand met drie openingen
  const wandMat = new THREE.MeshStandardMaterial({ color: 0xe9ecee, roughness: 0.7 });
  const segs = [[-11.5, -7.8], [-5.2, -1.3], [1.3, 5.2], [7.8, 11.5]];
  for (const [a, b] of segs) { const w = doos(b - a, 5.2, 0.3, wandMat); zet(w, (a + b) / 2, 2.6, wz); scene.add(w); botsDoos((a + b) / 2, wz, b - a, 0.5); }
  const boven = doos(23, 0.9, 0.32, mat.navy); zet(boven, 0, 5.65, wz); scene.add(boven);
  const groenBand = doos(23, 0.12, 0.34, mat.groen); zet(groenBand, 0, 5.15, wz); scene.add(groenBand);
  st.deuren = [];
  D.RICHTINGEN.forEach((r, i) => {
    const x = xs[i];
    const kozijn = new THREE.Group(); zet(kozijn, x, 0, wz); scene.add(kozijn);
    const kz = new THREE.MeshStandardMaterial({ color: 0x2a2f33, roughness: 0.4, metalness: 0.3 });
    for (const s of [-1, 1]) { const p = doos(0.16, 4.5, 0.4, kz); p.position.set(s * 1.3, 2.25, 0); kozijn.add(p); }
    const latei = doos(2.76, 0.18, 0.4, kz); latei.position.y = 4.55; kozijn.add(latei);
    // deurblad, scharnier links
    const scharnier = new THREE.Group(); scharnier.position.set(-1.2, 0, 0.05); kozijn.add(scharnier);
    const blad = new THREE.Group(); blad.position.x = 1.2; scharnier.add(blad);
    const paneel = doos(2.36, 4.4, 0.09, new THREE.MeshStandardMaterial({ color: i === 1 ? 0xf6f4ef : 0xf6f4ef, roughness: 0.4 })); paneel.position.y = 2.23; blad.add(paneel);
    const glas = doos(0.36, 3.2, 0.1, mat.glas); glas.position.set(-0.55, 2.4, 0); blad.add(glas);
    const greep = doos(0.05, 0.9, 0.05, mat.donker); greep.position.set(0.85, 2.1, 0.12); blad.add(greep);
    const greep2 = greep.clone(); greep2.position.z = -0.12; blad.add(greep2);
    const letter = bordMesh(bord({ w: 400, h: 400, bg: KLEUR.navy, streep: null, pad: 0, valign: 'midden', items: [{ t: r.letter, s: 300, w: 800, c: '#fff', align: 'center' }] }), 0.9);
    letter.position.set(0.25, 3.3, 0.051); blad.add(letter);
    // bordje boven de deur
    const cv = bord({ w: 1200, h: 360, bg: '#ffffff', streep: KLEUR.groen, pad: 34, valign: 'midden', items: [{ t: r.letter + ' · ' + r.naam, s: 74, w: 800, c: KLEUR.navy, align: 'center', gap: 6 }, { t: r.sub, s: 44, w: 500, c: KLEUR.zacht, align: 'center' }] });
    const lab = bordMesh(cv, 4.6); lab.position.set(x, 6.55, wz + 0.18); scene.add(lab);
    const lab2 = bordMesh(cv, 4.6); lab2.position.set(x, 6.55, wz - 0.18); lab2.rotation.y = Math.PI; scene.add(lab2);
    st.deuren.push({ scharnier, open: 0, doel: 0, x });
    // tijdlijn achter de deur
    const lijn = new THREE.Group(); zet(lijn, x, 0, wz - 1); scene.add(lijn);
    const strook = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 10.5), new THREE.MeshStandardMaterial({ color: 0x9aa3aa, roughness: 0.6 })); strook.rotation.x = -Math.PI / 2; strook.position.set(1.7, 0.01, -5.2); lijn.add(strook);
    r.lijn.forEach(([maand, s], j) => {
      const z = -1.2 - j * 2.0;
      const paal = doos(0.12, 1.5, 0.12, mat.staal); paal.position.set(1.7, 0.75, z); lijn.add(paal);
      const l = lampje(0.2); l.position.set(1.7, 1.65, z); l.userData.zet(s === 2 ? KLEUR.groen : s === 1 ? KLEUR.oranje : '#8a9399', s ? 1.6 : 0.3); lijn.add(l);
      const ml = bordMesh(bord({ w: 300, h: 140, bg: '#fff', streep: null, pad: 8, valign: 'midden', items: [{ t: maand, s: 80, w: 800, c: KLEUR.navy, align: 'center' }] }), 0.6);
      ml.position.set(1.7, 2.15, z); lijn.add(ml);
      botsDoos(x + 1.7, wz - 1 + z, 0.3, 0.3);
    });
    if (i === 0) { // onweerswolk boven maart/april
      const w = new THREE.Group(); const wm = new THREE.MeshStandardMaterial({ color: 0x59636b, roughness: 0.9 });
      [[0, 0, 0, 0.7], [0, 0.1, 0.65, 0.55], [0, 0.05, -0.65, 0.5], [0, 0.4, 0.2, 0.5]].forEach(([a, b, c, d]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(d, 20, 14), wm); s.position.set(a, b, c); w.add(s); });
      w.position.set(-0.5, 4.2, -7.6); lijn.add(w); st.wolk = w;
      const cv2 = bord({ w: 800, h: 260, bg: '#fdecea', streep: KLEUR.rood, pad: 22, valign: 'midden', items: [{ t: 'Risico R1: Code for Good levert later', s: 46, w: 800, c: KLEUR.rood, align: 'center', lh: 1.15 }] });
      const b = bordMesh(cv2, 2.4); b.position.set(-0.5, 2.6, -7.0); lijn.add(b);
    }
    if (i === 1) { // server + opschonen
      const rek = doos(0.9, 2.0, 0.9, mat.navy, 0.04); rek.position.set(-1.6, 1.0, -3.0); lijn.add(rek); botsDoos(x - 1.6, wz - 4.0, 1, 1);
      st.leds = [];
      for (let k = 0; k < 8; k++) { const led = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.02), new THREE.MeshStandardMaterial({ color: KLEUR.groen, emissive: KLEUR.groen, emissiveIntensity: 1.5 })); led.position.set(-1.6, 0.4 + k * 0.2, -2.54); lijn.add(led); st.leds.push(led); }
      const cv2 = bord({ w: 800, h: 300, bg: '#eef7eb', streep: KLEUR.groen, pad: 22, valign: 'midden', items: [{ t: 'dec: prototype op ICT-server', s: 42, w: 700, c: KLEUR.navy, align: 'center' }, { t: 'jan: opschonen + echt meten', s: 42, w: 700, c: KLEUR.navy, align: 'center' }] });
      const b = bordMesh(cv2, 2.4); b.position.set(-1.6, 2.75, -3.0); lijn.add(b);
    }
    if (i === 2) { // pakket in een doos
      const dz = doos(1.4, 1.1, 1.4, new THREE.MeshStandardMaterial({ color: 0xc9a06b, roughness: 0.85 })); dz.position.set(-1.6, 0.55, -3.0); lijn.add(dz); botsDoos(x - 1.6, wz - 4.0, 1.5, 1.5);
      const t1 = bordMesh(bord({ w: 600, h: 300, bg: '#fff', streep: KLEUR.blauw, pad: 22, valign: 'midden', items: [{ t: 'Planningspakket', s: 56, w: 800, c: KLEUR.navy, align: 'center' }, { t: '€ 719 – € 1.674 / jaar', s: 44, w: 600, c: KLEUR.blauw, align: 'center' }] }), 1.3);
      t1.position.set(-1.6, 0.6, -2.29); lijn.add(t1);
      const cv2 = bord({ w: 800, h: 260, bg: '#fff3e6', streep: KLEUR.oranje, pad: 22, valign: 'midden', items: [{ t: 'Leest geen mails of uittrekstaten in: overtypen blijft', s: 42, w: 700, c: '#5a3a1a', align: 'center', lh: 1.2 }] });
      const b = bordMesh(cv2, 2.4); b.position.set(-0.6, 2.4, -6.0); lijn.add(b);
    }
  });
  st.paneel = () => {
    const r = D.RICHTINGEN[st.sel];
    return `<p>De keuze voor een eigen app staat in het projectplan vast. De vraag is hoe ik de overstap het best aanpak, gezien wat de data laat zien. Drie realistische richtingen, drie deuren.</p>
      <div class="kaart"><b>${r.letter} · ${esc(r.naam)}</b> <span class="klein">${esc(r.sub)}</span><br>${esc(r.tekst)}
      <div class="pm"><span class="plus">+</span> ${esc(r.plus)}</div><div class="pm"><span class="min">−</span> ${esc(r.min)}</div></div>
      <p class="klein">Achter elke deur staat de tijdlijn dec–apr: groen = effect op de datakwaliteit, oranje = deels of risico, grijs = verandert nog niets. De afweging volgt bij station 9.</p>`;
  };
  st.knoppen = '← → deur kiezen · Spatie: deur open of dicht';
  st.start = (api) => { focus(api); };
  function focus(api) { const x = xs[st.sel]; api.cam(V(x * 0.55, 3.9, -112.5), V(x * 0.9, 3.3, wz)); api.ververs(); }
  st.toets = (k, api) => {
    if (k === 'links' || k === 'rechts') { st.sel = Math.max(0, Math.min(2, st.sel + (k === 'rechts' ? 1 : -1))); focus(api); }
    else if (k === 'actie') {
      const d = st.deuren[st.sel]; d.handmatig = !d.handmatig;
      if (d.handmatig) { const x = xs[st.sel]; api.cam(V(x + 3.0, 6.2, wz - 1.2), V(x - 0.2, 0.5, wz - 7.2), 1.6); api.geluid('deur'); }
      else focus(api);
    }
  };
  st.update = (dt, t, api) => {
    const kp = api.karPos;
    st.deuren.forEach((d) => {
      const dichtbij = Math.abs(kp.x - d.x) < 2.2 && Math.abs(kp.z - wz) < 4.5;
      if (dichtbij) { d.wasDicht ??= true; }
      const doel = dichtbij || d.handmatig ? 1 : 0;
      d.open += (doel - d.open) * Math.min(1, dt * 3.2);
      d.scharnier.rotation.y = d.open * 1.75;
    });
    // botsing: dichte deuren blokkeren niet, open opening; de deur zwaait weg zodra je dichtbij bent
    if (st.wolk) st.wolk.position.y = 4.2 + Math.sin(t * 1.3) * 0.1;
    if (st.leds) st.leds.forEach((l, i) => { l.material.emissiveIntensity = 0.6 + (Math.sin(t * 7 + i * 1.7) > 0.2 ? 1.6 : 0); });
  };
  return st;
}

// ───────────────────────── 9. De weegschaal ─────────────────────────
export function station9(scene) {
  const st = { nr: 9, titel: 'Welke route wint?', zone: V(-7, 0, -149), cam: { pos: V(-5.6, 3.8, -149), kijk: V(-16, 2.2, -149) }, rij: 0, w: D.CRITERIA.map((c) => c.w) };
  basis(scene, st, { bordPos: [-12, 7.6, -149], bordRy: Math.PI / 2 });
  const tx = -15.5, zs = { A: -146, B: -149, C: -152 };
  const H = 0.072;
  st.torens = {};
  for (const L of ['A', 'B', 'C']) {
    const g = new THREE.Group(); zet(g, tx, 0, zs[L]); scene.add(g);
    const sok = doos(2.0, 0.3, 2.0, mat.navy, 0.04); sok.position.y = 0.15; g.add(sok);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.45, 48), new THREE.MeshStandardMaterial({ color: KLEUR.groen, emissive: KLEUR.groen, emissiveIntensity: 1.6, transparent: true, opacity: 0 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; g.add(ring);
    const letter = bordMesh(bord({ w: 300, h: 300, bg: KLEUR.navy, streep: null, pad: 0, valign: 'midden', items: [{ t: L, s: 220, w: 800, c: '#fff', align: 'center' }] }), 0.5);
    letter.position.set(1.01, 0.15, 0); letter.rotation.y = Math.PI / 2; letter.scale.setScalar(0.5); g.add(letter);
    const plakken = D.CRITERIA.map((c, i) => { const p = doos(1.5, 1, 1.5, new THREE.MeshStandardMaterial({ color: CRIT_KLEUR[i], roughness: 0.45 })); g.add(p); return p; });
    const tot = new Scherm(400, 200, 1.3, 1.0); tot.mesh.rotation.y = Math.PI / 2; g.add(tot.mesh);
    st.torens[L] = { g, plakken, tot, ring, h: D.CRITERIA.map(() => 0) };
    botsDoos(tx, zs[L], 2.2, 2.2);
  }
  // scorebord achter de torens
  st.bord = new Scherm(2000, 1100, 7.8, 0.95); zet(st.bord.mesh, -20.2, 3.3, -149, Math.PI / 2); scene.add(st.bord.mesh);
  const rug = doos(0.12, 4.5, 8.0, mat.navy); zet(rug, -20.3, 3.3, -149); scene.add(rug);
  // gevoeligheid: alle weegcombinaties 0..3 (behalve allemaal 0)
  let bWint = 0, gelijk = 0, totaal = 0;
  for (let n = 1; n < 4096; n++) {
    const w = [0, 1, 2, 3, 4, 5].map((k) => (n >> (k * 2)) & 3);
    const s = (L) => D.SCORES[L].reduce((a, v, i) => a + v * w[i], 0);
    const a = s('A'), b = s('B'), c = s('C'); totaal++;
    if (b > a && b > c) bWint++; else if (b >= a && b >= c) gelijk++;
  }
  st.gevoelig = { bWint, gelijk, totaal };
  const totalen = () => { const o = {}; for (const L of ['A', 'B', 'C']) o[L] = D.SCORES[L].reduce((a, v, i) => a + v * st.w[i], 0); return o; };
  st.totalen = totalen;
  function tekenBord() {
    const T = totalen(); const max = st.w.reduce((a, b) => a + b, 0) * 5;
    st.bord.teken((ctx, w, h) => {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = KLEUR.groen; ctx.fillRect(0, 0, w, 16);
      tekst(ctx, 'Gewogen vergelijking · score 1–5 × weging', 60, 50, 58, 800, KLEUR.navy);
      tekst(ctx, 'Weging', 1120, 150, 36, 700, KLEUR.zacht); ['A', 'B', 'C'].forEach((L, j) => tekst(ctx, L, 1560 + j * 140, 150, 40, 800, KLEUR.navy, 'center'));
      D.CRITERIA.forEach((c, i) => {
        const y = 210 + i * 118; const aan = api0 && i === st.rij;
        if (aan) { ctx.fillStyle = '#eef6ec'; rondRect(ctx, 40, y - 12, w - 80, 104, 14); ctx.fill(); ctx.strokeStyle = KLEUR.groen; ctx.lineWidth = 4; ctx.stroke(); }
        ctx.fillStyle = CRIT_KLEUR[i]; rondRect(ctx, 64, y + 14, 52, 52, 8); ctx.fill();
        tekst(ctx, c.naam, 140, y + 40, 46, 600, KLEUR.navy, 'left', 'middle');
        for (let k = 0; k < 3; k++) { ctx.fillStyle = k < st.w[i] ? KLEUR.navy : '#dfe3e6'; ctx.beginPath(); ctx.arc(1140 + k * 64, y + 40, 22, 0, 7); ctx.fill(); }
        tekst(ctx, '×' + st.w[i], 1360, y + 40, 44, 700, KLEUR.navy, 'left', 'middle');
        ['A', 'B', 'C'].forEach((L, j) => tekst(ctx, String(D.SCORES[L][i]), 1560 + j * 140, y + 40, 46, 600, '#33414d', 'center', 'middle'));
      });
      const y = 930; ctx.fillStyle = '#e6e9ec'; ctx.fillRect(60, y - 20, w - 120, 3);
      tekst(ctx, `Totaal (max ${max})`, 140, y + 40, 48, 800, KLEUR.navy, 'left', 'middle');
      const win = Object.entries(T).sort((a, b) => b[1] - a[1]);
      ['A', 'B', 'C'].forEach((L, j) => { if (L === win[0][0] && win[0][1] > win[1][1]) { ctx.fillStyle = KLEUR.navy; rondRect(ctx, 1500 + j * 140, y - 4, 120, 88, 12); ctx.fill(); } tekst(ctx, String(T[L]), 1560 + j * 140, y + 40, 54, 800, L === win[0][0] && win[0][1] > win[1][1] ? '#fff' : KLEUR.navy, 'center', 'middle'); });
      tekst(ctx, `Gevoeligheid: B wint bij ${bWint} van de ${totaal} mogelijke wegingen (0–3 per criterium)${gelijk ? `, gelijk bij ${gelijk}` : ''}.`, 60, 1060, 34, 500, KLEUR.zacht, 'left', 'middle');
    });
  }
  let api0 = null;
  st.tekenBord = tekenBord; tekenBord();
  st.paneel = () => {
    const T = totalen(); const c = D.CRITERIA[st.rij];
    const jesse = st.w.every((v, i) => v === D.CRITERIA[i].w);
    return `<p>Ik heb de richtingen gescoord op zes criteria. Aansluiting op het werkproces weegt het zwaarst, omdat daar het datakwaliteitsprobleem ontstaat. Verander zelf de weging en kijk of de uitkomst blijft staan.</p>
      <div class="kaart"><b>${esc(c.naam)}</b> · weging ×${st.w[st.rij]}<br>${esc(c.waarom)}</div>
      <p class="totaal">A <b>${T.A}</b> · B <b>${T.B}</b> · C <b>${T.C}</b> ${jesse ? '<span class="klein">(mijn weging)</span>' : '<span class="klein">(jouw weging, spatie = terug)</span>'}</p>
      <p class="klein">B wint bij ${st.gevoelig.bWint} van de ${st.gevoelig.totaal} mogelijke wegingen${st.gevoelig.gelijk ? `, en speelt gelijk bij ${st.gevoelig.gelijk}` : ''}. B verliest alleen als vrijwel alleen de kosten tellen.</p>
      <div class="kaart groen"><b>Mijn voorkeur: B, gefaseerd invoeren (46 van 55)</b>${D.WAAROM_B.map(([a, b]) => `<div class="pm"><b>${a}.</b> ${esc(b)}</div>`).join('')}</div>`;
  };
  st.knoppen = '↑ ↓ criterium · ← → weging · Spatie: terug naar mijn weging';
  st.start = (api) => { api0 = api; api.cam(st.cam.pos, st.cam.kijk); tekenBord(); };
  st.stop = () => { api0 = null; tekenBord(); };
  st.toets = (k, api) => {
    if (k === 'op' || k === 'neer') st.rij = (st.rij + (k === 'neer' ? 1 : -1) + 6) % 6;
    else if (k === 'links' || k === 'rechts') { st.w[st.rij] = Math.max(0, Math.min(3, st.w[st.rij] + (k === 'rechts' ? 1 : -1))); api.geluid('tik'); }
    else if (k === 'actie') st.w = D.CRITERIA.map((c) => c.w);
    tekenBord(); api.ververs();
  };
  st.update = (dt) => {
    const T = totalen(); const win = Object.entries(T).sort((a, b) => b[1] - a[1]); const leider = win[0][1] > win[1][1] ? win[0][0] : null;
    for (const L of ['A', 'B', 'C']) {
      const tr = st.torens[L]; let y = 0.3;
      D.CRITERIA.forEach((c, i) => {
        const doel = D.SCORES[L][i] * st.w[i] * H; tr.h[i] += (doel - tr.h[i]) * Math.min(1, dt * 6);
        const p = tr.plakken[i]; const hh = Math.max(0.001, tr.h[i]); p.scale.y = hh; p.position.y = y + hh / 2; p.visible = hh > 0.01; y += hh + (hh > 0.01 ? 0.03 : 0);
      });
      tr.tot.mesh.position.set(0.05, y + 0.55, 0);
      if (tr.laatst !== T[L] || tr.leider !== (leider === L)) { tr.laatst = T[L]; tr.leider = leider === L; tr.tot.teken((ctx, w, h) => { ctx.clearRect(0, 0, w, h); ctx.fillStyle = tr.leider ? KLEUR.groen : KLEUR.navy; rondRect(ctx, 0, 0, w, h, 30); ctx.fill(); tekst(ctx, L + '  ' + T[L], w / 2, h / 2 + 4, 120, 800, '#fff', 'center', 'middle'); }); }
      tr.ring.material.opacity += ((leider === L ? 1 : 0) - tr.ring.material.opacity) * Math.min(1, dt * 4);
    }
  };
  return st;
}

// ───────────────────────── 10. Controlekamer ─────────────────────────
export function station10(scene) {
  const st = { nr: 10, titel: 'Meten en bijsturen', zone: V(7, 0, -163), cam: { pos: V(4.6, 3.3, -163), kijk: V(15.6, 2.7, -163) }, sel: -1, voorbeeld: false };
  basis(scene, st, { bordPos: [12, 7.6, -163], bordRy: -Math.PI / 2 });
  const sx = 15.7; st.schermen = [];
  const wand = doos(0.3, 5.0, 10.2, mat.navy); zet(wand, sx + 0.25, 2.8, -163); scene.add(wand); botsDoos(sx, -163, 1, 10.4);
  const voorbeeldWaarden = [
    { w: '80%', a: true, n: 'onder de grens van 85% op 12-02' },
    { w: '—', a: false, n: 'overstap pas in week 14' },
    { w: '70%', a: true, n: 'onder 90%' },
    { w: '1', a: true, n: 'één geval gemeld' },
    { w: '—', a: false, n: 'wacht op de nulmeting' },
    { w: 'vertraagd', a: true, n: 'vertraging gemeld op 12-02' },
  ];
  D.MEETPUNTEN.forEach((m, i) => {
    const kol = i % 3, rij = Math.floor(i / 3);
    const z = -163 - 3.2 + kol * 3.2, y = rij === 0 ? 3.95 : 1.95;
    const s = new Scherm(1100, 680, 3.0, 0.95); zet(s.mesh, sx + 0.08, y, z, -Math.PI / 2); scene.add(s.mesh);
    const kader = doos(0.06, 1.95, 3.15, mat.donker); zet(kader, sx + 0.12, y, z); scene.add(kader);
    st.schermen.push({ s, z, y, m, vb: voorbeeldWaarden[i] });
  });
  function tekenAlle() {
    st.schermen.forEach(({ s, m, vb }, i) => s.teken((ctx, w, h) => {
      const alarm = st.voorbeeld && vb.a;
      ctx.fillStyle = alarm ? '#2a0f0c' : '#0d1f2d'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = alarm ? KLEUR.rood : KLEUR.groen; ctx.fillRect(0, 0, w, 12);
      if (i === st.sel) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10); }
      tekst(ctx, `MEETPUNT ${i + 1}`, 44, 44, 30, 800, alarm ? '#ff9b8f' : '#9fd88f');
      tekstBlok(ctx, m.naam, 44, 88, w - 88, 52, 800, '#fff', 1.12);
      if (st.voorbeeld) {
        tekst(ctx, 'VOORBEELD 12-02', 44, 250, 30, 800, '#f5c518');
        tekst(ctx, vb.w, 44, 300, 110, 800, alarm ? '#ff8a7d' : '#ffffff');
        tekstBlok(ctx, vb.n, 44, 430, w - 88, 34, 500, '#d6dde3', 1.3);
        if (alarm) { ctx.fillStyle = KLEUR.rood; rondRect(ctx, 44, 520, w - 88, 130, 16); ctx.fill(); tekstBlok(ctx, 'Bijsturen: ' + m.bijsturen.replace(/^.*?: /, ''), 70, 538, w - 140, 32, 700, '#fff', 1.25); }
      } else {
        tekst(ctx, 'NU', 44, 250, 30, 800, '#8fa3b3'); tekst(ctx, m.nu, 44, 290, 76, 800, '#ffffff');
        tekst(ctx, 'DOEL 30-04-2027', w / 2, 250, 30, 800, '#8fa3b3'); tekst(ctx, m.doel, w / 2, 290, m.doel.length > 10 ? 50 : 76, 800, '#9fd88f');
        if (m.nuW !== null && m.doelW !== null) {
          ctx.fillStyle = '#24394a'; rondRect(ctx, 44, 410, w - 88, 30, 15); ctx.fill();
          ctx.fillStyle = '#ffffff'; rondRect(ctx, 44, 410, Math.max(30, (w - 88) * m.nuW), 30, 15); ctx.fill();
          ctx.fillStyle = KLEUR.groen; ctx.fillRect(44 + (w - 88) * m.doelW - 3, 398, 6, 54);
          if (m.grens) { ctx.fillStyle = KLEUR.oranje; ctx.fillRect(44 + (w - 88) * m.grens - 3, 398, 6, 54); }
        }
        tekstBlok(ctx, 'Meten: ' + m.hoe, 44, 480, w - 88, 30, 500, '#c9d4dc', 1.3);
        tekstBlok(ctx, 'Bijsturen als: ' + m.bijsturen, 44, 560, w - 88, 30, 500, '#f5c518', 1.3);
      }
    }));
  }
  tekenAlle(); st.tekenAlle = tekenAlle;
  const momenten = bord({ w: 2000, h: 260, bg: '#ffffff', streep: KLEUR.groen, pad: 30, valign: 'midden', items: [{ t: 'Meten: maandelijks.  Bespreken op elk afstemmingsmoment:  ' + D.MOMENTEN.join('  ·  '), s: 56, w: 700, c: KLEUR.navy, align: 'center' }] });
  const mb = bordMesh(momenten, 9.6); zet(mb, sx + 0.08, 5.55, -163, -Math.PI / 2); scene.add(mb);
  const rol = bord({ w: 1100, h: 820, bg: '#fff', streep: KLEUR.blauw, pad: 50, items: [{ t: 'Wie doet wat', s: 64, w: 800, c: KLEUR.navy, gap: 26 }, ...D.ROLLEN.flatMap(([a, b]) => [{ t: a, s: 46, w: 800, c: KLEUR.blauw, gap: 2 }, { t: b, s: 42, w: 500, c: '#33414d', gap: 26 }])] });
  standbord(rol, 2.2, 11.2, -169.2, -0.9, 0.5, scene); botsDoos(11.2, -169.2, 2, 1.2);
  st.paneel = () => {
    const s = st.sel >= 0 ? D.MEETPUNTEN[st.sel] : null;
    return `<p>Om te volgen of richting B het projectdoel dichterbij brengt, meet ik zes punten. De meeste haal ik straks met één zoekopdracht uit de app: dezelfde als in deze analyse. Ik meet maandelijks en bespreek de uitkomst op elk afstemmingsmoment.</p>
      ${s ? `<div class="kaart"><b>${esc(s.naam)}</b><table class="tab"><tr><td>Nu</td><td>${esc(s.nu)}${s.nuNoot ? ` (${s.nuNoot})` : ''}</td></tr><tr><td>Doel</td><td>${esc(s.doel)}${s.doelNoot ? ` (${s.doelNoot})` : ''}</td></tr><tr><td>Meten</td><td>${esc(s.hoe)}</td></tr><tr><td>Bijsturen als</td><td>${esc(s.bijsturen)}</td></tr></table></div>` : ''}
      ${st.voorbeeld ? '<div class="kaart oranje"><b>Voorbeeldscenario, geen meetwaarden.</b> Zo werkt de bijsturing als we op 12-02 achterlopen: elke grens heeft een vooraf afgesproken actie.</div>' : '<p class="klein">Spatie: speel een voorbeeldscenario af (wat als we op 12-02 achterlopen?).</p>'}
      <p class="klein">De 67% is gemeten op de oude Excel-data; de echte startwaarden volgen uit de nulmeting. De uitvoering en evaluatie volgen in de opdracht Projectresultaat en verantwoording.</p>`;
  };
  st.knoppen = '← → meetpunt · Spatie: voorbeeldscenario';
  st.start = (api) => { st.sel = -1; tekenAlle(); api.cam(st.cam.pos, st.cam.kijk); };
  st.stop = () => { st.sel = -1; tekenAlle(); };
  st.toets = (k, api) => {
    if (k === 'links' || k === 'rechts') {
      st.sel = Math.max(0, Math.min(5, st.sel + (k === 'rechts' ? 1 : -1)));
      const s = st.schermen[st.sel]; api.cam(V(11.2, s.y + 0.1, s.z), V(sx, s.y, s.z)); tekenAlle(); api.ververs();
    } else if (k === 'actie') { st.voorbeeld = !st.voorbeeld; tekenAlle(); api.geluid(st.voorbeeld ? 'alarm' : 'tik'); api.ververs(); }
  };
  st.update = () => {};
  return st;
}

// ───────────────────────── 11. Verantwoording ─────────────────────────
export function station11(scene) {
  const st = { nr: 11, titel: 'Verantwoording van AI', zone: V(0, 0, -172), cam: { pos: V(0, 2.9, -166.8), kijk: V(0, 2.5, -181.6) }, sel: -1 };
  basis(scene, st, {});
  const kamer = new THREE.Group(); scene.add(kamer);
  const vloer = doos(15, 0.12, 7, new THREE.MeshStandardMaterial({ color: 0x3b4650, roughness: 0.6 })); zet(vloer, 0, 0.06, -178.3); kamer.add(vloer);
  for (const s of [-1, 1]) { const g = doos(0.08, 4.6, 7, mat.glas); zet(g, s * 7.5, 2.3, -178.3); kamer.add(g); botsDoos(s * 7.5, -178.3, 0.3, 7); const p = doos(0.14, 4.7, 0.14, mat.donker); zet(p, s * 7.5, 2.35, -174.8); kamer.add(p); }
  const dakrand = doos(15.2, 0.2, 0.2, mat.donker); zet(dakrand, 0, 4.7, -174.8); kamer.add(dakrand);
  const achter = doos(15, 5, 0.2, mat.navy); zet(achter, 0, 2.5, -181.75); kamer.add(achter);
  botsDoos(0, -181, 15, 1.5);
  st.panelen = [];
  D.VERANTWOORDING.forEach((v, i) => {
    const kol = i % 3, rij = Math.floor(i / 3);
    const cv = bord({ w: 1100, h: 720, bg: '#ffffff', streep: KLEUR.groen, pad: 54, items: [{ t: v.vraag, s: 66, w: 800, c: KLEUR.navy, gap: 20 }, { t: v.antwoord, s: 40, w: 500, c: '#33414d', lh: 1.32 }] });
    const b = bordMesh(cv, 3.9); const x = -4.4 + kol * 4.4, y = rij === 0 ? 3.55 : 1.4;
    zet(b, x, y, -181.62); kamer.add(b); st.panelen.push({ x, y, b });
  });
  // tafel en stoelen
  const tafel = doos(3, 0.08, 1.3, mat.hout); zet(tafel, 0, 0.86, -176.6); kamer.add(tafel);
  for (const x of [-1.3, 1.3]) for (const z of [-0.5, 0.5]) { const p = doos(0.06, 0.8, 0.06, mat.staal); zet(p, x, 0.46, -176.6 + z); kamer.add(p); }
  botsDoos(0, -176.6, 3.3, 1.6);
  // conclusiebanner boven de ingang
  const ban = bord({ w: 2400, h: 380, bg: KLEUR.navy, streep: KLEUR.groen, pad: 50, valign: 'midden', items: [{ t: 'CONCLUSIE', s: 50, w: 800, c: KLEUR.groen, align: 'center', gap: 10 }, { t: 'Datakwaliteit is het echte probleem. Voorkeur: richting B, gefaseerd invoeren (46 van 55).', s: 70, w: 700, c: '#fff', align: 'center' }] });
  const bm = bordMesh(ban, 12); zet(bm, 0, 6.6, -174.7); scene.add(bm);
  st.paneel = () => {
    const v = st.sel >= 0 ? D.VERANTWOORDING[st.sel] : null;
    return `${v ? `<div class="kaart"><b>${esc(v.vraag)}</b><br>${esc(v.antwoord)}</div>` : '<p>Hoe ik AI heb gebruikt, waarvoor niet, en hoe ik het heb gecontroleerd.</p>'}
      <div class="kaart groen"><b>Bijstelling ten opzichte van het projectplan</b><br>${esc(D.BIJSTELLING)}</div>
      <p class="klein">Spatie: eindoverzicht met het verslag en de bronnen.</p>`;
  };
  st.knoppen = '← → onderdeel · Spatie: eindoverzicht';
  st.start = (api) => { st.sel = -1; api.cam(st.cam.pos, st.cam.kijk); };
  st.toets = (k, api) => {
    if (k === 'links' || k === 'rechts') { st.sel = Math.max(0, Math.min(5, st.sel + (k === 'rechts' ? 1 : -1))); const p = st.panelen[st.sel]; api.cam(V(p.x * 0.9, p.y + 0.1, -174.4), V(p.x, p.y, -181.6)); api.ververs(); }
    else if (k === 'actie') api.einde();
  };
  st.update = () => {};
  return st;
}
