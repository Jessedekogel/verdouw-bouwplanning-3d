import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { zetRenderer } from './teken.js';
import { bouwHal, botsers, HAL } from './wereld.js';
import { maakKar, Besturing } from './kar.js';
import { station1, station2, station3, station4, station5 } from './stations-a.js';
import { station6, station7, station8, station9, station10, station11 } from './stations-b.js';
import { Geluid } from './geluid.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const SNAP = params.has('snap'); // alleen om te testen: camera springt direct
if (SNAP) document.body.classList.add('snap');
const FOTO = params.has('foto'); // alleen voor beelden in het verslag: geen paneel, geen verschuiving
if (FOTO) document.body.classList.add('foto');

// ── renderer ──
const canvas = $('#scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: FOTO });
} catch (e) {
  $('#geenwebgl').hidden = false; throw e;
}
zetRenderer(renderer);
let pixelRatio = FOTO ? 2 : Math.min(window.devicePixelRatio || 1, 1.75);
renderer.setPixelRatio(pixelRatio);
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#d9dee2');
scene.fog = new THREE.Fog('#d9dee2', 45, 150);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.32;

const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.1, 400);
const hemi = new THREE.HemisphereLight(0xeef3fa, 0x5e5a52, 0.75); scene.add(hemi);
const zon = new THREE.DirectionalLight(0xfff1dc, 1.45);
zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048);
Object.assign(zon.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 });
zon.shadow.bias = -0.0004; zon.shadow.normalBias = 0.03;
scene.add(zon); scene.add(zon.target);

// ── nabewerking ──
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.28, 0.5, 1.05);
composer.addPass(bloom);
composer.addPass(new OutputPass());
let licht = params.has('licht');
function kwaliteit() { bloom.enabled = !licht; renderer.shadowMap.enabled = !licht; zon.castShadow = !licht; }
kwaliteit();

// ── wereld ──
bouwHal(scene);
const kar = maakKar(); scene.add(kar);
kar.position.set(0, 0, 6);
const rij = new Besturing(kar);
const stations = [station1, station2, station3, station4, station5, station6, station7, station8, station9, station10, station11].map((f) => f(scene));
const geluid = new Geluid();

// ── invoer ──
const inv = { op: false, neer: false, links: false, rechts: false, snel: false };
const TOETS = { ArrowUp: 'op', KeyW: 'op', ArrowDown: 'neer', KeyS: 'neer', ArrowLeft: 'links', KeyA: 'links', ArrowRight: 'rechts', KeyD: 'rechts' };
let modus = 'intro', actief = null;
const bezocht = new Set();

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = TOETS[e.code];
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (modus === 'intro') { if (e.code === 'Enter' || e.code === 'Space') start(); return; }
  if (modus === 'einde') { if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') sluitEinde(); return; }
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') inv.snel = true;
  if (modus === 'station') {
    if (e.repeat && !k) return;
    if (k) actief.toets(k, api);
    else if (e.code === 'Space' || e.code === 'Enter') actief.toets('actie', api);
    else if (e.code === 'Escape' || e.code === 'Backspace') verlaat();
    else if (e.code === 'KeyT') volgende();
    return;
  }
  if (k) inv[k] = true;
  if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && dichtbij) betreed(dichtbij);
  if (e.code === 'KeyT' && !e.repeat) volgende();
  if (e.code === 'KeyH') $('#hulp').classList.toggle('open');
});
addEventListener('keyup', (e) => { const k = TOETS[e.code]; if (k) inv[k] = false; if (e.code.startsWith('Shift')) inv.snel = false; });
addEventListener('blur', () => { for (const k in inv) inv[k] = false; });

// aanraakknoppen
const isTouch = matchMedia('(pointer: coarse)').matches;
if (isTouch) document.body.classList.add('touch');
document.querySelectorAll('[data-k]').forEach((b) => {
  const k = b.dataset.k;
  const aan = (e) => { e.preventDefault(); geluid.ontgrendel(); if (modus === 'station') { if (k === 'actie') actief.toets('actie', api); else if (k === 'terug') verlaat(); else actief.toets(k, api); } else if (modus === 'rijden') { if (k === 'actie') { if (dichtbij) betreed(dichtbij); } else if (k !== 'terug') inv[k] = true; } };
  const uit = () => { if (k in inv) inv[k] = false; };
  b.addEventListener('pointerdown', aan); b.addEventListener('pointerup', uit); b.addEventListener('pointerleave', uit); b.addEventListener('pointercancel', uit);
});

