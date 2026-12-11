// De fabriekshal van afdeling Deuren
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { maakCanvas, textuur, KLEUR } from './teken.js';

export const HAL = { x0: -30, x1: 30, z0: 14, z1: -182, hoog: 10 };
export const botsers = []; // {x0,x1,z0,z1} (z0 > z1 niet nodig: we sorteren)

export function botser(cx, cz, w, d) {
  botsers.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2 });
}

function ruis(ctx, w, h, n, a, licht = true) {
  for (let i = 0; i < n; i++) {
    const x = Math.random() * w, y = Math.random() * h, s = Math.random() * 2.2 + 0.4;
    ctx.fillStyle = licht ? `rgba(255,255,255,${Math.random() * a})` : `rgba(0,0,0,${Math.random() * a})`;
    ctx.fillRect(x, y, s, s);
  }
}

function betonTextuur() {
  const [c, ctx] = maakCanvas(1024, 1024);
  ctx.fillStyle = '#a3a7a9'; ctx.fillRect(0, 0, 1024, 1024);
  // wolkerige vlekken
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * 1024, y = Math.random() * 1024, r = 30 + Math.random() * 140;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const d = Math.random() < 0.5;
    g.addColorStop(0, d ? 'rgba(80,84,86,0.07)' : 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ruis(ctx, 1024, 1024, 26000, 0.12, false); ruis(ctx, 1024, 1024, 16000, 0.1, true);
  // dilatatievoegen
  ctx.strokeStyle = 'rgba(60,62,64,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(1024, 1); ctx.moveTo(1, 0); ctx.lineTo(1, 1024); ctx.stroke();
  const t = textuur(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function wandTextuur() {
  const [c, ctx] = maakCanvas(512, 512);
  const g = ctx.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, '#d7dcdf'); g.addColorStop(0.5, '#eef1f2'); g.addColorStop(1, '#cfd5d8');
  for (let x = 0; x < 512; x += 64) { ctx.save(); ctx.translate(x, 0); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 512); ctx.restore(); }
  ruis(ctx, 512, 512, 3000, 0.05, false);
  const t = textuur(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function bouwHal(scene) {
  const L = HAL.z0 - HAL.z1, B = HAL.x1 - HAL.x0, midZ = (HAL.z0 + HAL.z1) / 2;
  // vloer
  const vt = betonTextuur(); vt.repeat.set(B / 8, L / 8);
  const vloer = new THREE.Mesh(new THREE.PlaneGeometry(B, L), new THREE.MeshStandardMaterial({ map: vt, roughness: 0.62, metalness: 0.0, envMapIntensity: 0.6 }));
  vloer.rotation.x = -Math.PI / 2; vloer.position.set(0, 0, midZ); vloer.receiveShadow = true; scene.add(vloer);

  // wanden
  const wt = wandTextuur(); wt.repeat.set(L / 4, 2);
  const wandMat = new THREE.MeshStandardMaterial({ map: wt, roughness: 0.8 });
  const plintMat = new THREE.MeshStandardMaterial({ color: KLEUR.groen, roughness: 0.6 });
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(L, HAL.hoog), wandMat);
    w.position.set(s * B / 2, HAL.hoog / 2, midZ); w.rotation.y = -s * Math.PI / 2; w.receiveShadow = true; scene.add(w);
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.3, L), plintMat); p.position.set(s * (B / 2 - 0.05), 0.65, midZ); scene.add(p);
    // hoge ramen (lichtgevend)
    const raamMat = new THREE.MeshStandardMaterial({ color: 0x9fb9cc, emissive: 0xdfeefa, emissiveIntensity: 0.55, roughness: 0.2 });
    for (let z = HAL.z0 - 10; z > HAL.z1 + 6; z -= 12) {
      const r = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.2), raamMat);
      r.position.set(s * (B / 2 - 0.06), 7.4, z); r.rotation.y = -s * Math.PI / 2; scene.add(r);
    }
  }
  const kopMat = wandMat.clone(); kopMat.map = wt.clone(); kopMat.map.repeat.set(B / 4, 2); kopMat.map.needsUpdate = true;
  for (const [z, rot] of [[HAL.z0, Math.PI], [HAL.z1, 0]]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(B, HAL.hoog), kopMat); w.position.set(0, HAL.hoog / 2, z); w.rotation.y = rot; scene.add(w);
    const p = new THREE.Mesh(new THREE.BoxGeometry(B, 1.3, 0.1), plintMat); p.position.set(0, 0.65, z + (rot ? -0.05 : 0.05)); scene.add(p);
  }
  // overheaddeur aan het begin (achter de start)
  const roldeur = new THREE.Mesh(new THREE.BoxGeometry(8, 5.5, 0.15), new THREE.MeshStandardMaterial({ color: 0xc9ced2, roughness: 0.5, metalness: 0.4 }));
  roldeur.position.set(0, 2.75, HAL.z0 - 0.1); scene.add(roldeur);
  for (let i = 0; i < 11; i++) {
    const lat = new THREE.Mesh(new THREE.BoxGeometry(8, 0.04, 0.03), new THREE.MeshStandardMaterial({ color: 0x9aa0a5 }));
    lat.position.set(0, 0.3 + i * 0.5, HAL.z0 - 0.2); scene.add(lat);
  }

  // dak: spanten en lichtstraten
  const staal = new THREE.MeshStandardMaterial({ color: 0x3d4a55, roughness: 0.45, metalness: 0.6 });
  const lichtMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff8ee, emissiveIntensity: 2.2 });
  const dak = new THREE.Mesh(new THREE.PlaneGeometry(B, L), new THREE.MeshStandardMaterial({ color: 0x8d969d, roughness: 0.9, side: THREE.DoubleSide }));
  dak.rotation.x = Math.PI / 2; dak.position.set(0, HAL.hoog, midZ); scene.add(dak);
  const kolomGeo = new THREE.BoxGeometry(0.45, HAL.hoog, 0.45);
  for (let z = HAL.z0 - 6; z > HAL.z1; z -= 12) {
    const spant = new THREE.Mesh(new THREE.BoxGeometry(B, 0.5, 0.3), staal); spant.position.set(0, HAL.hoog - 0.6, z); scene.add(spant);
    for (const x of [-26.5, 26.5]) {
      const k = new THREE.Mesh(kolomGeo, staal); k.position.set(x, HAL.hoog / 2, z); k.castShadow = true; scene.add(k);
      botser(x, z, 0.6, 0.6);
      // gele stootrand
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 0.6), new THREE.MeshStandardMaterial({ color: KLEUR.geel, roughness: 0.5 }));
      st.position.set(x, 0.5, z); scene.add(st);
    }
    for (const x of [-12, 0, 12]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.08, 0.5), lichtMat); lamp.position.set(x, HAL.hoog - 1.1, z + 6); scene.add(lamp);
    }
  }

  // looproute: groene baan met gele randen en pijlen
  const baanMat = new THREE.MeshStandardMaterial({ color: 0x5c8a52, roughness: 0.55 });
  const geelMat = new THREE.MeshStandardMaterial({ color: KLEUR.geel, roughness: 0.5 });
  const baanL = 182; const baanZ = 8 - baanL / 2;
  const baan = new THREE.Mesh(new THREE.PlaneGeometry(3.2, baanL), baanMat); baan.rotation.x = -Math.PI / 2; baan.position.set(0, 0.004, baanZ); baan.receiveShadow = true; scene.add(baan);
  for (const x of [-1.75, 1.75]) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(0.16, baanL), geelMat); r.rotation.x = -Math.PI / 2; r.position.set(x, 0.006, baanZ); scene.add(r);
  }
  const pijlVorm = new THREE.Shape();
  pijlVorm.moveTo(0, 0.55); pijlVorm.lineTo(0.7, -0.15); pijlVorm.lineTo(0.42, -0.15); pijlVorm.lineTo(0, 0.27); pijlVorm.lineTo(-0.42, -0.15); pijlVorm.lineTo(-0.7, -0.15); pijlVorm.closePath();
  const pijlGeo = new THREE.ShapeGeometry(pijlVorm); const witMat = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 });
  for (let z = 2; z > HAL.z1 + 12; z -= 6) {
    const p = new THREE.Mesh(pijlGeo, witMat); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.008, z); scene.add(p);
  }

  // decor langs de wanden: stapels deuren op pallets
  const deurMat = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.55 });
  const palletMat = new THREE.MeshStandardMaterial({ color: 0xb48a5a, roughness: 0.85 });
  const folieMat = new THREE.MeshStandardMaterial({ color: 0xd8e3ea, roughness: 0.25, transparent: true, opacity: 0.35 });
  const stapelGeo = new RoundedBoxGeometry(2.2, 1, 1.0, 2, 0.03);
  for (const [x, z, n] of [[-27, -2, 6], [-27, -30, 8], [27, -36, 5], [-27, -64, 7], [27, -78, 9], [-27, -112, 6], [27, -124, 8], [-27, -158, 7], [27, 4, 7]]) {
    const g = new THREE.Group();
    const pal = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.15, 1.2), palletMat); pal.position.y = 0.075; pal.castShadow = true; g.add(pal);
    const h = n * 0.06;
    const st = new THREE.Mesh(new THREE.BoxGeometry(2.1, h, 0.95), deurMat); st.position.y = 0.15 + h / 2; st.castShadow = true; st.receiveShadow = true; g.add(st);
    const f = new THREE.Mesh(new THREE.BoxGeometry(2.16, h + 0.04, 1.0), folieMat); f.position.y = st.position.y; g.add(f);
    g.position.set(x, 0, z); g.rotation.y = Math.PI / 2; scene.add(g);
    botser(x, z, 1.4, 2.6);
    // tweede stapel ernaast, rechtop tegen een bok
    const bok = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.1, 0.88), deurMat);
      d.position.set(i * 0.06 - 0.15, 1.07, 0); d.rotation.z = -0.09; d.castShadow = true; bok.add(d);
    }
    const voet = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 1.1), staal); voet.position.y = 0.05; bok.add(voet);
    bok.position.set(x - Math.sign(x) * 0.2, 0, z - 2.8); scene.add(bok);
    botser(x, z - 2.8, 1.2, 1.4);
  }
  return { vloer };
}

// Gloeiende ring waar de kar moet stoppen
export function zoneRing(nr) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.6, 64), new THREE.MeshStandardMaterial({ color: KLEUR.groen, emissive: KLEUR.groen, emissiveIntensity: 1.4, transparent: true, opacity: 0.95 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.012; g.add(ring);
  const [c, ctx] = maakCanvas(256, 256);
  ctx.fillStyle = 'rgba(74,174,50,0.20)'; ctx.beginPath(); ctx.arc(128, 128, 126, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.font = '800 120px "Segoe UI", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(nr), 128, 136);
  const vlak = new THREE.Mesh(new THREE.CircleGeometry(2.3, 48), new THREE.MeshStandardMaterial({ map: textuur(c), transparent: true, roughness: 0.6 }));
  vlak.rotation.x = -Math.PI / 2; vlak.position.y = 0.01; g.add(vlak);
  g.userData.ring = ring;
  return g;
}

// Pad van de looproute naar een zone
export function zijpad(scene, x0, z0, x1, z1) {
  const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, l), new THREE.MeshStandardMaterial({ color: 0x6a9361, roughness: 0.55 }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = Math.atan2(dx, dz) + Math.PI; m.position.set((x0 + x1) / 2, 0.005, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m);
}
