// Stations 1 t/m 5
import * as THREE from 'three';
import { V, mat, doos, zet, basis, standbord, lampje, tween, ease, easeOut, botsDoos, KLEUR, maakCanvas, textuur, bord, bordMesh } from './gemeen.js';
import { Scherm, tekst, tekstBlok, rondRect, wrap, fontStack } from './teken.js';
import * as D from './data.js';

const kleurOordeel = { 'Ja': KLEUR.groen, 'Deels': KLEUR.oranje, 'Nee': KLEUR.navy, 'Onvoldoende': KLEUR.rood, 'Matig': KLEUR.oranje };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ───────────────────────── 1. Analysevraag ─────────────────────────
export function station1(scene) {
  const st = { nr: 1, titel: 'Analysevraag', zone: V(0, 0, -8), cam: { pos: V(0, 2.9, -2.6), kijk: V(0, 4.3, -16) }, sel: -1 };
  basis(scene, st, {});
  // groot hangend spandoek
  const [c, ctx] = maakCanvas(2400, 820);
  ctx.fillStyle = KLEUR.navy; rondRect(ctx, 0, 0, 2400, 820, 40); ctx.fill();
  ctx.fillStyle = KLEUR.groen; ctx.fillRect(0, 0, 2400, 22);
  tekst(ctx, 'ANALYSEVRAAG', 110, 90, 54, 800, KLEUR.groen);
  tekstBlok(ctx, D.ANALYSEVRAAG, 110, 175, 2180, 76, 650, '#ffffff', 1.25);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(110, 640, 2180, 3);
  tekstBlok(ctx, 'Projectdoel: ' + D.PROJECTDOEL, 110, 672, 2180, 44, 500, '#bfe3b3', 1.3);
  const doek = bordMesh(c, 13.5); zet(doek, 0, 6.0, -17.2); scene.add(doek);
  const rug = doos(13.7, 13.5 * 820 / 2400 + 0.15, 0.08, mat.navy); zet(rug, 0, 6.0, -17.27); scene.add(rug);
  for (const x of [-6, 6]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.4), mat.staal); k.position.set(x, 8.6, -17.25); scene.add(k); }
  // vier zuilen met de deelvragen
  st.zuilen = [];
  const xs = [-8.8, -4.7, 4.7, 8.8];
  D.DEELVRAGEN.forEach((dv, i) => {
    const g = new THREE.Group();
    const blok = doos(3.0, 3.4, 0.35, mat.navy, 0.06); blok.position.y = 1.7; g.add(blok);
    const cv = bord({ w: 900, h: 1000, bg: '#ffffff', streep: KLEUR.groen, pad: 60, items: [
      { t: 'DEELVRAAG ' + (i + 1), s: 46, w: 800, c: KLEUR.groen, gap: 20 },
      { t: dv.kort, s: 78, w: 800, c: KLEUR.navy, gap: 30, lh: 1.1 },
      { t: dv.tekst, s: 42, w: 500, c: '#33414d', gap: 40 },
      { t: 'Antwoord bij station ' + dv.stations.join(', ').replace(/, (\d+)$/, ' en $1'), s: 40, w: 700, c: KLEUR.blauw },
    ] });
    const b = bordMesh(cv, 2.7); b.position.set(0, 1.75, 0.18); g.add(b);
    const l = lampje(0.2); l.position.set(0, 3.65, 0); g.add(l); l.userData.uit();
    zet(g, xs[i], 0, -15.2); scene.add(g);
    botsDoos(xs[i], -15.2, 3.2, 0.8);
    st.zuilen.push({ g, l });
  });
  st.paneel = () => {
    const dv = st.sel >= 0 ? D.DEELVRAGEN[st.sel] : null;
    return `<p class="lead">${esc(D.ANALYSEVRAAG)}</p>
      <p>In mijn projectplan staat het projectvraagstuk: afdeling Deuren heeft één gedeelde, altijd actuele montageplanning nodig die niet afhangt van één persoon. Wat daar nog een aanname was: hoe slecht de data in het oude proces eigenlijk is, en of de gekozen aanpak daar het best bij past.</p>
      ${dv ? `<div class="kaart"><b>Deelvraag ${st.sel + 1}</b><br>${esc(dv.tekst)}<br><span class="klein">Beantwoord bij station ${dv.stations.join(', ')}. Druk op spatie om erheen te gaan.</span></div>` : '<p class="klein">Kies met ← → een deelvraag.</p>'}`;
  };
  st.knoppen = '← → deelvraag kiezen · Spatie: ga naar het station';
  st.start = (api) => { st.sel = -1; api.cam(st.cam.pos, st.cam.kijk); };
  st.toets = (k, api) => {
    if (k === 'links' || k === 'rechts') {
      st.sel = (st.sel + (k === 'rechts' ? 1 : -1) + 4) % 4; if (st.sel < 0) st.sel = 0;
      const x = xs[st.sel]; api.cam(V(x * 0.55, 2.6, -8.5), V(x, 2.1, -15.2)); api.ververs();
    } else if (k === 'actie' && st.sel >= 0) api.naar(D.DEELVRAGEN[st.sel].stations[0]);
  };
  st.update = (dt, t, api) => {
    st.zuilen.forEach((z, i) => {
      const s = D.DEELVRAGEN[i].stations; const n = s.filter((x) => api.bezocht.has(x)).length;
      if (n === s.length) z.l.userData.zet(KLEUR.groen, 2); else if (n > 0) z.l.userData.zet(KLEUR.oranje, 1.6); else z.l.userData.uit();
      if (i === st.sel && api.actief === st) z.l.scale.setScalar(1 + 0.18 * Math.sin(t * 6)); else z.l.scale.setScalar(1);
    });
  };
  return st;
}

