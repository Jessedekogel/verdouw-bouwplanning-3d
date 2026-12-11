// Gedeelde bouwstenen voor de stations
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { stationBord, bordMesh, KLEUR, maakCanvas, textuur, bord } from './teken.js';
import { zoneRing, zijpad, botser } from './wereld.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const mat = {
  navy: new THREE.MeshStandardMaterial({ color: KLEUR.navy, roughness: 0.45, metalness: 0.25 }),
  navy2: new THREE.MeshStandardMaterial({ color: KLEUR.navy2, roughness: 0.5, metalness: 0.2 }),
  groen: new THREE.MeshStandardMaterial({ color: KLEUR.groen, roughness: 0.45 }),
  wit: new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.5 }),
  grijs: new THREE.MeshStandardMaterial({ color: 0xcfd4d8, roughness: 0.6 }),
  donker: new THREE.MeshStandardMaterial({ color: 0x24292e, roughness: 0.6 }),
  staal: new THREE.MeshStandardMaterial({ color: 0x8e979e, roughness: 0.35, metalness: 0.8 }),
  hout: new THREE.MeshStandardMaterial({ color: 0xc89a63, roughness: 0.75 }),
  oranje: new THREE.MeshStandardMaterial({ color: KLEUR.oranje, roughness: 0.5 }),
  rood: new THREE.MeshStandardMaterial({ color: KLEUR.rood, roughness: 0.5 }),
  geel: new THREE.MeshStandardMaterial({ color: KLEUR.geel, roughness: 0.5 }),
  blauw: new THREE.MeshStandardMaterial({ color: KLEUR.blauw, roughness: 0.5 }),
  glas: new THREE.MeshStandardMaterial({ color: 0xbcd6e4, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22 }),
};

export function doos(w, h, d, m, r = 0) {
  const g = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}
export function zet(obj, x, y, z, ry = 0) { obj.position.set(x, y, z); obj.rotation.y = ry; return obj; }

// Standaard opzet van een station: zone, hangbord, zijpad
export function basis(scene, st, { bordPos, bordRy = 0, bordBreed = 6.4 }) {
  const ring = zoneRing(st.nr); ring.position.set(st.zone.x, 0, st.zone.z); scene.add(ring); st.ring = ring;
  if (Math.abs(st.zone.x) > 2) zijpad(scene, Math.sign(st.zone.x) * 1.6, st.zone.z, st.zone.x - Math.sign(st.zone.x) * 2.3, st.zone.z);
  if (bordPos) {
    const c = stationBord(st.nr, st.titel);
    const g = new THREE.Group();
    const voor = bordMesh(c, bordBreed, { licht: 0.0 }); g.add(voor);
    const achter = bordMesh(c, bordBreed); achter.rotation.y = Math.PI; achter.position.z = -0.02; g.add(achter);
    const h = bordBreed * c.height / c.width;
    for (const x of [-bordBreed * 0.4, bordBreed * 0.4]) {
      const kabel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 9.4 - bordPos[1] - h / 2), mat.staal);
      kabel.position.set(x, h / 2 + (9.4 - bordPos[1] - h / 2) / 2, 0); g.add(kabel);
    }
    g.position.set(...bordPos); g.rotation.y = bordRy; scene.add(g);
  }
}

// Staand informatiebord op een voet (canvas)
export function standbord(canvas, breedte, x, z, ry, hoogte = 0.6, scene = null) {
  const g = new THREE.Group();
  const b = bordMesh(canvas, breedte); const h = breedte * canvas.height / canvas.width;
  b.position.y = hoogte + h / 2; g.add(b);
  const rug = doos(breedte + 0.08, h + 0.08, 0.06, mat.navy); rug.position.set(0, hoogte + h / 2, -0.04); g.add(rug);
  for (const s of [-1, 1]) { const p = doos(0.08, hoogte + 0.1, 0.08, mat.staal); p.position.set(s * breedte * 0.38, (hoogte + 0.1) / 2, -0.04); g.add(p); }
  zet(g, x, 0, z, ry); if (scene) scene.add(g);
  g.userData.bord = b; g.userData.h = h;
  return g;
}

// Een licht dat in kleur kan wisselen (bol op paal)
export function lampje(r = 0.16) {
  const m = new THREE.MeshStandardMaterial({ color: 0x777777, emissive: 0x000000, emissiveIntensity: 1.5, roughness: 0.3 });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m);
  mesh.userData.zet = (hex, sterkte = 1.6) => { m.color.set(hex); m.emissive.set(hex); m.emissiveIntensity = sterkte; };
  mesh.userData.uit = () => { m.color.set(0x5d6166); m.emissive.set(0x000000); };
  return mesh;
}

export function tween(duur, fn, klaar) { return { t: 0, duur, fn, klaar }; }
export const ease = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeOut = (x) => 1 - Math.pow(1 - x, 3);

export function botsDoos(x, z, w, d) { botser(x, z, w, d); }

// zwevend label dat naar de camera draait
export function zweefLabel(canvas, breedte) {
  const m = bordMesh(canvas, breedte, { transparant: true });
  m.material.depthWrite = false; m.renderOrder = 5; m.userData.zweef = true;
  return m;
}

export function kaartCanvas(titel, regels, { w = 1024, h = 640, kleur = KLEUR.groen, bg = '#ffffff' } = {}) {
  return bord({ w, h, bg, streep: kleur, pad: 60, items: [{ t: titel, s: 64, w: 800, c: KLEUR.navy, gap: 24 }, ...regels.map((r) => ({ t: r, s: 40, w: 500, c: '#33414d', gap: 14 }))] });
}

export { KLEUR, maakCanvas, textuur, bord, bordMesh };
