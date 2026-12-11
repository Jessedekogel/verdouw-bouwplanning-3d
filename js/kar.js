// De deurenkar: een kleine elektrische trekker met een bok vol deuren
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { KLEUR } from './teken.js';

export function maakKar() {
  const kar = new THREE.Group();
  const lijf = new THREE.Group(); kar.add(lijf); // kantelt licht bij gas en sturen
  const navy = new THREE.MeshStandardMaterial({ color: KLEUR.navy, roughness: 0.35, metalness: 0.35 });
  const groen = new THREE.MeshStandardMaterial({ color: KLEUR.groen, roughness: 0.4, metalness: 0.2 });
  const zwart = new THREE.MeshStandardMaterial({ color: 0x1b1e21, roughness: 0.8 });
  const staal = new THREE.MeshStandardMaterial({ color: 0x9aa3aa, roughness: 0.3, metalness: 0.85 });
  const wit = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.5 });

  const schaduw = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const chassis = schaduw(new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.42, 2.5, 3, 0.1), navy)); chassis.position.set(0, 0.52, 0); lijf.add(chassis);
  const streep = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 2.3), groen); streep.position.set(0, 0.6, 0); lijf.add(streep);
  const neus = schaduw(new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.5, 0.8, 3, 0.14), navy)); neus.position.set(0, 0.86, -0.85); lijf.add(neus);
  const neusTop = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.06, 0.5, 2, 0.03), groen); neusTop.position.set(0, 1.12, -0.85); lijf.add(neusTop);
  // stoel
  const zit = schaduw(new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.16, 0.55, 2, 0.06), zwart)); zit.position.set(0, 0.92, -0.05); lijf.add(zit);
  const rug = schaduw(new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.62, 0.14, 2, 0.06), zwart)); rug.position.set(0, 1.25, 0.2); rug.rotation.x = -0.12; lijf.add(rug);
  // stuur
  const kolom = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55), staal); kolom.position.set(0, 1.28, -0.58); kolom.rotation.x = -0.5; lijf.add(kolom);
  const stuur = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 10, 28), zwart); stuur.position.set(0, 1.5, -0.46); stuur.rotation.x = -1.1; lijf.add(stuur);
  // beugel met zwaailamp
  const beugelGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.25);
  for (const x of [-0.6, 0.6]) { const b = new THREE.Mesh(beugelGeo, staal); b.position.set(x, 1.33, 0.32); lijf.add(b); }
  const boven = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.2), staal); boven.rotation.z = Math.PI / 2; boven.position.set(0, 1.95, 0.32); lijf.add(boven);
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xff8a1a, emissive: 0xff7a00, emissiveIntensity: 0.4, transparent: true, opacity: 0.9, roughness: 0.2 });
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.18, 16), lampMat); lamp.position.set(0, 2.06, 0.32); lijf.add(lamp);
  // koplampen
  const kopMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: 1.6 });
  for (const x of [-0.42, 0.42]) { const k = new THREE.Mesh(new THREE.CircleGeometry(0.09, 20), kopMat); k.position.set(x, 0.86, -1.256); k.rotation.y = Math.PI; lijf.add(k); }
  // bok met deuren achterop
  const bok = new THREE.Group(); bok.position.set(0, 0.73, 0.85); lijf.add(bok);
  const plaat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.95), staal); bok.add(plaat);
  const a1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.05, 0.05), staal); a1.position.set(0, 0.5, -0.02); bok.add(a1);
  for (let i = 0; i < 3; i++) {
    for (const s of [-1, 1]) {
      const d = schaduw(new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.0, 0.86), wit));
      d.position.set(s * (0.06 + i * 0.05), 0.53, 0); d.rotation.z = s * 0.09; bok.add(d);
      if (i === 2) { const kl = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.12), staal); kl.position.set(s * 0.18, 0.5, -0.26); bok.add(kl); }
    }
  }
  // wielen
  const wielen = [];
  const bandGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.24, 28); bandGeo.rotateZ(Math.PI / 2);
  const velgGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.25, 6); velgGeo.rotateZ(Math.PI / 2);
  for (const [x, z, voor] of [[-0.66, -0.82, 1], [0.66, -0.82, 1], [-0.66, 0.82, 0], [0.66, 0.82, 0]]) {
    const as = new THREE.Group(); as.position.set(x, 0.3, z); kar.add(as);
    const w = new THREE.Group(); as.add(w);
    w.add(schaduw(new THREE.Mesh(bandGeo, zwart)));
    w.add(new THREE.Mesh(velgGeo, staal));
    wielen.push({ as, w, voor });
  }
  // schaduwschijf onder de kar (zacht contact)
  kar.userData = { lijf, wielen, lamp, lampMat };
  return kar;
}

export class Besturing {
  constructor(kar) {
    this.kar = kar; this.v = 0; this.hoek = 0; this.stuur = 0; this.max = 9; this.dist = 0;
  }
  vooruit() { return new THREE.Vector3(-Math.sin(this.hoek), 0, -Math.cos(this.hoek)); }
  stap(dt, inv, botsen) {
    const gas = (inv.op ? 1 : 0) - (inv.neer ? 1 : 0);
    const draai = (inv.links ? 1 : 0) - (inv.rechts ? 1 : 0);
    const acc = 12, rem = 18, wrijving = 5;
    if (gas > 0) this.v += (this.v < 0 ? rem : acc) * dt;
    else if (gas < 0) this.v -= (this.v > 0 ? rem : acc * 0.7) * dt;
    else { const s = Math.sign(this.v); this.v -= s * wrijving * dt; if (Math.sign(this.v) !== s) this.v = 0; }
    this.v = Math.max(-4, Math.min(this.max * (inv.snel ? 1.5 : 1), this.v));
    this.stuur += (draai - this.stuur) * Math.min(1, dt * 8);
    const factor = Math.min(1, Math.abs(this.v) / 2.5) * Math.sign(this.v || 1);
    this.hoek += this.stuur * 1.9 * factor * dt * (this.v === 0 ? 0 : 1);
    // stilstaand een beetje draaien mag ook
    if (Math.abs(this.v) < 0.05 && draai) this.hoek += draai * 1.2 * dt;
    const f = this.vooruit();
    const p = this.kar.position;
    const nx = p.x + f.x * this.v * dt, nz = p.z + f.z * this.v * dt;
    const [rx, rz, geraakt] = botsen(nx, nz, p.x, p.z);
    if (geraakt) this.v *= 0.3;
    this.dist += Math.hypot(rx - p.x, rz - p.z) * Math.sign(this.v);
    p.x = rx; p.z = rz;
    this.kar.rotation.y = this.hoek;
    // animatie
    const { lijf, wielen, lamp, lampMat } = this.kar.userData;
    lijf.rotation.x += ((gas * 0.025 * Math.sign(this.v || 1)) - lijf.rotation.x) * Math.min(1, dt * 5);
    lijf.rotation.z += ((-this.stuur * Math.abs(this.v) / this.max * 0.05) - lijf.rotation.z) * Math.min(1, dt * 5);
    for (const w of wielen) { w.w.rotation.x = -this.dist / 0.3; if (w.voor) w.as.rotation.y = this.stuur * 0.45; }
    const t = performance.now() / 1000;
    lampMat.emissiveIntensity = Math.abs(this.v) > 0.2 ? 0.6 + 2.2 * Math.max(0, Math.sin(t * 9)) : 0.35;
    lamp.rotation.y = t * 4;
  }
}