// ── API voor stations ──
const camDoel = { pos: new THREE.Vector3(), kijk: new THREE.Vector3(), snel: 3 };
const camKijk = new THREE.Vector3(); const camPos = new THREE.Vector3(0, 4.5, 15);
let toastTimer = 0;
const api = {
  bezocht, get actief() { return actief; }, get karPos() { return kar.position; },
  cam(pos, kijk, duur = 1.2) { camDoel.pos.copy(pos); camDoel.kijk.copy(kijk); camDoel.snel = 3.6 / duur; if (SNAP) { camPos.copy(pos); camKijk.copy(kijk); } },
  ververs() { if (actief) $('#paneel-inhoud').innerHTML = actief.paneel(); },
  toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('aan'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('aan'), 2600); },
  geluid(n) { geluid.speel(n); },
  naar(nr) { teleporteer(nr); },
  einde() { toonEinde(); },
};

function betreed(st) {
  modus = 'station'; actief = st; bezocht.add(st.nr); for (const k in inv) inv[k] = false;
  rij.v = 0;
  $('#paneel-nr').textContent = st.nr; $('#paneel-titel').textContent = st.titel;
  $('#paneel-knoppen').textContent = st.knoppen;
  $('#paneel').classList.add('open'); document.body.classList.add('in-station');
  st.start(api); api.ververs(); updateVoortgang(); geluid.speel('open');
  $('#prompt').classList.remove('aan');
}
function verlaat() {
  if (!actief) return; actief.stop?.(); actief = null; modus = 'rijden';
  $('#paneel').classList.remove('open'); document.body.classList.remove('in-station');
  if (bezocht.size === stations.length && !toonEinde.gezien) { toonEinde.gezien = true; setTimeout(toonEinde, 600); }
}
function teleporteer(nr) {
  const st = stations[nr - 1]; if (!st) return;
  if (actief) { actief.stop?.(); actief = null; $('#paneel').classList.remove('open'); }
  kar.position.set(st.zone.x, 0, st.zone.z);
  rij.hoek = st.zone.x > 2 ? -Math.PI / 2 : st.zone.x < -2 ? Math.PI / 2 : 0; kar.rotation.y = rij.hoek; rij.v = 0;
  modus = 'rijden'; betreed(st);
}
function volgende() {
  const huidig = actief ? actief.nr : (dichtbij ? dichtbij.nr : 0);
  const nietBezocht = stations.find((s) => s.nr > huidig && !bezocht.has(s.nr));
  teleporteer(nietBezocht ? nietBezocht.nr : (huidig % stations.length) + 1);
}

// ── botsing ──
const R = 0.95;
function vrij(x, z) {
  if (x < HAL.x0 + R || x > HAL.x1 - R || z > HAL.z0 - R || z < HAL.z1 + R) return false;
  for (const b of botsers) if (x > b.x0 - R && x < b.x1 + R && z > b.z0 - R && z < b.z1 + R) return false;
  return true;
}
function botsen(nx, nz, px, pz) {
  if (vrij(nx, nz)) return [nx, nz, false];
  if (vrij(nx, pz)) return [nx, pz, true];
  if (vrij(px, nz)) return [px, nz, true];
  return [px, pz, true];
}