// ───────────────────────── 2. Waar zet ik AI in ─────────────────────────
export function station2(scene) {
  const st = { nr: 2, titel: 'Waar zet ik AI in?', zone: V(7, 0, -27), cam: { pos: V(5.4, 3.9, -27), kijk: V(13.4, 1.7, -27) }, sel: 0 };
  basis(scene, st, { bordPos: [12.5, 6.2, -27], bordRy: -Math.PI / 2 });
  const bx = 13.4;
  const bank = new THREE.Group();
  const blad = doos(1.3, 0.08, 8.2, mat.hout); blad.position.y = 1.0; bank.add(blad);
  const onder = doos(1.1, 0.9, 8.0, mat.navy2); onder.position.y = 0.48; bank.add(onder);
  zet(bank, bx, 0, -27); scene.add(bank); botsDoos(bx, -27, 1.6, 8.4);
  // gaatjesbord
  const [pc, pctx] = maakCanvas(2048, 760);
  pctx.fillStyle = '#e9e4d8'; pctx.fillRect(0, 0, 2048, 760);
  pctx.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 30; y < 760; y += 38) for (let x = 30; x < 2048; x += 38) { pctx.beginPath(); pctx.arc(x, y, 4, 0, 7); pctx.fill(); }
  pctx.fillStyle = KLEUR.navy; rondRect(pctx, 60, 50, 1928, 210, 24); pctx.fill();
  tekst(pctx, 'Waar zet ik AI in, en waar niet?', 110, 95, 76, 800, '#fff');
  tekst(pctx, 'Alleen waar het echt iets toevoegt. Voor het oordeel en de keuze blijf ik zelf verantwoordelijk.', 112, 188, 40, 500, '#cfe6c7');
  const leg = [['AI: ja', KLEUR.groen], ['AI: deels', KLEUR.oranje], ['AI: nee, zelf', KLEUR.navy]];
  leg.forEach(([t, k], i) => { pctx.fillStyle = k; pctx.beginPath(); pctx.arc(140 + i * 420, 330, 26, 0, 7); pctx.fill(); tekst(pctx, t, 185 + i * 420, 330, 44, 700, KLEUR.navy, 'left', 'middle'); });
  const peg = bordMesh(pc, 8.2); zet(peg, bx + 0.75, 2.75, -27, -Math.PI / 2); scene.add(peg);
  // zes voorwerpen
  st.items = [];
  const maak = [
    () => { // vergrootglas boven papier
      const g = new THREE.Group();
      for (let i = 0; i < 5; i++) { const p = doos(0.55, 0.012, 0.42, mat.wit); p.position.set(0, i * 0.015, 0); p.rotation.y = i * 0.07; g.add(p); }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 12, 32), mat.navy); ring.position.set(0, 0.35, 0); ring.rotation.y = Math.PI / 2; g.add(ring);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), mat.glas); lens.position.copy(ring.position); lens.rotation.y = Math.PI / 2; g.add(lens);
      const steel = doos(0.06, 0.32, 0.06, mat.donker); steel.position.set(0, 0.12, 0.17); steel.rotation.x = 0.7; g.add(steel);
      return g;
    },
    () => { const g = new THREE.Group(); [0.18, 0.42, 0.28, 0.55].forEach((h, i) => { const b = doos(0.11, h, 0.11, i === 3 ? mat.groen : mat.blauw); b.position.set(0, h / 2, -0.24 + i * 0.16); g.add(b); }); return g; },
    () => { const g = new THREE.Group();
      const mk = (t, z, r) => { const cv = bord({ w: 420, h: 260, bg: '#fff', streep: KLEUR.oranje, pad: 28, valign: 'midden', items: [{ t, s: 50, w: 700, c: KLEUR.navy, align: 'center' }] }); const m = bordMesh(cv, 0.42); m.rotation.x = -0.35; m.position.set(0, 0.2, z); m.rotation.order = 'YXZ'; m.rotation.y = -Math.PI / 2 + r; return m; };
      g.add(mk('Bouwbedrijf Vos', -0.13, 0.08)); g.add(mk('Bouwbedr. Vos', 0.16, -0.08)); return g; },
    () => { const g = new THREE.Group();
      const lm = new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffd34d, emissiveIntensity: 0.45, roughness: 0.2 });
      const peer = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), lm); peer.position.y = 0.36; g.add(peer);
      const fit = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 16), mat.staal); fit.position.y = 0.16; g.add(fit);
      const voet = doos(0.2, 0.08, 0.2, mat.donker); voet.position.y = 0.04; g.add(voet); return g; },
    () => { const g = new THREE.Group(); // stempel
      const voet = doos(0.3, 0.08, 0.2, mat.donker, 0.02); voet.position.y = 0.04; g.add(voet);
      const hals = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.18, 14), mat.hout); hals.position.y = 0.17; g.add(hals);
      const knop = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), mat.hout); knop.position.y = 0.3; g.add(knop);
      const blad = bordMesh(bord({ w: 300, h: 200, bg: '#fff', streep: null, pad: 10, valign: 'midden', items: [{ t: '✓ zelf', s: 90, w: 800, c: KLEUR.groen, align: 'center' }] }), 0.34);
      blad.rotation.x = -Math.PI / 2; blad.position.set(0, 0.003, 0.3); blad.rotation.z = Math.PI / 2; g.add(blad); return g; },
    () => { const g = new THREE.Group(); // hangslot
      const body = doos(0.3, 0.26, 0.14, mat.geel, 0.04); body.position.y = 0.15; g.add(body);
      const beugel = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 10, 24, Math.PI), mat.staal); beugel.position.y = 0.28; g.add(beugel);
      const gat = doos(0.04, 0.08, 0.15, mat.donker); gat.position.y = 0.13; g.add(gat); g.rotation.y = Math.PI / 2; return g; },
  ];
  D.AI_INZET.forEach((it, i) => {
    const z = -27 - 3.1 + i * 1.24;
    const g = maak[i](); const houder = new THREE.Group(); houder.add(g); zet(houder, bx - 0.1, 1.04, z); scene.add(houder);
    const kaart = bord({ w: 520, h: 300, bg: '#fff', streep: kleurOordeel[it.oordeel], pad: 26, items: [
      { t: it.oordeel === 'Nee' ? 'AI: NEE, ZELF' : 'AI: ' + it.oordeel.toUpperCase(), s: 44, w: 800, c: kleurOordeel[it.oordeel], gap: 8 },
      { t: it.naam, s: 40, w: 650, c: KLEUR.navy, lh: 1.12 }] });
    const k = bordMesh(kaart, 0.86); k.rotation.order = 'YXZ'; k.rotation.y = -Math.PI / 2; k.rotation.x = -1.05; k.position.set(bx - 0.52, 1.07, z); scene.add(k);
    const l = lampje(0.08); l.position.set(bx + 0.45, 1.16, z); scene.add(l); l.userData.zet(kleurOordeel[it.oordeel], 1.2);
    st.items.push({ houder, z });
  });
  st.paneel = () => {
    const it = D.AI_INZET[st.sel];
    return `<p>Ik heb AI niet overal voor gebruikt. De database van het prototype bevat 318 projecten, 655 logboekregels en 43 vastgelegde datumwijzigingen: met de hand natellen kost dagen en geeft telfouten.</p>
      <div class="kaart"><span class="tag" style="background:${kleurOordeel[it.oordeel]}">${it.oordeel === 'Nee' ? 'AI: nee, zelf' : 'AI: ' + it.oordeel.toLowerCase()}</span><b>${esc(it.naam)}</b><br>${esc(it.waarom)}</div>
      <p class="klein">${st.sel + 1} van ${D.AI_INZET.length}</p>`;
  };
  st.knoppen = '← → onderdeel kiezen';
  st.start = (api) => { api.cam(st.cam.pos, st.cam.kijk); };
  st.toets = (k, api) => {
    if (k === 'links' || k === 'rechts') {
      st.sel = Math.max(0, Math.min(5, st.sel + (k === 'rechts' ? 1 : -1)));
      const z = st.items[st.sel].z; api.cam(V(9.4, 2.9, z), V(13.4, 1.35, z)); api.ververs();
    }
  };
  st.update = (dt, t, api) => {
    st.items.forEach((it, i) => {
      const doel = api.actief === st && i === st.sel ? 0.28 : 0;
      it.houder.position.y += (1.04 + doel - it.houder.position.y) * Math.min(1, dt * 6);
      it.houder.rotation.y = api.actief === st && i === st.sel ? t * 0.8 : it.houder.rotation.y * 0.9;
    });
  };
  return st;
}

