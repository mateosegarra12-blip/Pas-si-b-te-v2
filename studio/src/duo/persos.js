// Nos deux personnages originaux : PÉPIN (jaune, gourmand et impatient) et PLOUF (bébé axolotl menthe, toujours zen).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, M, boule, toile, k, clamp } from './outils.js';
const NOIR = '#2b1d2e';

// ---------- visages dessinés ----------
const cache = {};
function visage(qui, nom) {
  const id = qui + nom; if (cache[id]) return cache[id];
  return cache[id] = toile(640, 640, g => {
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = NOIR; g.lineWidth = 15;
    const L = 205, R = 435, Y = 250;
    const ov = (x, y, a, b=a, c=NOIR) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); g.fillStyle = NOIR; };
    const li = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i+1]); g.stroke(); };
    const co = (x0,y0,cx,cy,x1,y1) => { g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo(cx,cy,x1,y1); g.stroke(); };
    const oeil = (x, a=30, b=44) => { ov(x, Y, a, b); ov(x+9, Y-17, a*.36, a*.36, '#fff'); ov(x-9, Y+16, a*.18, a*.18, '#fff'); };
    const blanc = (x, r, px, py, pr) => { ov(x, Y, r+7, r+7); ov(x, Y, r, r, '#fff'); ov(x+px, Y+py, pr); };
    const joues = c => { g.globalAlpha = .55; ov(L-58, Y+92, 44, 27, c); ov(R+58, Y+92, 44, 27, c); g.globalAlpha = 1; };
    const bouche = (w, h, y=Y+95, langue=true) => { g.save(); g.beginPath(); g.moveTo(320-w, y); g.quadraticCurveTo(320, y-10, 320+w, y); g.bezierCurveTo(320+w, y+h*1.3, 320-w, y+h*1.3, 320-w, y); g.closePath(); g.fillStyle = '#6b1f33'; g.fill(); g.clip(); if (langue) ov(320, y+h*1.02, w*.62, h*.42, '#ff7f8a'); g.restore(); g.beginPath(); g.moveTo(320-w, y); g.quadraticCurveTo(320, y-10, 320+w, y); g.bezierCurveTo(320+w, y+h*1.3, 320-w, y+h*1.3, 320-w, y); g.closePath(); g.stroke(); };
    const etoile = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2+i*Math.PI/5, q = i%2 ? r*.48 : r; g.lineTo(x+Math.cos(a)*q, y+Math.sin(a)*q); } g.closePath(); g.fill(); g.lineWidth = 8; g.stroke(); g.lineWidth = 15; };
    const coeur = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y+r); g.bezierCurveTo(x-r*1.7, y-r*.2, x-r*.7, y-r*1.2, x, y-r*.4); g.bezierCurveTo(x+r*.7, y-r*1.2, x+r*1.7, y-r*.2, x, y+r); g.fill(); };
    // sourcils épais = signature de Pépin ; yeux mi-clos, jamais de joues roses ni de reflets
    const sou = (a, b, c, d) => { g.lineWidth = 26; g.lineCap = 'butt'; li(L-50, a, L+44, b); li(R-44, c, R+50, d); g.lineCap = 'round'; g.lineWidth = 12; };
    const mi = (dx=0, haut=.45) => { for (const x of [L, R]) { g.save(); g.beginPath(); g.rect(x-60, Y-34+68*haut, 120, 90); g.clip(); ov(x, Y, 40, 34, '#fff'); g.lineWidth = 8; g.beginPath(); g.ellipse(x, Y, 40, 34, 0, 0, 7); g.stroke(); ov(x+dx, Y+6, 15, 17); g.restore(); g.lineWidth = 12; li(x-44, Y-34+68*haut, x+44, Y-34+68*haut); } };
    if (qui === 'pepin') {
      ({
        neutre() { sou(Y-62, Y-62, Y-62, Y-62); mi(0, .3); li(282, Y+112, 358, Y+112); },
        cligne() { sou(Y-58, Y-58, Y-58, Y-58); li(L-40, Y+8, L+40, Y+8); li(R-40, Y+8, R+40, Y+8); li(282, Y+112, 358, Y+112); },
        joie() { sou(Y-70, Y-78, Y-78, Y-70); mi(0, .18); co(262, Y+100, 330, Y+146, 392, Y+88); },
        rire() { sou(Y-84, Y-66, Y-66, Y-84); li(L-38, Y+4, L+38, Y+4); li(R-38, Y+4, R+38, Y+4); bouche(78, 66, Y+88, false); },
        fixe() { sou(Y-84, Y-84, Y-84, Y-84); blanc(L, 38, 6, 16, 11); blanc(R, 38, -6, 16, 11); li(296, Y+116, 344, Y+116); },
        surpris() { sou(Y-104, Y-108, Y-108, Y-104); blanc(L, 44, 0, 0, 9); blanc(R, 44, 0, 0, 9); g.strokeRect(296, Y+104, 48, 34); },
        blase() { sou(Y-40, Y-40, Y-58, Y-66); mi(16, .5); li(272, Y+118, 336, Y+118, 372, Y+108); },
        etoiles() { sou(Y-96, Y-104, Y-104, Y-96); blanc(L, 42, 0, 4, 22); blanc(R, 42, 0, 4, 22); co(256, Y+98, 320, Y+140, 384, Y+98); },
        coquin() { sou(Y-66, Y-34, Y-34, Y-66); mi(-12, .42); co(272, Y+114, 350, Y+128, 396, Y+84); },
        effort() { sou(Y-54, Y-18, Y-18, Y-54); li(L-38, Y+10, L+38, Y+10); li(R-38, Y+10, R+38, Y+10); g.fillStyle = '#fff'; g.fillRect(262, Y+92, 116, 38); g.strokeRect(262, Y+92, 116, 38); g.lineWidth = 6; li(262, Y+111, 378, Y+111); for (const x of [291, 320, 349]) li(x, Y+92, x, Y+130); },
        panique() { sou(Y-96, Y-116, Y-116, Y-96); blanc(L, 48, 6, 2, 7); blanc(R, 42, -6, -2, 7); bouche(80, 96, Y+84, false); },
        triste() { sou(Y-46, Y-72, Y-72, Y-46); mi(0, .4); co(274, Y+126, 320, Y+100, 366, Y+126); },
      }[nom] || (() => { throw Error('Expression inconnue : ' + nom); }))();
    } else {
      const plat = () => { g.lineWidth = 10; li(292, Y+74, 348, Y+74); g.lineWidth = 12; };
      ({
        zen() { li(L-34, Y, L+34, Y); li(R-34, Y, R+34, Y); plat(); },
        yeux() { ov(L, Y, 21, 26); ov(R, Y, 21, 26); plat(); },
        cote() { ov(L, Y, 34, 30, '#fff'); ov(R, Y, 34, 30, '#fff'); ov(L+16, Y+3, 15, 19); ov(R+16, Y+3, 15, 19); g.lineWidth = 15; li(L-38, Y-16, L+38, Y-16); li(R-38, Y-16, R+38, Y-16); plat(); },
        content() { li(L-34, Y, L+34, Y); li(R-34, Y, R+34, Y); co(286, Y+66, 324, Y+88, 358, Y+62); },
        coeurs() { ov(L, Y, 21, 26); ov(R, Y, 21, 26); co(286, Y+66, 324, Y+88, 358, Y+62); },
      }[nom] || (() => { throw Error('Expression inconnue : ' + nom); }))();
    }
  });
}
// ---------- avatar en blocs ----------
const bloc = (w, h, d, m, pos, r=.05) => M(new RoundedBoxGeometry(w, h, d, 5, r), m, pos);
// gros bras carré qui se plie : section carrée aux bords ronds balayée de l'épaule à la main
class Bras {
  constructor(parent, manche, peau) { this.o = [manche, peau].map(m => { const x = new THREE.Mesh(new THREE.BufferGeometry(), m); x.castShadow = x.receiveShadow = true; parent.add(x); return x; }); }
  trace(a, b, cote) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = B.clone().sub(A), d = Math.max(.12, D.length()), L = .8; D.normalize();
    const plie = Math.sqrt(Math.max(0, L*L - Math.min(d, L)**2))*.62;
    const pole = new THREE.Vector3(cote*.8, -.55, -.35); pole.addScaledVector(D, -pole.dot(D)).normalize();
    const C = A.clone().lerp(B, .5).addScaledVector(pole, plie), cb = new THREE.QuadraticBezierCurve3(A, C, B);
    const T0 = cb.getTangent(1), fin = B.clone().addScaledVector(T0, .1), N = 26, K = 20, e = .135, pts = [];
    const c2 = q => q < .9 ? cb.getPoint(q/.9) : B.clone().lerp(fin, (q-.9)/.1), tg = q => cb.getTangent(Math.min(1, q/.9));
    const faire = (g, q0, q1, k, bouts) => {
      const P = [], I = [];
      for (let n = 0; n <= N; n++) {
        const x = n/N, q = q0+(q1-q0)*x, c = c2(q), t = tg(q), u = new THREE.Vector3(0, 0, 1).addScaledVector(t, -t.z); if (u.lengthSq() < .02) u.set(0, 1, 0).addScaledVector(t, -t.y); u.normalize(); const v = t.clone().cross(u);
        let r = e*k; if (bouts) { const z = Math.min(1, (1-x)*N/3); r *= .72+.28*Math.sqrt(1-(1-z)**2); }
        for (let m = 0; m < K; m++) { const an = m/K*2*Math.PI, co = Math.cos(an), si = Math.sin(an), f = 1/Math.pow(Math.abs(co)**7+Math.abs(si)**7, 1/7); P.push(c.x+(u.x*co+v.x*si)*r*f, c.y+(u.y*co+v.y*si)*r*f, c.z+(u.z*co+v.z*si)*r*f); }
      }
      for (let n = 0; n < N; n++) for (let m = 0; m < K; m++) { const a = n*K+m, b = n*K+(m+1)%K; I.push(a, b, a+K, b, b+K, a+K); }
      for (const n of [0, N]) { const c = c2(n ? q1 : q0), z = P.length/3; P.push(c.x, c.y, c.z); for (let m = 0; m < K; m++) { const a = n*K+m, b = n*K+(m+1)%K; n ? I.push(a, b, z) : I.push(b, a, z); } }
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
    };
    [[0, .56, 1.07, false], [.5, 1, 1, true]].forEach((z, n) => { this.o[n].geometry.dispose(); this.o[n].geometry = faire(new THREE.BufferGeometry(), ...z); });
  }
}
export class Pepin {
  constructor() {
    this.o = new THREE.Group(); this.c = new THREE.Group(); this.o.add(this.c);
    const tissu = (c, n=900) => mat('#fff', { roughness: .95, map: toile(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0,0,w,h); for (let i = 0; i < n*4; i++) { const r = Math.abs(Math.sin(i*12.9898)*43758.5453)%1, q = Math.abs(Math.sin(i*78.233)*12543.123)%1; g.fillStyle = i%2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.09)'; g.fillRect(r*w, q*h, 2, 5); } }) });
    const jaune = this.peau = mat('#e9b52b', { roughness: .5 }), pull = tissu('#3a3d44'), pull2 = tissu('#2b2d33'), pant = tissu('#5f6d80'), blanc = mat('#d9d6d0'), bonnet = tissu('#7a2f2b');
    // jambes : bloc pantalon + basket
    this.jambes = [-1, 1].map(s => { const j = new THREE.Group(); j.position.set(s*.2, .74, 0); j.add(bloc(.375, .62, .39, pant, [0,-.29,0]), bloc(.39, .17, .44, blanc, [0,-.655,.025]), bloc(.395, .05, .45, pull, [0,-.72,.025], .02)); this.c.add(j); return j; });
    const corps = this.corps = new THREE.Group(); this.c.add(corps);
    corps.add(bloc(.8, .72, .42, pull, [0,.53,0], .06), bloc(.82, .09, .44, pull2, [0,.2,0], .035), bloc(.42, .2, .03, pull2, [0,.38,.21], .014));
    corps.add(bloc(.6, .2, .2, pull2, [0,.86,-.2], .09));                       // capuche
    for (const s of [-1, 1]) corps.add(M(new THREE.CapsuleGeometry(.013, .15, 4, 8), blanc, [s*.085, .74, .222]));
    this.tete = new THREE.Group(); this.tete.position.y = .89; corps.add(this.tete);
    this.tete.add(bloc(.64, .58, .56, jaune, [0,.3,0], .1));
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(.74, .74), new THREE.MeshBasicMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); this.face.position.set(0, .235, .2835); this.tete.add(this.face);
    this.pousse = new THREE.Group(); this.pousse.position.y = .58; this.tete.add(this.pousse);
    this.pousse.visible = false;
    this.bonnet = new THREE.Group(); this.bonnet.add(bloc(.68, .2, .6, bonnet, [0,.55,0], .08), bloc(.7, .1, .62, bonnet, [0,.47,0], .035)); this.tete.add(this.bonnet);
    this.bras = [new Bras(corps, pull, jaune), new Bras(corps, pull, jaune)];
    this.pose({}, 0);
  }
  // p : pos, tourne, penche (avant), roule (côté), ecrase, face, g/d (mains, repère du corps), marche, tete [x,y,z], assis
  pose(p, t) {
    const { pos=[0,0,0], tourne=0, penche=0, roule=0, ecrase=1, face='neutre', g=[-.62,.12,.12], d=[.62,.12,.12], marche=0, pousse=0, tete=[0,0,0], assis=0 } = p;
    this.o.position.set(...pos); this.o.rotation.set(0, tourne, 0);
    const e = ecrase*(1 + Math.sin(t*4.2)*.006);
    this.c.rotation.set(penche, 0, roule*.8 + Math.sin(t*2.1)*.01); this.c.scale.set(1/Math.sqrt(e), e, 1/Math.sqrt(e));
    this.tete.rotation.set(tete[0] + penche*.35 + Math.sin(t*2.6)*.015, tete[1] + Math.sin(t*1.1)*.04, tete[2] + roule*.9 + Math.sin(t*1.7)*.02);
    const cligne = (t+.9) % 2.7 < .11 && face === 'neutre';
    this.face.material.map = visage('pepin', cligne ? 'cligne' : face);
    this.pousse.rotation.z = Math.sin(t*5)*.09 + pousse - roule*.8; this.pousse.rotation.x = -penche*.7;
    const m = Math.sin(t*14)*marche; this.corps.position.y = .54 - assis*.55 + Math.abs(m)*.03;
    [g, d].forEach((h, i) => this.bras[i].trace([(i ? 1 : -1)*.5, .74, 0], h, i ? 1 : -1));
    this.jambes.forEach((j, i) => { const s = i ? 1 : -1; j.position.y = .74 - assis*.55; j.rotation.set(-assis*1.45 + s*m*.5, assis*s*.16, 0); });
  }
  // attrape(0|1, [x,y,z]) : pose la main gauche/droite sur un point du décor
  attrape(i, p) { this.o.updateWorldMatrix(true, true); const v = this.corps.worldToLocal(new THREE.Vector3(...p)), s = i ? 1 : -1; this.bras[i].trace([s*.5, .74, 0], v.toArray(), s); }
}
export const HAUT = 0; // debout derrière la table
export class Plouf {
  constructor() {
    this.o = new THREE.Group(); this.c = new THREE.Group(); this.o.add(this.c);
    const peau = mat('#7d9a98', { roughness: .6 }), ventre = mat('#c9c6ba'), corail = mat('#8f4a50', { roughness: .8 }), rose = mat('#a8686c', { side: 2 });
    this.corps = new THREE.Group(); this.c.add(this.corps);
    this.corps.add(M(boule, peau, [0,.27,0], [0,0,0], [.27,.29,.24]), M(boule, ventre, [0,.26,.055], [0,0,0], [.2,.22,.2]));
    this.pattes = [-1, 1].map(s => { const p = M(boule, peau, [s*.25,.33,.12], [0,0,s*.7], [.055,.12,.055]); this.corps.add(p); return p; });
    for (const s of [-1, 1]) this.corps.add(M(boule, peau, [s*.15,.05,.1], [0,0,0], [.1,.055,.13]));
    this.queue = new THREE.Group(); this.queue.position.set(0,.16,-.17); this.corps.add(this.queue);
    this.queue.add(M(boule, peau, [0,.05,-.2], [.25,0,0], [.075,.1,.28]), M(boule, rose, [0,.11,-.27], [.25,0,0], [.016,.17,.3]));
    this.tete = new THREE.Group(); this.tete.position.y = .5; this.corps.add(this.tete);
    const D = [.43,.33,.34]; this.tete.add(M(boule, peau, [0,.24,0], [0,0,0], D));
    this.branchies = [];
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const b = new THREE.Group(); b.position.set(s*.36, .27+(i-1)*.12+.03, -.05); b.userData = { s, i, base: s*(-1.55 + (i-1)*.5) };
      b.add(M(new THREE.CapsuleGeometry(.038, .2, 6, 12), corail, [0,.13,0]));
      for (let j = 0; j < 4; j++) for (const q of [-1, 1]) b.add(M(boule, corail, [q*.05,.09+j*.05,0], [0,0,-q*.9], [.022,.052,.022]));
      this.tete.add(b); this.branchies.push(b);
    }
    for (let i = 0; i < 3; i++) this.tete.add(M(boule, mat('#667f7d'), [(i-1)*.11, .24+.315*Math.sqrt(1-((i-1)*.25)**2)-.006, .06-.03*Math.abs(i-1)], [0,0,0], [.03,.012,.03]));
    const g = new THREE.PlaneGeometry(1, 1, 26, 26), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i)*.74, y = P.getY(i)*.56; const z = Math.sqrt(Math.max(0, 1-(x/D[0])**2-(y/D[1])**2)); P.setXYZ(i, x, y+.235, z*D[2]+.007); }
    this.face = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); this.tete.add(this.face);
  }
  pose(p, t) {
    const { pos=[0,0,0], tourne=0, penche=0, roule=0, ecrase=1, face='zen', tete=[0,0,0], nage=0, echelle=.66 } = p;
    this.o.position.set(...pos); this.o.rotation.set(0, tourne, 0); this.o.scale.setScalar(echelle);
    const e = ecrase*(1+Math.sin(t*3)*.014); this.c.scale.set(1/Math.sqrt(e), e, 1/Math.sqrt(e)); this.c.rotation.set(penche, 0, roule);
    this.tete.rotation.set(tete[0] + Math.sin(t*2)*.02, tete[1], tete[2] + Math.sin(t*1.5)*.035);
    this.face.material.map = visage('plouf', face);
    for (const b of this.branchies) b.rotation.z = b.userData.base*.72 + Math.sin(t*3.2+b.userData.i*.9)*.09;
    this.queue.rotation.y = Math.sin(t*(3+nage*6))*(.25+nage*.35);
    this.pattes.forEach((q, i) => { q.rotation.z = (i ? .7 : -.7)*(1+nage*.8) + Math.sin(t*(2+nage*9)+i*3)*(.08+nage*.5); });
  }
}