// ── HUD ──
const lijst = $('#stations');
stations.forEach((s) => {
  const b = document.createElement('button'); b.className = 'stip'; b.textContent = s.nr; b.title = s.nr + '. ' + s.titel;
  b.addEventListener('click', () => { if (modus !== 'intro') teleporteer(s.nr); }); lijst.appendChild(b);
});
function updateVoortgang() {
  lijst.querySelectorAll('.stip').forEach((b, i) => { b.classList.toggle('bezocht', bezocht.has(i + 1)); b.classList.toggle('nu', actief && actief.nr === i + 1); });
  $('#teller').textContent = `${bezocht.size}/${stations.length}`;
}
const kaartC = $('#kaart'); const kctx = kaartC.getContext('2d');
function tekenKaart() {
  const w = kaartC.width, h = kaartC.height; const sx = (z) => (HAL.z0 - z) / (HAL.z0 - HAL.z1) * (w - 16) + 8; const sy = (x) => (x - HAL.x0) / (HAL.x1 - HAL.x0) * (h - 16) + 8;
  kctx.clearRect(0, 0, w, h);
  kctx.fillStyle = 'rgba(13,31,45,0.78)'; kctx.beginPath(); kctx.roundRect(0, 0, w, h, 10); kctx.fill();
  kctx.fillStyle = 'rgba(92,138,82,0.9)'; kctx.fillRect(sx(8), sy(-1.6), sx(-174) - sx(8), sy(1.6) - sy(-1.6));
  for (const s of stations) {
    kctx.fillStyle = bezocht.has(s.nr) ? '#4aae32' : '#ffffff'; kctx.beginPath(); kctx.arc(sx(s.zone.z), sy(s.zone.x), 7, 0, 7); kctx.fill();
    kctx.fillStyle = bezocht.has(s.nr) ? '#fff' : '#0d1f2d'; kctx.font = '700 9px system-ui, sans-serif'; kctx.textAlign = 'center'; kctx.textBaseline = 'middle'; kctx.fillText(s.nr, sx(s.zone.z), sy(s.zone.x) + 0.5);
  }
  const p = kar.position; kctx.save(); kctx.translate(sx(p.z), sy(p.x)); kctx.rotate(-rij.hoek + Math.PI);
  kctx.fillStyle = '#f5c518'; kctx.beginPath(); kctx.moveTo(-8, 0); kctx.lineTo(5, -5); kctx.lineTo(5, 5); kctx.closePath(); kctx.fill(); kctx.restore();
}

// ── intro en einde ──
function start() {
  modus = 'rijden'; $('#intro').classList.add('weg'); geluid.ontgrendel(); geluid.speel('open');
  setTimeout(() => $('#intro').hidden = true, 700);
  if (!params.has('station')) api.toast('Rij met de pijltjes naar de groene cirkel 1');
}
$('#startknop').addEventListener('click', start);
$('#geluidknop').addEventListener('click', () => { geluid.aan = !geluid.aan; $('#geluidknop').classList.toggle('uit', !geluid.aan); geluid.motor(0); });
$('#lichtknop').addEventListener('click', () => { licht = !licht; kwaliteit(); $('#lichtknop').classList.toggle('uit', licht); api.toast(licht ? 'Lichte weergave: geen schaduwen en gloed' : 'Volle weergave'); });
$('#hulpknop').addEventListener('click', () => $('#hulp').classList.toggle('open'));
function toonEinde() { modus = 'einde'; $('#einde').hidden = false; requestAnimationFrame(() => $('#einde').classList.add('aan')); }
function sluitEinde() { $('#einde').classList.remove('aan'); setTimeout(() => { $('#einde').hidden = true; }, 400); modus = actief ? 'station' : 'rijden'; }
$('#eindeSluit').addEventListener('click', sluitEinde);
toonEinde.gezien = false;

// ── lus ──
let dichtbij = null; const klok = new THREE.Clock();
 camera.position.copy(camPos); camKijk.set(0, 1.5, 0);