// ───────────────────────── 3. Het oude proces ─────────────────────────
export function station3(scene) {
  const st = { nr: 3, titel: 'Het oude planningsproces', zone: V(-7, 0, -43), cam: { pos: V(0.2, 6.6, -43.4), kijk: V(-17, 1.6, -43.6) }, sel: -1, anim: null };
  basis(scene, st, { bordPos: [-11, 8.0, -43], bordRy: Math.PI / 2 });
  const px = -17;
  const plat = doos(7, 0.3, 21, mat.grijs); zet(plat, px, 0.15, -43); scene.add(plat); botsDoos(px, -43, 7.4, 21.4);
  const rand = doos(0.12, 0.32, 21, mat.geel); zet(rand, px + 3.5, 0.16, -43); scene.add(rand);
  // stroomlijn
  const lijn = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 18), new THREE.MeshStandardMaterial({ color: KLEUR.blauw, roughness: 0.5 }));
  lijn.rotation.x = -Math.PI / 2; lijn.position.set(px, 0.31, -43.5); scene.add(lijn);
  const Y = 0.3;
  // bronnen
  const bronnen = new THREE.Group(); zet(bronnen, px, Y, -34.5); scene.add(bronnen);
  const env = new THREE.Group();
  const envB = doos(0.9, 0.06, 0.6, mat.wit); env.add(envB);
  const flap = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.01, 3), mat.grijs); flap.rotation.y = Math.PI / 2; flap.position.y = 0.04; flap.scale.set(1, 1, 1.4); env.add(flap);
  zet(env, -1.8, 1.25, 0); env.rotation.z = 0; env.rotation.x = 0; env.rotation.set(0, 0, Math.PI / 2 - 0.25); env.rotation.order = 'ZYX';
  const ballon = doos(0.9, 0.6, 0.12, mat.blauw, 0.1); ballon.position.set(0, 1.4, 0); const staart = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 4), mat.blauw); staart.position.set(0.25, 1.0, 0); staart.rotation.z = Math.PI + 0.4;
  const pdf = doos(0.62, 0.86, 0.04, mat.wit); pdf.position.set(1.8, 1.35, 0);
  const pdfL = bordMesh(bord({ w: 300, h: 140, bg: KLEUR.rood, streep: null, pad: 10, valign: 'midden', items: [{ t: 'PDF', s: 90, w: 900, c: '#fff', align: 'center' }] }), 0.4); pdfL.position.set(1.8, 1.45, 0.03);
  [env, ballon, staart, pdf, pdfL].forEach((o) => { o.rotation.y += Math.PI / 2; });
  // de bronnen staan in de diepte (x); we zetten ze naast elkaar langs x
  env.position.set(-1.8, 1.25, 0); ballon.position.set(0, 1.4, 0); staart.position.set(0.0, 1.0, 0.25); pdf.position.set(1.8, 1.35, 0); pdfL.position.set(1.83, 1.45, 0);
  bronnen.add(env, ballon, staart, pdf, pdfL);
  for (const x of [-1.8, 0, 1.8]) { const s = doos(0.7, 0.9, 0.7, mat.navy2); s.position.set(x, 0.45, 0); bronnen.add(s); }
  const bronLabels = bord({ w: 1400, h: 200, bg: '#fff', streep: KLEUR.blauw, pad: 30, valign: 'midden', items: [{ t: 'Mail van aannemer · Startgesprek · Uittrekstaat (PDF)', s: 58, w: 700, c: KLEUR.navy, align: 'center' }] });
  const bl = bordMesh(bronLabels, 4.2); zet(bl, px + 3.3, Y + 2.35, -34.5, Math.PI / 2); scene.add(bl);
  // bureau met overtypen
  const bureau = new THREE.Group(); zet(bureau, px, Y, -39); scene.add(bureau);
  const bblad = doos(1.6, 0.06, 1.1, mat.hout); bblad.position.y = 0.78; bureau.add(bblad);
  for (const [x, z] of [[-0.7, -0.45], [0.7, -0.45], [-0.7, 0.45], [0.7, 0.45]]) { const p = doos(0.05, 0.76, 0.05, mat.staal); p.position.set(x, 0.38, z); bureau.add(p); }
  const mon = doos(0.06, 0.5, 0.8, mat.donker); mon.position.set(-0.45, 1.13, 0); bureau.add(mon);
  const monS = bordMesh(bord({ w: 500, h: 320, bg: '#1f7a43', streep: null, pad: 20, valign: 'midden', items: [{ t: 'Excel', s: 90, w: 800, c: '#fff', align: 'center' }] }), 0.72); monS.position.set(-0.41, 1.13, 0); monS.rotation.y = Math.PI / 2; bureau.add(monS);
  const kb = doos(0.22, 0.03, 0.6, mat.donker); kb.position.set(0.1, 0.83, 0); bureau.add(kb);
  const prullenbak = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.6, 20, 1, true), new THREE.MeshStandardMaterial({ color: KLEUR.rood, roughness: 0.5, side: THREE.DoubleSide }));
  prullenbak.position.set(px + 2.4, Y + 0.3, -39.2); scene.add(prullenbak);
  const pbBodem = new THREE.Mesh(new THREE.CircleGeometry(0.25, 20), mat.donker); pbBodem.rotation.x = -Math.PI / 2; pbBodem.position.set(px + 2.4, Y + 0.01, -39.2); scene.add(pbBodem);
  const pbL = bordMesh(bord({ w: 600, h: 200, bg: '#fff', streep: KLEUR.rood, pad: 20, valign: 'midden', items: [{ t: 'bron kwijt: 96%', s: 64, w: 800, c: KLEUR.rood, align: 'center' }] }), 1.2);
  zet(pbL, px + 2.75, Y + 0.95, -39.2, Math.PI / 2); scene.add(pbL);
  // Excel-planbord
  st.excel = new Scherm(1400, 840, 3.6, 0.85);
  st.excel.teken((ctx, w, h) => tekenExcel(ctx, w, h, -1));
  zet(st.excel.mesh, px + 0.1, Y + 2.0, -43.4, Math.PI / 2); scene.add(st.excel.mesh);
  const voet = doos(0.2, 2.2, 0.2, mat.staal); zet(voet, px - 0.15, Y + 1.1, -43.4); scene.add(voet);
  const kader = doos(0.12, 2.3, 3.75, mat.donker); zet(kader, px, Y + 2.0, -43.4); scene.add(kader);
  // wolk in het hoofd van de planner
  const wolk = new THREE.Group(); zet(wolk, px, Y + 2.7, -48); scene.add(wolk);
  const wm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  [[0, 0, 0, 0.75], [0, 0.15, 0.7, 0.55], [0, 0.1, -0.7, 0.6], [0, 0.55, 0.25, 0.55], [0, 0.5, -0.35, 0.5]].forEach(([x, y, z, r]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), wm); s.position.set(x, y, z); s.castShadow = true; wolk.add(s); });
  [[0, -0.85, 0.2, 0.18], [0, -1.25, 0.35, 0.11]].forEach(([x, y, z, r]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), wm); s.position.set(x, y, z); wolk.add(s); });
  const vraag = bordMesh(bord({ w: 300, h: 300, bg: null, streep: null, pad: 0, valign: 'midden', items: [{ t: '?', s: 260, w: 900, c: KLEUR.navy, align: 'center' }] }), 0.8, { transparant: true });
  vraag.position.set(0.8, 0.2, 0); vraag.rotation.y = Math.PI / 2; wolk.add(vraag); st.vraag = vraag;
  const sok = doos(0.6, 0.9, 0.6, mat.navy2); zet(sok, px, Y + 0.45, -48); scene.add(sok);
  // bus naar aannemer en ploeg
  const bus = new THREE.Group(); zet(bus, px, Y, -52.3, 0); scene.add(bus); st.bus = bus;
  const romp = doos(1.5, 1.3, 2.4, mat.wit, 0.08); romp.position.set(0, 0.95, 0.3); bus.add(romp);
  const cab = doos(1.5, 1.0, 0.9, mat.wit, 0.08); cab.position.set(0, 0.8, -1.25); bus.add(cab);
  const ruit = doos(1.3, 0.45, 0.05, new THREE.MeshStandardMaterial({ color: 0x223344, roughness: 0.1, metalness: 0.4 })); ruit.position.set(0, 1.05, -1.71); bus.add(ruit);
  const bstreep = doos(1.52, 0.18, 3.0, mat.groen); bstreep.position.set(0, 0.62, -0.1); bus.add(bstreep);
  for (const [x, z] of [[-0.7, -1.2], [0.7, -1.2], [-0.7, 1.1], [0.7, 1.1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 20), mat.donker); w.rotation.z = Math.PI / 2; w.position.set(x, 0.28, z); bus.add(w); }
  bus.rotation.y = 0;
  // oranje waarschuwingen per knelpunt
  st.knel = [];
  const zs = [-39, -43.4, -48, -52.3];
  D.PROCES.forEach((p, i) => {
    const cv = bord({ w: 1000, h: 470, bg: '#fff3e6', streep: KLEUR.oranje, pad: 40, items: [
      { t: '⚠  ' + p.stap, s: 50, w: 800, c: KLEUR.navy, gap: 16, lh: 1.15 }, { t: p.knel, s: 42, w: 500, c: '#5a3a1a', lh: 1.25 }] });
    const b = bordMesh(cv, 2.8); zet(b, px - 2.7, Y + 4.55, zs[i], Math.PI / 2); scene.add(b);
    const paal = doos(0.1, Y + 4.0, 0.1, mat.staal); zet(paal, px - 2.85, (Y + 4.0) / 2, zs[i]); scene.add(paal);
    st.knel.push({ b, z: zs[i] });
  });
  // opdrachtkaartje dat door het proces reist
  const kaart = new THREE.Group(); scene.add(kaart); kaart.visible = false; st.kaart = kaart;
  const kb2 = doos(0.5, 0.34, 0.04, mat.wit, 0.02); kaart.add(kb2); kaart.scale.setScalar(1.5);
  const kl = bordMesh(bord({ w: 400, h: 260, bg: '#fff', streep: KLEUR.blauw, pad: 20, items: [{ t: 'Opdracht', s: 64, w: 800, c: KLEUR.navy }, { t: 'project 2xx · 14 deuren', s: 40, w: 500, c: '#555' }] }), 0.46);
  kl.position.z = 0.025; kaart.add(kl);
  const bronTag = new THREE.Group(); const tb = doos(0.34, 0.14, 0.03, mat.groen, 0.02); bronTag.add(tb);
  const tl = bordMesh(bord({ w: 300, h: 120, bg: KLEUR.groen, streep: null, pad: 6, valign: 'midden', items: [{ t: 'BRON', s: 80, w: 900, c: '#fff', align: 'center' }] }), 0.3); tl.position.z = 0.02; bronTag.add(tl);
  bronTag.position.set(0, 0.25, 0); kaart.add(bronTag); st.bronTag = bronTag;
  kaart.rotation.y = Math.PI / 2;

  st.paneel = () => {
    const k = st.sel >= 0 ? D.PROCES[st.sel] : null;
    return `<p>Opdrachten komen binnen via mails, startgesprekken en uittrekstaten. De planner typt alles over in één Excel-planbord en belt of mailt de datum naar aannemer en ploeg.</p>
      ${k ? `<div class="kaart oranje"><b>${esc(k.stap)}</b><br>${esc(k.knel)}</div>` : '<div class="kaart"><b>Druk op spatie</b> en stuur een opdracht door het oude proces. Let op het groene label <i>bron</i>.</div>'}
      <p class="klein">Oranje = knelpunt voor de datakwaliteit. Cijfers: oude Excel-planningsdata, ingelezen in het prototype (niet actueel).</p>`;
  };
  st.knoppen = 'Spatie: stuur een opdracht door · ← → knelpunten';
  st.start = (api) => { st.sel = -1; api.cam(st.cam.pos, st.cam.kijk); };
  st.toets = (k, api) => {
    if (k === 'actie') { startRit(api); }
    else if (k === 'links' || k === 'rechts') {
      st.sel = Math.max(0, Math.min(3, st.sel + (k === 'rechts' ? 1 : -1)));
      const z = st.knel[st.sel].z; api.cam(V(-7.5, 4.4, z + 0.4), V(-16.5, 2.6, z)); api.ververs();
    }
  };
  const pad = [V(px, Y + 2.4, -34.5), V(px + 0.3, Y + 1.6, -37.3), V(px + 0.25, Y + 1.05, -39), V(px + 0.5, Y + 2.0, -41.5), V(px + 0.45, Y + 2.0, -43.4), V(px + 0.6, Y + 2.4, -46), V(px + 0.9, Y + 2.7, -48), V(px + 0.7, Y + 2.0, -50.5), V(px + 0.2, Y + 1.8, -52.3)];
  const curve = new THREE.CatmullRomCurve3(pad);
  function startRit(api) {
    if (st.anim) return;
    if (st.bronTag.parent !== st.kaart) st.kaart.add(st.bronTag); st.kaart.visible = true; st.bronTag.visible = true; st.bronTag.position.set(0, 0.25, 0); st.bronTag.rotation.set(0, 0, 0); st.bronTag.scale.set(1, 1, 1);
    const losP = new THREE.Vector3(); let los = false; let valV = 0;
    st.excel.teken((ctx, w, h) => tekenExcel(ctx, w, h, -1));
    
    st.anim = { t: 0, duur: 9, stap(dt) {
      this.t += dt; const u = Math.min(1, this.t / this.duur);
      const p = curve.getPointAt(u); st.kaart.position.copy(p);
      api.cam(V(p.x + 7.0, p.y + 2.2, p.z + 0.6), V(p.x, p.y - 0.2, p.z - 0.4), 0.8);
      st.kaart.position.y += Math.sin(this.t * 6) * 0.03;
      if (u > 0.26 && !los) { los = true; scene.attach(st.bronTag); losP.copy(st.bronTag.position); api.geluid('plof'); api.toast('Bij het overtypen raakt de bron kwijt'); }
      if (los && st.bronTag.parent === scene) {
        valV += 9.8 * dt; const doel = V(px + 2.4, Y + 0.15, -39.2);
        st.bronTag.position.x += (doel.x - st.bronTag.position.x) * Math.min(1, dt * 2.5);
        st.bronTag.position.z += (doel.z - st.bronTag.position.z) * Math.min(1, dt * 2.5);
        st.bronTag.position.y = Math.max(doel.y, st.bronTag.position.y + (1.2 - valV) * dt);
        st.bronTag.rotation.x += dt * 5;
      }
      if (u > 0.47 && u < 0.5 && !this.excel) { this.excel = true; st.excel.teken((ctx, w, h) => tekenExcel(ctx, w, h, 7)); api.toast('In Excel: geen veld voor de bron, geen logboek'); }
      if (u > 0.7 && !this.hoofd) { this.hoofd = true; api.toast('Het overzicht zit in het hoofd van de planner'); }
      if (u > 0.95 && !this.bus) { this.bus = true; api.toast('Datum verschoven? De oorzaak wordt nergens vastgelegd.'); }
      if (u >= 1) {
        st.anim = null; st.kaart.visible = false; api.cam(st.cam.pos, st.cam.kijk, 1.6);
        if (st.bronTag.parent === scene) { st.kaart.add(st.bronTag); st.bronTag.visible = false; }
      }
    } };
  }
  st.update = (dt, t) => {
    if (st.anim) st.anim.stap(dt);
    st.vraag.scale.setScalar(1 + 0.08 * Math.sin(t * 3));
    if (st.anim && st.anim.bus) st.bus.position.z = -52.3 - Math.max(0, Math.sin(Math.min(1, (st.anim.t - 8.4) / 0.6) * Math.PI)) * 0.8;
  };
  return st;
}

