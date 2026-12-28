// Nos deux personnages originaux : PÉPIN (jaune, gourmand et impatient) et PLOUF (bébé axolotl menthe, toujours zen).
import * as THREE from 'three';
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
    if (qui === 'pepin') {
      joues('#ff8f5a');
      ({
        neutre() { oeil(L); oeil(R); co(275, Y+112, 320, Y+128, 365, Y+112); },
        cligne() { co(L-34, Y, L, Y+18, L+34, Y); co(R-34, Y, R, Y+18, R+34, Y); co(275, Y+112, 320, Y+128, 365, Y+112); },
        joie() { oeil(L); oeil(R); bouche(72, 74); },
        rire() { co(L-38, Y+16, L, Y-44, L+38, Y+16); co(R-38, Y+16, R, Y-44, R+38, Y+16); bouche(86, 92); },
        fixe() { blanc(L, 50, 14, 24, 20); blanc(R, 50, -14, 24, 20); g.lineWidth = 13; co(300, Y+122, 320, Y+108, 340, Y+122); },
        surpris() { blanc(L, 58, 0, 0, 16); blanc(R, 58, 0, 0, 16); li(L-45, Y-98, L+30, Y-112); li(R-30, Y-112, R+45, Y-98); ov(320, Y+138, 30, 42, '#6b1f33'); g.beginPath(); g.ellipse(320, Y+138, 30, 42, 0, 0, 7); g.stroke(); },
        blase() { for (const x of [L, R]) { ov(x, Y+10, 44, 34, '#fff'); g.fillRect(x-58, Y-42, 116, 0); ov(x+16, Y+12, 17, 19); li(x-52, Y-14, x+52, Y-14); } li(L-52, Y-74, L+46, Y-62); li(R-46, Y-92, R+52, Y-104); li(272, Y+122, 330, Y+118, 366, Y+128); },
        etoiles() { etoile(L, Y, 66, '#fff3b0'); etoile(R, Y, 66, '#fff3b0'); bouche(80, 92); },
        coquin() { for (const [x, s] of [[L, 1], [R, -1]]) { ov(x, Y+12, 40, 30); ov(x+8, Y+8, 11, 11, '#fff'); li(x-54*s, Y-60, x+48*s, Y-20); } g.beginPath(); g.moveTo(250, Y+104); g.quadraticCurveTo(330, Y+168, 398, Y+84); g.stroke(); li(384, Y+76, 412, Y+90); },
        effort() { li(L-36, Y-30, L+30, Y, L-36, Y+30); li(R+36, Y-30, R-30, Y, R+36, Y+30); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(258, Y+92, 124, 44, 18); g.fill(); g.stroke(); g.lineWidth = 7; li(258, Y+114, 382, Y+114); for (const x of [289, 320, 351]) li(x, Y+92, x, Y+136); },
        panique() { blanc(L, 66, 8, 4, 11); blanc(R, 60, -8, -4, 11); li(L-50, Y-92, L+36, Y-124); li(R-36, Y-124, R+50, Y-92); bouche(94, 128, Y+84); },
        triste() { oeil(L, 26, 36); oeil(R, 26, 36); li(L-46, Y-54, L+36, Y-82); li(R-36, Y-82, R+46, Y-54); co(272, Y+134, 320, Y+92, 368, Y+134); },
      }[nom] || (() => { throw Error('Expression inconnue : ' + nom); }))();
    } else {
      joues('#ff9db0'); const m = () => { co(278, Y+66, 300, Y+92, 320, Y+68); co(320, Y+68, 340, Y+92, 362, Y+66); };
      ({
        zen() { co(L-36, Y-4, L, Y+24, L+36, Y-4); co(R-36, Y-4, R, Y+24, R+36, Y-4); m(); },
        yeux() { oeil(L, 34, 42); oeil(R, 34, 42); m(); },
        cote() { for (const x of [L, R]) { ov(x, Y, 38, 44); ov(x-16, Y-10, 14, 14, '#fff'); } li(294, Y+78, 346, Y+78); },
        content() { co(L-38, Y+16, L, Y-38, L+38, Y+16); co(R-38, Y+16, R, Y-38, R+38, Y+16); bouche(48, 52, Y+58); },
        coeurs() { coeur(L, Y, 48, '#ff4f75'); coeur(R, Y, 48, '#ff4f75'); bouche(46, 48, Y+62); },
      }[nom] || (() => { throw Error('Expression inconnue : ' + nom); }))();
    }
  });
}
// membre souple : tube entre deux points, qui se plie tout seul
class Membre {
  constructor(parent, m, r) { this.r = r; this.o = new THREE.Mesh(new THREE.BufferGeometry(), m); this.o.castShadow = true; parent.add(this.o); }
  trace(a, b, pli) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), C = A.clone().lerp(B, .5).add(new THREE.Vector3(...pli));
    this.o.geometry.dispose(); this.o.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, C, B), 16, this.r, 10);
  }
}
const _p = [[0,0],[.3,.02],[.46,.14],[.535,.36],[.52,.6],[.455,.85],[.42,1.05],[.415,1.22],[.37,1.42],[.25,1.57],[.11,1.65],[0,1.67]].map(p => new THREE.Vector2(...p));
const profil = new THREE.SplineCurve(_p).getPoints(90).map(p => new THREE.Vector2(Math.max(0, p.x), p.y));
const rayon = y => { for (let i = 1; i < profil.length; i++) if (profil[i].y >= y) { const a = profil[i-1], b = profil[i]; return a.x + (b.x-a.x)*clamp((y-a.y)/(b.y-a.y || 1)); } return 0; };

