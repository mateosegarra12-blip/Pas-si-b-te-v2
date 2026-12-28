// Moteur « Pépin & Plouf » : joue une histoire (jobs/duo/<nom>/histoire.js) image par image dans le navigateur.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import histoire from 'histoire';
import { k } from './outils.js';
const W = 1080, H = 1920;
let R, cam, plans, soleil;
window.infos = () => ({ plans: histoire.plans.map(p => ({ duree: p.duree, son: p.son || [], actif: p.actif })), titres: histoire.titres, musique: histoire.musique });
window.init = (ech=1) => {
  R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W*ech, H*ech); document.body.append(R.domElement);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping;
  cam = new THREE.PerspectiveCamera(38, W/H, .1, 60);
  const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
  const lumieres = sc => {
    sc.environment = env; sc.environmentIntensity = .42; sc.background = new THREE.Color('#e3dacd');
    sc.add(new THREE.HemisphereLight('#ffffff', '#b9a48e', 1.0));
    soleil = new THREE.DirectionalLight('#fff0d8', 1.75); soleil.position.set(-3.2, 6.2, 5); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.radius = 5; soleil.shadow.bias = -.0004; soleil.shadow.normalBias = .02;
    Object.assign(soleil.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4, far: 18 }); sc.add(soleil);
  };
  let d = 0; plans = histoire.plans.map(p => { const o = { p, d0: d }; d += p.duree; return o; });
  window.prepare = o => { if (o.sc) return; o.sc = new THREE.Scene(); lumieres(o.sc); o.S = histoire.monte(o.sc, o.p) ; };
  return d;
};
window.rendu = (t, q=.93) => {
  const o = plans.findLast(a => t >= a.d0 - 1e-6), u = t - o.d0; prepare(o);
  o.p.joue(u, o.S, k);
  const c = o.p.cam(u, k); cam.position.set(...c.pos); cam.fov = c.fov || 38; cam.updateProjectionMatrix();
  // légère respiration de caméra + secousse
  const s = c.secousse || 0; cam.position.x += Math.sin(t*1.3)*.012 + Math.sin(t*61)*s; cam.position.y += Math.sin(t*1.7)*.01 + Math.cos(t*53)*s;
  cam.lookAt(...c.vise); cam.rotateZ(c.roule || 0);
  R.render(o.sc, cam); return q ? R.domElement.toDataURL('image/jpeg', q) : null;
};