function tekenExcel(ctx, w, h, nieuw) {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1f7a43'; ctx.fillRect(0, 0, w, 90);
  tekst(ctx, 'Planbord montage Deuren.xlsx', 30, 45, 44, 700, '#fff', 'left', 'middle');
  const kol = ['Project', 'Aannemer', 'Plaats', 'Start', 'Eind', 'Ploeg', 'Deuren'];
  const cw = (w - 60) / kol.length; const rh = 58;
  ctx.fillStyle = '#e8f0ea'; ctx.fillRect(30, 110, w - 60, rh);
  kol.forEach((k, i) => tekst(ctx, k, 40 + i * cw, 110 + rh / 2, 30, 700, '#1f3a2a', 'left', 'middle'));
  const rnd = (s) => { let x = Math.sin(s * 999) * 10000; return x - Math.floor(x); };
  for (let r = 0; r < 11; r++) {
    const y = 110 + rh * (r + 1);
    ctx.fillStyle = r === nieuw ? '#fff4cc' : r % 2 ? '#fafafa' : '#ffffff'; ctx.fillRect(30, y, w - 60, rh);
    ctx.strokeStyle = '#dfe5e1'; ctx.strokeRect(30, y, w - 60, rh);
    const vals = [`2${String(10 + r * 7).padStart(2, '0')}`, ['Bouwbedr. Vos', 'Bouwbedrijf Vos', 'De Wit BV', 'Smit Bouw', 'Van Dam'][r % 5], ['Gouda', 'Utrecht', 'Delft', '', 'Gouda'][r % 5], `${(r * 3) % 28 + 1}-0${(r % 3) + 1}`, rnd(r) < 0.1 ? '' : `${(r * 3) % 28 + 3}-0${(r % 3) + 1}`, rnd(r + 3) < 0.3 ? '' : ['P1', 'P3', 'P4 & P7', 'P2'][r % 4], rnd(r + 7) < 0.8 ? '' : String(6 + r)];
    vals.forEach((v, i) => {
      if (v === '') { ctx.fillStyle = 'rgba(194,58,43,0.16)'; ctx.fillRect(31 + i * cw, y + 1, cw - 2, rh - 2); }
      tekst(ctx, v, 40 + i * cw, y + rh / 2, 30, 500, '#222', 'left', 'middle');
    });
  }
  if (nieuw >= 0) tekst(ctx, '← overgetypt, zonder bron', w - 40, 110 + rh * (nieuw + 1) + rh / 2, 30, 700, KLEUR.rood, 'right', 'middle');
}