let fpsT = 0, fpsN = 0; const viewOff = [0, 0];
let tijd = 0;
function lus() {
  const dt = Math.min(0.05, klok.getDelta());
  stap(dt);
  teken(dt);
  requestAnimationFrame(lus);
}
function stap(dt) {
  tijd += dt; const t = tijd;
  if (modus === 'rijden') {
    rij.stap(dt, inv, botsen);
    geluid.motor(Math.abs(rij.v) / rij.max);
    // dichtbij een station?
    dichtbij = null;
    for (const s of stations) { if (Math.hypot(kar.position.x - s.zone.x, kar.position.z - s.zone.z) < 2.7) { dichtbij = s; break; } }
    const pr = $('#prompt');
    if (dichtbij) { pr.innerHTML = `<b>${dichtbij.nr}</b> ${dichtbij.titel} <span>${isTouch ? 'tik op ●' : 'druk op spatie'}</span>`; pr.classList.add('aan'); } else pr.classList.remove('aan');
    // achtervolgcamera
    const f = rij.vooruit();
    const doelPos = kar.position.clone().addScaledVector(f, -8.8).add(new THREE.Vector3(0, 4.6, 0));
    const doelKijk = kar.position.clone().addScaledVector(f, 4).add(new THREE.Vector3(0, 1.1, 0));
    camPos.lerp(doelPos, 1 - Math.exp(-dt * 4)); camKijk.lerp(doelKijk, 1 - Math.exp(-dt * 6));
  } else if (modus === 'station' || modus === 'einde') {
    geluid.motor(0);
    camPos.lerp(camDoel.pos, 1 - Math.exp(-dt * camDoel.snel)); camKijk.lerp(camDoel.kijk, 1 - Math.exp(-dt * camDoel.snel));
  } else {
    // intro: langzame vlucht
    camPos.set(Math.sin(t * 0.12) * 7, 5.5, 10 - Math.cos(t * 0.12) * 2); camKijk.set(0, 2.5, -14);
  }
  camera.position.copy(camPos); camera.lookAt(camKijk);
  // beeld opzij schuiven zodat het station naast het paneel valt
  const pan = $('#paneel').getBoundingClientRect();
  const doelOff = modus === 'station' && !FOTO ? (isTouch ? [0, pan.height / 2] : [(innerWidth - pan.left) / 2, 0]) : [0, 0];
  const vk = SNAP ? 1 : 1 - Math.exp(-dt * 5); viewOff[0] += (doelOff[0] - viewOff[0]) * vk; viewOff[1] += (doelOff[1] - viewOff[1]) * vk;
  if (Math.abs(viewOff[0]) + Math.abs(viewOff[1]) > 0.5) camera.setViewOffset(innerWidth, innerHeight, viewOff[0], viewOff[1], innerWidth, innerHeight); else camera.clearViewOffset();
  kar.visible = modus !== 'station';
  zon.position.set(kar.position.x + 8, 24, kar.position.z + 6); zon.target.position.set(kar.position.x, 0, kar.position.z - 3);
  if (modus === 'station' && actief) { zon.position.set(camKijk.x + 8, 24, camKijk.z + 6); zon.target.position.copy(camKijk); }
  for (const s of stations) {
    s.update(dt, t, api);
    const r = s.ring.userData.ring; r.material.emissiveIntensity = bezocht.has(s.nr) ? 0.5 : 1.0 + 0.8 * Math.sin(t * 3 + s.nr);
    r.material.color.set(bezocht.has(s.nr) ? '#8fbf84' : '#4aae32');
  }
}
function teken(dt) {
  if (licht) renderer.render(scene, camera); else composer.render();
  tekenKaart();
  // automatisch lichter als het schokt (alleen als het tabblad zichtbaar is)
  if (document.visibilityState === 'visible') {
    fpsT += dt; fpsN++;
    if (fpsT > 4) { const fps = fpsN / fpsT; if (fps < 24 && pixelRatio > 1 && !FOTO) { pixelRatio = Math.max(1, pixelRatio - 0.5); renderer.setPixelRatio(pixelRatio); composer.setPixelRatio(pixelRatio); } fpsT = 0; fpsN = 0; }
  }
}
const zetFov = () => { camera.fov = innerWidth / innerHeight < 0.8 ? 66 : 52; };
zetFov(); camera.updateProjectionMatrix();
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; zetFov(); camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); });
updateVoortgang();
$('#laden').hidden = true;
lus();
if (params.has('station')) { start(); teleporteer(parseInt(params.get('station'), 10)); }
// testhulp: tijd vooruitspoelen
window.__wereld = { scene, camera, stations, kar, teleporteer, api, spoel(sec) { for (let i = 0; i < sec * 30; i++) stap(1 / 30); teken(0); },
  async foto(naam, poort = 8769) { teken(0); const url = renderer.domElement.toDataURL('image/jpeg', 0.93); const blob = await (await fetch(url)).blob(); const r = await fetch(`http://127.0.0.1:${poort}/ontvang/${naam}`, { method: 'POST', body: blob }); return r.text(); } };