export class Pepin {
  constructor() {
    this.o = new THREE.Group(); this.c = new THREE.Group(); this.o.add(this.c);
    const jaune = this.jaune = mat('#ffbf1c', { roughness: .45 }), corail = mat('#ff6b57', { roughness: .8 }), vert = mat('#4fb56a', { side: 2 }), botte = mat('#2a9d9a');
    const corps = new THREE.Group(); corps.position.y = .2; this.c.add(corps); this.corps = corps;
    corps.add(M(new THREE.LatheGeometry(profil, 56), jaune));
    // salopette
    const bas = profil.filter(p => p.y <= .56).map(p => new THREE.Vector2(p.x+.014, p.y)); bas.push(new THREE.Vector2(rayon(.56)-.01, .565));
    corps.add(M(new THREE.LatheGeometry(bas, 56), corail));
    for (const s of [-1, 1]) {
      const pts = []; for (let i = 0; i <= 10; i++) { const y = .54+.26*i/10, a = s*(.42+.05*i/10), r = rayon(y)+.012; pts.push(new THREE.Vector3(Math.sin(a)*r, y, Math.cos(a)*r)); }
      corps.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .03, 8), corail));
      const a = s*.42, r = rayon(.54)+.03; corps.add(M(boule, mat('#fff1d6'), [Math.sin(a)*r, .52, Math.cos(a)*r], [0, a, 0], [.045,.045,.02]));
    }
    // visage collé sur la peau
    const g = new THREE.PlaneGeometry(1, 1, 26, 26), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getY(i), y = 1.13+v*.86, r = rayon(y)+.008, a = u*1.95; P.setXYZ(i, Math.sin(a)*r, y, Math.cos(a)*r); }
    this.face = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); corps.add(this.face);
    // pousse sur la tête
    this.pousse = new THREE.Group(); this.pousse.position.y = 1.64; corps.add(this.pousse);
    this.pousse.add(M(new THREE.CylinderGeometry(.018, .026, .16, 10), vert, [0,.07,0]));
    for (const s of [-1, 1]) this.pousse.add(M(boule, vert, [s*.12, .2, 0], [0, 0, s*.65], [.14,.035,.075]));
    this.bras = [new Membre(corps, jaune, .062), new Membre(corps, jaune, .062)];
    this.mains = [M(boule, jaune, [0,0,0], [0,0,0], [.125,.125,.115]), M(boule, jaune, [0,0,0], [0,0,0], [.125,.125,.115])];
    this.pouces = this.mains.map((m, i) => { const p = M(boule, jaune, [(i ? -1 : 1)*.7, .55, .3], [0,0,0], .42); m.add(p); corps.add(m); return p; });
    this.pieds = [-1, 1].map(s => { const p = M(boule, botte, [s*.2, .1, .05], [0,0,0], [.16,.12,.22]); this.c.add(p); return p; });
    this.tabouret = M(new THREE.CylinderGeometry(.36,.3,.34,32), mat('#b87842'), [0,-.17,0]); this.o.add(this.tabouret);
    this.pose({}, 0);
  }
  // p : pos, tourne, penche (avant), roule (côté), ecrase, face, g/d (mains, repère du corps), marche
  pose(p, t) {
    const { pos=[0,0,0], tourne=0, penche=0, roule=0, ecrase=1, face='neutre', g=[-.66,.42,.12], d=[.66,.42,.12], marche=0, pousse=0 } = p;
    this.o.position.set(...pos); this.o.rotation.set(0, tourne, 0);
    const res = 1 + Math.sin(t*4.2)*.008, e = ecrase*res;
    this.c.rotation.set(penche, 0, roule + Math.sin(t*2.1)*.012); this.c.scale.set(1/Math.sqrt(e), e, 1/Math.sqrt(e));
    const cligne = (t+.9) % 2.7 < .11 && ['neutre'].includes(face);
    this.face.material.map = visage('pepin', cligne ? 'cligne' : face);
    this.pousse.rotation.z = Math.sin(t*5)*.09 + pousse - roule*.8; this.pousse.rotation.x = -penche*.7;
    [g, d].forEach((h, i) => { const s = i ? 1 : -1; this.mains[i].position.set(...h); this.bras[i].trace([s*.42, .78, .04], h, [s*.14, -.05, -.02]); });
    this.tabouret && (this.tabouret.visible = pos[1] === HAUT);
    const m = Math.sin(t*14)*marche; this.corps.position.y = .2 + Math.abs(m)*.05;
    this.pieds.forEach((f, i) => { const s = i ? 1 : -1; f.position.set(s*.2, .1 + Math.max(0, s*m)*.14, .05 + s*m*.12); });
  }
  // attrape(0|1, [x,y,z]) : pose la main gauche/droite sur un point du décor
  attrape(i, p) { this.o.updateWorldMatrix(true, true); const v = this.corps.worldToLocal(new THREE.Vector3(...p)), s = i ? 1 : -1; this.mains[i].position.copy(v); this.bras[i].trace([s*.42, .78, .04], v.toArray(), [s*.14, -.05, .06]); }
}
export const HAUT = .34; // hauteur du tabouret derrière la table
export class Plouf {
  constructor() {
    this.o = new THREE.Group(); this.c = new THREE.Group(); this.o.add(this.c);
    const peau = mat('#8fded0', { roughness: .5 }), ventre = mat('#fff3de'), corail = mat('#ff7d8f', { roughness: .7 }), rose = mat('#ffb0b8', { side: 2 });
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
    for (let i = 0; i < 3; i++) this.tete.add(M(boule, mat('#6cc7b8'), [(i-1)*.11, .24+.315*Math.sqrt(1-((i-1)*.25)**2)-.006, .06-.03*Math.abs(i-1)], [0,0,0], [.03,.012,.03]));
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