// ───────────────────────── 4. Welke data zijn er ─────────────────────────
export function station4(scene) {
  const st = { nr: 4, titel: 'Welke data zijn er?', zone: V(7, 0, -60), cam: { pos: V(6.2, 3.6, -60), kijk: V(16, 1.6, -60) }, sel: 0 };
  basis(scene, st, { bordPos: [12, 6.8, -60], bordRy: -Math.PI / 2 });
  const rx = 16.2; st.rekken = [];
  const staanderMat = new THREE.MeshStandardMaterial({ color: 0x2f5fa8, roughness: 0.5, metalness: 0.3 });
  const ligMat = new THREE.MeshStandardMaterial({ color: KLEUR.oranje, roughness: 0.5, metalness: 0.2 });
  const doosMat = new THREE.MeshStandardMaterial({ color: 0xc4a378, roughness: 0.8 });
  const gatMat = new THREE.MeshBasicMaterial({ color: KLEUR.rood, wireframe: true });
  const n = D.BRONNEN.length + 1;
  for (let i = 0; i < n; i++) {
    const z = -60 - ((n - 1) / 2) * 2.9 + i * 2.9; // links naar rechts = -z naar +z
    const g = new THREE.Group(); zet(g, rx, 0, z, -Math.PI / 2); scene.add(g);
    for (const x of [-1.25, 1.25]) for (const d of [-0.45, 0.45]) { const s = doos(0.08, 3.4, 0.08, staanderMat); s.position.set(x, 1.7, d); g.add(s); }
    for (const y of [0.15, 1.25, 2.35]) for (const d of [-0.45, 0.45]) { const l = doos(2.6, 0.1, 0.06, ligMat); l.position.set(0, y, d); g.add(l); }
    for (const y of [0.15, 1.25, 2.35]) { const p = doos(2.5, 0.03, 0.9, mat.hout); p.position.set(0, y + 0.06, 0); g.add(p); }
    const vakken = [];
    const bron = D.BRONNEN[i];
    const aantal = bron && bron.naam === 'Ploeggegevens' ? 22 : 8;
    const vol = bron ? Math.round(bron.vol * aantal) : 0;
    for (let v = 0; v < aantal; v++) {
      const per = aantal / 2; const lvl = Math.floor(v / per); const kol = v % per;
      const bw = 2.3 / per; const x = -1.15 + bw * (kol + 0.5); const y = lvl === 0 ? 0.2 : 1.3;
      const hgt = aantal === 22 ? 0.42 : 0.7;
      const b = v < vol ? doos(bw * 0.85, hgt, 0.7, doosMat) : new THREE.Mesh(new THREE.BoxGeometry(bw * 0.85, hgt, 0.7), gatMat);
      b.position.set(x, y + hgt / 2, 0); g.add(b); vakken.push(b);
    }
    const titel = bron ? bron.naam : 'Wat ontbreekt?';
    const cv = bord({ w: 1000, h: 300, bg: bron ? '#ffffff' : '#fdecea', streep: bron ? KLEUR.blauw : KLEUR.rood, pad: 34, valign: 'midden', items: [{ t: titel, s: 62, w: 800, c: KLEUR.navy, align: 'center', lh: 1.1 }] });
    const lab = bordMesh(cv, 2.5); lab.position.set(0, 3.05, 0.5); g.add(lab);
    if (!bron) {
      D.ONTBREEKT.forEach((t, j) => { const c2 = bord({ w: 700, h: 260, bg: '#fff', streep: KLEUR.rood, pad: 24, valign: 'midden', items: [{ t: '?  ' + t, s: 40, w: 600, c: KLEUR.rood, lh: 1.15 }] }); const m = bordMesh(c2, 1.25); m.position.set(-0.83 + j * 0.83, 1.75 - (j % 2) * 0.0, 0.52); m.scale.setScalar(0.62); g.add(m); });
    }
    botsDoos(rx, z, 1.2, 2.8);
    st.rekken.push({ g, z, lab });
  }
  st.paneel = () => {
    const b = D.BRONNEN[st.sel];
    if (!b) return `<p>Wat ik niet kan meten, omdat het oude proces het niet vastlegt:</p><ul>${D.ONTBREEKT.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><div class="kaart oranje">Dat die cijfers ontbreken is op zich al een uitkomst: het oude proces legt ze niet vast.</div>`;
    return `<div class="kaart"><b>${esc(b.naam)}</b><table class="tab"><tr><td>Herkomst</td><td>${esc(b.herkomst)}</td></tr><tr><td>Wat zegt het?</td><td>${esc(b.zegt)}</td></tr><tr><td>Hiaat</td><td class="rood">${esc(b.hiaat)}</td></tr></table></div>
      <p class="klein">Volle dozen = wat er is, rode lege vakken = hiaten. Om het oude proces te meten gebruik ik vooral het Excel-planbord zoals het in het prototype is ingelezen: echte planningsdata, maar oud en niet actueel.</p>`;
  };
  st.knoppen = '← → bron kiezen';
  st.start = (api) => { focus(api); };
  function focus(api) { const z = st.rekken[st.sel].z; api.cam(V(8.6, 3.0, z - 0.4), V(16.2, 1.8, z + 0.6)); api.ververs(); }
  st.toets = (k, api) => { if (k === 'links' || k === 'rechts') { st.sel = Math.max(0, Math.min(st.rekken.length - 1, st.sel + (k === 'rechts' ? 1 : -1))); focus(api); } };
  st.update = () => {};
  return st;
}

// ───────────────────────── 5. Datakwaliteitsscan ─────────────────────────
export function station5(scene) {
  const st = { nr: 5, titel: 'Hoe goed is de data?', zone: V(0, 0, -72), cam: { pos: V(0, 2.4, -69.6), kijk: V(0, 3.4, -77) }, sel: -1, scan: -1 };
  basis(scene, st, {});
  const gz = -77;
  const poort = new THREE.Group(); zet(poort, 0, 0, gz); scene.add(poort);
  for (const s of [-1, 1]) { const p = doos(0.7, 5.0, 0.9, mat.navy, 0.05); p.position.set(s * 3.4, 2.5, 0); poort.add(p); botsDoos(s * 3.4, gz, 0.9, 1.1); }
  const balk = doos(7.5, 1.2, 0.9, mat.navy, 0.05); balk.position.set(0, 5.6, 0); poort.add(balk);
  const titel = bordMesh(bord({ w: 1800, h: 260, bg: KLEUR.navy, streep: null, pad: 30, valign: 'midden', items: [{ t: 'DATAKWALITEITSSCAN', s: 120, w: 800, c: '#fff', align: 'center' }] }), 6.8, { licht: 0.9 });
  titel.position.set(0, 5.62, 0.46); poort.add(titel);
  // een lamp per dimensie, met label op de staander
  const N = D.KWALITEIT.length;
  st.lampen = [];
  D.KWALITEIT.forEach((k, i) => {
    const y = 4.35 - i * (3.5 / (N - 1));
    const l = lampje(0.17); l.position.set(-3.4 + 0.52, y, 0.47); l.userData.uit(); poort.add(l);
    const lab = bordMesh(bord({ w: 700, h: 150, bg: '#ffffff', streep: null, pad: 16, valign: 'midden', items: [{ t: k.dim, s: 66, w: 700, c: KLEUR.navy }] }), 1.2);
    lab.position.set(-3.4 + 0.52 + 0.85, y, 0.47); lab.visible = false; poort.add(lab);
    st.lampen.push({ l, lab });
  });
  // oordelen rechts
  st.oordeel = new Scherm(900, 1300, 2.2, 0.9);
  zet(st.oordeel.mesh, 3.4 - 0.36, 2.55, gz + 0.47); st.oordeel.mesh.scale.setScalar(0.62); scene.add(st.oordeel.mesh);
  st.oordeel.mesh.position.x = 2.95;
  tekenOordeel(-1);
  function tekenOordeel(n) {
    st.oordeel.teken((ctx, w, h) => {
      ctx.fillStyle = '#0f2333'; ctx.fillRect(0, 0, w, h);
      tekst(ctx, 'OORDEEL', 50, 60, 52, 800, '#9fd88f');
      D.KWALITEIT.forEach((k, i) => {
        const y = 160 + i * 186; const aan = i < n;
        ctx.fillStyle = aan ? (k.oordeel === 'Matig' ? KLEUR.oranje : KLEUR.rood) : '#24394a'; rondRect(ctx, 50, y, w - 100, 160, 24); ctx.fill();
        tekst(ctx, k.dim, 90, y + 52, 54, 800, '#fff', 'left', 'middle');
        tekst(ctx, aan ? k.oordeel : '…', 90, y + 112, 46, 600, aan ? '#fff' : '#6d8191', 'left', 'middle');
      });
    });
  }
  st.tekenOordeel = tekenOordeel;
  // laservlak
  const laser = new THREE.Mesh(new THREE.PlaneGeometry(6.1, 0.9), new THREE.MeshBasicMaterial({ color: 0x7dff6a, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }));
  laser.rotation.x = Math.PI / 2; laser.position.set(0, 4.9, gz); scene.add(laser); st.laser = laser;
  // bord links: lege velden (figuur), bord rechts: beperkingen
  const [fc, fctx] = maakCanvas(1400, 1100);
  fctx.fillStyle = '#fff'; fctx.fillRect(0, 0, 1400, 1100); fctx.fillStyle = KLEUR.groen; fctx.fillRect(0, 0, 1400, 18);
  tekst(fctx, 'Wat ontbreekt er in het oude planbord?', 60, 60, 60, 800, KLEUR.navy);
  tekst(fctx, 'Percentage van de 318 projecten waarbij het veld leeg is', 60, 140, 38, 500, KLEUR.zacht);
  D.LEGE_VELDEN.forEach(([n, v], i) => {
    const y = 230 + i * 135; tekst(fctx, n, 60, y + 40, 44, 600, KLEUR.navy, 'left', 'middle');
    fctx.fillStyle = '#e6e9ec'; rondRect(fctx, 560, y + 8, 760, 64, 6); fctx.fill();
    fctx.fillStyle = v > 0.5 ? KLEUR.rood : v > 0.05 ? KLEUR.oranje : KLEUR.groen; rondRect(fctx, 560, y + 8, Math.max(14, 760 * v), 64, 6); fctx.fill();
    tekst(fctx, Math.round(v * 100) + '%', 560 + Math.max(14, 760 * v) + (v > 0.85 ? -20 : 18), y + 40, 44, 800, v > 0.85 ? '#fff' : KLEUR.navy, v > 0.85 ? 'right' : 'left', 'middle');
  });
  tekst(fctx, 'Bron: oude Excel-planningsdata, ingelezen in het prototype (niet actueel).', 60, 1050, 32, 500, KLEUR.zacht);
  standbord(fc, 3.4, -6.6, gz + 1.6, 0.5, 0.5, scene); botsDoos(-6.6, gz + 1.6, 3.2, 1.2);
  const bep = bord({ w: 1400, h: 1100, bg: '#fff', streep: KLEUR.oranje, pad: 60, items: [
    { t: 'Beperkingen van mijn eigen analyse', s: 58, w: 800, c: KLEUR.navy, gap: 26 },
    ...D.BEPERKINGEN.flatMap((b) => [{ t: b.naam, s: 42, w: 800, c: KLEUR.oranje, gap: 4 }, { t: b.tekst, s: 33, w: 500, c: '#33414d', gap: 22, lh: 1.28 }])] });
  standbord(bep, 3.4, 6.6, gz + 1.6, -0.5, 0.5, scene); botsDoos(6.6, gz + 1.6, 3.2, 1.2);

  const items = () => [...D.KWALITEIT.map((k) => ({ t: k.dim, o: k.oordeel, x: k.tekst })), ...D.BEPERKINGEN.map((b) => ({ t: 'Beperking: ' + b.naam, o: null, x: b.tekst }))];
  st.paneel = () => {
    const it = st.sel >= 0 ? items()[st.sel] : null;
    return `<p>Ik beoordeel de data van het oude proces met het model uit de les: bron, veiligheid, consistentie, tijdigheid, nauwkeurigheid en actie. Daarbij let ik ook op volledigheid, mogelijke vertekening en privacy.</p>
      ${st.scan < 0 ? '<div class="kaart"><b>Druk op spatie</b> of rij met de kar door de poort om de scan te starten.</div>' : ''}
      ${it ? `<div class="kaart ${it.o === 'Matig' ? 'oranje' : it.o ? 'rood' : ''}">${it.o ? `<span class="tag" style="background:${kleurOordeel[it.o]}">${it.o}</span>` : ''}<b>${esc(it.t)}</b><br>${esc(it.x)}</div>` : ''}
      <p class="klein">← → langs de zes dimensies en de beperkingen van mijn analyse.</p>`;
  };
  st.knoppen = 'Spatie: scan · ← → dimensies en beperkingen';
  st.start = (api) => { st.sel = -1; api.cam(st.cam.pos, st.cam.kijk); };
  st.scanStart = (api) => { if (st.scanT !== undefined && st.scanT < 4.2) return; st.scanT = 0; st.scan = 0; tekenOordeel(0); st.lampen.forEach((l) => { l.l.userData.uit(); l.lab.visible = false; }); api.geluid('scan'); };
  st.toets = (k, api) => {
    if (k === 'actie') st.scanStart(api);
    else if (k === 'links' || k === 'rechts') {
      const n = items().length; st.sel = Math.max(0, Math.min(n - 1, st.sel + (k === 'rechts' ? 1 : -1)));
      if (st.sel < N) { if (st.scan < N) { st.scan = N; tekenOordeel(N); st.lampen.forEach((l, i) => { l.l.userData.zet(D.KWALITEIT[i].oordeel === 'Matig' ? KLEUR.oranje : KLEUR.rood); l.lab.visible = true; }); } api.cam(V(0.5, 2.8, -71.5), V(0.8, 2.8, gz)); }
      else api.cam(V(3.2, 2.4, gz + 6), V(6.6, 2.2, gz + 1.6));
      api.ververs();
    }
  };
  st.update = (dt, t, api) => {
    // automatisch scannen als de kar door de poort rijdt
    const kp = api.karPos; if (st.vorigZ !== undefined && Math.abs(kp.x) < 3 && st.vorigZ > gz && kp.z <= gz) st.scanStart(api); st.vorigZ = kp.z;
    if (st.scanT !== undefined && st.scanT < 4.2) {
      st.scanT += dt; const u = st.scanT;
      st.laser.material.opacity = u < 3.0 ? 0.35 + 0.2 * Math.sin(u * 30) : Math.max(0, 0.35 - (u - 3.0));
      st.laser.position.y = 4.9 - Math.abs(Math.sin(u * 1.3)) * 4.6;
      const n = Math.min(N, Math.floor(u / 0.6));
      if (n !== st.scan) { st.scan = n; tekenOordeel(n); for (let i = 0; i < n; i++) { st.lampen[i].l.userData.zet(D.KWALITEIT[i].oordeel === 'Matig' ? KLEUR.oranje : KLEUR.rood); st.lampen[i].lab.visible = true; } api.geluid('tik'); if (api.actief === st) api.ververs(); }
    } else st.laser.material.opacity = 0;
  };
  return st;
}
