import * as THREE from 'three';
import { mat, M, boule, boite, toile, bois, tube, hasard, clamp } from './outils.js';
// ---------- le salon de Pépin (lumineux, pêche + menthe) ----------
export function salon() {
  const s = new THREE.Group();
  const sol = mat('#fff', { map: toile(1024, 1024, bois('#e2b27c', '#a86f3d', 7), [2, 2]), roughness: .6 });
  s.add(M(new THREE.PlaneGeometry(16, 12), sol, [0,0,1], [-Math.PI/2,0,0]));
  const mur = mat('#fff', { roughness: .95, map: toile(1024, 1024, (g, w, h) => {
    g.fillStyle = '#ffdcc2'; g.fillRect(0,0,w,h); const r = hasard(8);
    g.fillStyle = '#ffd1b3'; for (let i = 0; i < 8; i++) g.fillRect(i*w/4*.5*2, 0, w/8, h);
    for (let i = 0; i < 500; i++) { g.globalAlpha = .05; g.fillStyle = r()>.5 ? '#fff' : '#c98'; g.beginPath(); g.arc(r()*w, r()*h, 4+r()*30, 0, 7); g.fill(); }
  }, [3, 1.5]) });
  s.add(M(new THREE.PlaneGeometry(16, 8), mur, [0,4,-2.6]));
  s.add(M(boite(16,.95,.1,.02), mat('#7cc6b4', { roughness: .8 }), [0,.47,-2.55]), M(boite(16,.09,.17,.03), mat('#fff6e8'), [0,.97,-2.52]));
  for (let x = -7; x < 8; x += .8) s.add(M(boite(.58,.6,.04,.04), mat('#8bd1c0', { roughness: .8 }), [x,.47,-2.49]));
  // fenêtre ronde
  const ciel = toile(512, 512, (g, w, h) => { const d = g.createLinearGradient(0,0,0,h); d.addColorStop(0,'#5cb8f5'); d.addColorStop(1,'#cdf0ff'); g.fillStyle = d; g.fillRect(0,0,w,h);
    g.fillStyle = '#fff'; for (const [x,y,r] of [[120,170,42],[170,150,56],[225,172,40],[330,270,34],[372,252,46],[420,272,32]]) { g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }
    g.fillStyle = '#7ccf72'; g.beginPath(); g.ellipse(140, h+30, 260, 130, 0, 0, 7); g.fill(); g.fillStyle = '#5fbd68'; g.beginPath(); g.ellipse(430, h+40, 240, 120, 0, 0, 7); g.fill(); });
  const f = new THREE.Group(); f.position.set(1.35, 2.75, -2.55); s.add(f);
  f.add(M(new THREE.CircleGeometry(.82, 48), new THREE.MeshBasicMaterial({ map: ciel }), [0,0,.03]), M(new THREE.TorusGeometry(.84,.09,14,60), mat('#fff6e8'), [0,0,.05]));
  f.add(M(boite(.06,1.62,.05,.02), mat('#fff6e8'), [0,0,.06]), M(boite(1.62,.06,.05,.02), mat('#fff6e8'), [0,0,.06]));
  // étagère : livres, cactus, cadre
  const e = new THREE.Group(); e.position.set(-1.45, 2.25, -2.35); s.add(e); e.add(M(boite(1.7,.08,.4,.03), mat('#c98a52')));
  [['#ff6b57',.44],['#2a9d9a',.52],['#ffc526',.4],['#7a5cc9',.48],['#fff1d6',.42]].forEach(([c,h],i) => e.add(M(boite(.11,h,.28,.02), mat(c), [-.7+i*.13,.04+h/2,0], [0,0,i===4?-.16:0])));
  e.add(M(new THREE.CylinderGeometry(.12,.09,.17,24), mat('#ff8f6b'), [.42,.12,0]), M(boule, mat('#4fb56a'), [.42,.34,0], [0,0,0], [.12,.17,.12]), M(boule, mat('#ff9db0'), [.42,.51,0], [0,0,0], .04));
  const cadre = toile(256, 256, g => { g.fillStyle = '#d8f3ee'; g.fillRect(0,0,256,256); g.fillStyle = '#ffc526'; g.beginPath(); g.arc(128,120,58,0,7); g.fill(); g.fillStyle = '#4fb56a'; g.fillRect(0,196,256,60); });
  s.add(M(boite(.72,.72,.06,.03), mat('#c98a52'), [-1.6,3.45,-2.55]), M(new THREE.PlaneGeometry(.58,.58), mat('#fff', { map: cadre }), [-1.6,3.45,-2.505]));
  // canapé menthe
  const can = new THREE.Group(); can.position.set(.2,0,-1.75); s.add(can); const tis = mat('#ff9f7d', { roughness: .95 }), tis2 = mat('#ffb093', { roughness: .95 });
  can.add(M(boite(3.7,.5,1,.14), tis, [0,.4,0]), M(boite(3.7,.95,.32,.15), tis, [0,.8,-.42]), M(boite(.38,.8,1.02,.16), tis, [-1.85,.55,0]), M(boite(.38,.8,1.02,.16), tis, [1.85,.55,0]));
  for (const x of [-.82,.82]) can.add(M(boite(1.56,.24,.82,.1), tis2, [x,.7,.08]));
  can.add(M(boite(.56,.56,.18,.1), mat('#ffd76a', { roughness: .95 }), [-1.35,1.06,.02], [-.25,.2,.25]), M(boite(.52,.52,.18,.1), mat('#59b8a8', { roughness: .95 }), [1.32,1.05,.02], [-.25,-.2,-.2]));
  // tapis
  for (const [r, c, y] of [[2.1,'#59b8a8',.012],[1.75,'#fff1d6',.018],[1.4,'#ff9f7d',.024],[.95,'#fff1d6',.03]]) s.add(M(new THREE.CylinderGeometry(r,r,.02,60), mat(c, { roughness: 1 }), [0,y,.5]));
  return s;
}
export function table() {
  const g = new THREE.Group(), m = mat('#fff', { map: toile(1024, 512, bois('#d99a5b', '#8f5426', 3, 5)), roughness: .5 }), u = mat('#b87842');
  const top = M(boite(3.4,.1,1.5,.04), u, [0,.72,0]); g.add(top);
  g.add(M(new THREE.PlaneGeometry(3.32,1.42), m, [0,.772,0], [-Math.PI/2,0,0]));
  for (const x of [-1.5,1.5]) for (const z of [-.6,.6]) g.add(M(new THREE.CylinderGeometry(.06,.045,.7,16), u, [x,.35,z]));
  return g;
}
// ---------- la plante (pousse: 0 → 1 petite, → 2 fleur, jusqu'à 8 géante) ----------
export class Plante {
  constructor() {
    this.o = new THREE.Group(); const p = mat('#ff8f6b', { roughness: .7 });
    this.pot = new THREE.Group(); this.o.add(this.pot);
    this.pot.add(M(new THREE.LatheGeometry([[0,0],[.15,0],[.17,.02],[.215,.27],[.245,.28],[.245,.35],[.215,.36],[.2,.32]].map(a => new THREE.Vector2(...a)), 40), p), M(new THREE.CylinderGeometry(.205,.2,.02,32), mat('#6b4330', { roughness: 1 }), [0,.315,0]));
    this.fpot = {}; for (const n of ['dort','joie','peur']) this.fpot[n] = toile(256, 256, g => { g.strokeStyle = g.fillStyle = '#5a2530'; g.lineWidth = 11; g.lineCap = 'round'; const a = (x,y,r,s,e) => { g.beginPath(); g.arc(x,y,r,s,e); g.stroke(); };
      if (n==='dort') { a(75,110,18,.3,2.84); a(181,110,18,.3,2.84); a(128,140,11,.3,2.84); }
      if (n==='joie') { a(75,122,20,3.5,5.93); a(181,122,20,3.5,5.93); a(128,132,20,.2,2.94); }
      if (n==='peur') { for (const x of [75,181]) { g.beginPath(); g.arc(x,110,17,0,7); g.fill(); } g.beginPath(); g.arc(128,160,15,0,7); g.fill(); }
      g.globalAlpha=.5; g.fillStyle='#ff5d6c'; for (const x of [38,218]) { g.beginPath(); g.ellipse(x,146,20,12,0,0,7); g.fill(); } });
    const fg = new THREE.PlaneGeometry(1,1,12,8), P = fg.attributes.position; for (let i=0;i<P.count;i++) { const y=.15+P.getY(i)*.25, r=.172+(y-.02)*.17+.008, a=P.getX(i)*1.45; P.setXYZ(i,Math.sin(a)*r,y,Math.cos(a)*r); }
    this.face = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ transparent: true })); this.pot.add(this.face);
    this.vert = mat('#55bd5f'); this.vert2 = mat('#6fd071', { side: 2 });
    this.tige = new THREE.Mesh(new THREE.BufferGeometry(), this.vert); this.tige.castShadow = true; this.o.add(this.tige);
    this.feuilles = Array.from({ length: 10 }, () => { const f = new THREE.Group(); f.add(M(boule, this.vert2, [.5,0,0], [0,0,0], [.5,.05,.24])); this.o.add(f); return f; });
    this.fleur = new THREE.Group(); this.o.add(this.fleur); this.petales = [];
    for (let i=0;i<9;i++) { const q = new THREE.Group(); q.rotation.y = i*Math.PI*2/9; const pt = M(boule, mat(i%2 ? '#ff7db0' : '#ff97c1'), [.62,0,0], [0,0,0], [.5,.07,.27]); const h = new THREE.Group(); h.add(pt); q.add(h); this.fleur.add(q); this.petales.push(h); }
    this.fleur.add(M(boule, mat('#ffd23f', { roughness: .8 }), [0,.04,0], [0,0,0], [.33,.2,.33]));
  }
  pose({ pos=[0,.77,0], taille=.16, courbe=0, fleur=0, face='dort', epais, tremble=0, roule=0, facing=.9, echelle=1 }, t) {
    this.o.scale.setScalar(echelle);
    this.o.position.set(...pos); this.pot.rotation.z = roule + Math.sin(t*50)*tremble; this.face.material.map = this.fpot[face];
    const b = Math.sin(t*2.3)*.03*Math.min(taille,2) + courbe*Math.min(1, taille*1.7), r = epais ?? .016+.014*Math.min(taille,4), y0 = .31;
    const pts = [0,.33,.66,1].map((q,i) => new THREE.Vector3(Math.sin(q*3)*.05*Math.min(taille,3)+b*q*q, y0+taille*q*(1-Math.abs(courbe)*.18*q), .02*i));
    const c = new THREE.CatmullRomCurve3(pts); this.tige.geometry.dispose(); this.tige.geometry = new THREE.TubeGeometry(c, 40, r, 12);
    const n = Math.min(10, 2+Math.floor(taille*2.2));
    this.feuilles.forEach((f,i) => { f.visible = i<n; if (i>=n) return; const q = taille<.5 ? .96-i*.02 : .18+.66*i/Math.max(1,n-1); f.position.copy(c.getPoint(q)); const s = i%2?-1:1, L = taille<.5 ? .1+taille*.12 : .16+.11*Math.min(taille,5)*(1-.4*q); f.scale.setScalar(L); f.rotation.set(0, s>0 ? .35 : Math.PI-.35, .5+Math.sin(t*2.6+i)*.07); });
    const o = clamp(fleur), F = fleur*.2*(taille>2 ? 1+Math.min(taille-2,4)*.65 : 1);
    this.fleur.visible = fleur>.01; this.fleur.scale.setScalar(Math.max(.001,F)); this.fleur.position.copy(c.getPoint(1)); this.fleur.rotation.set(facing, 0, -b*.7);
    this.petales.forEach((h,i) => { h.rotation.z = 1.35*(1-o)+.12+Math.sin(t*3+i)*.03; });
    this.haut = this.fleur.position;
  }
}
// ---------- eau ----------
export const eauMat = () => new THREE.MeshPhysicalMaterial({ color: '#4fc3f0', roughness: .08, transparent: true, opacity: .8, clearcoat: 1 });
export class Gouttes { // gerbe d'éclaboussures : naissance t0, gravité, calculée à partir du temps (toujours identique)
  constructor(n, { seed=1, r=.035, m=eauMat() }={}) { this.n=n; this.m = new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,9), m, n); this.m.frustumCulled=false; this.m.castShadow=true; const h=hasard(seed); this.d=Array.from({length:n},()=>[h(),h(),h(),h(),h()]); this.r=r; this.o=this.m; }
  // f(i, rnd) → {p:[x,y,z], v:[..], t0}
  pose(t, f, sol=-9) { const M4=new THREE.Matrix4(), q=new THREE.Quaternion(); for (let i=0;i<this.n;i++) { const {p,v,t0=0}=f(i,this.d[i]); const a=t-t0; let y=p[1]+v[1]*a-4.9*a*a; let s=a<0?0:this.r*(.5+this.d[i][4]); if (y<sol) s=0; M4.compose(new THREE.Vector3(p[0]+v[0]*a,y,p[2]+v[2]*a), q, new THREE.Vector3(s,s*(1+Math.min(1.2,Math.abs(v[1]-9.8*a)*.12)),s)); this.m.setMatrixAt(i,M4);} this.m.instanceMatrix.needsUpdate=true; }
}
export class Jet { // filet d'eau entre deux points
  constructor() { this.o = new THREE.Mesh(new THREE.BufferGeometry(), eauMat()); }
  pose(t, a, b, r, debut=0, fin=1) { this.o.visible = r>.001 && fin>debut+.01; if (!this.o.visible) return; const pts=[]; for (let i=0;i<=14;i++) { const q=debut+(fin-debut)*i/14, x=a[0]+(b[0]-a[0])*Math.sqrt(q), z=a[2]+(b[2]-a[2])*Math.sqrt(q); pts.push(new THREE.Vector3(x+Math.sin(t*22+i)*.006, a[1]+(b[1]-a[1])*q, z)); }
    const c=new THREE.CatmullRomCurve3(pts); this.o.geometry.dispose(); const g=this.o.geometry=new THREE.TubeGeometry(c,28,r,10); const P=g.attributes.position; for (let i=0;i<P.count;i++) { const ring=Math.floor(i/11), w=1+.22*Math.sin(ring*1.1-t*26); const cc=c.getPoint(Math.min(1,ring/28)); P.setXYZ(i,cc.x+(P.getX(i)-cc.x)*w,P.getY(i),cc.z+(P.getZ(i)-cc.z)*w); } g.computeVertexNormals(); }
}
export class Mer { // grande nappe d'eau qui monte dans la pièce
  constructor() { this.g=new THREE.PlaneGeometry(16,9,90,56); this.g.rotateX(-Math.PI/2); this.base=this.g.attributes.position.array.slice();
    this.o=new THREE.Group(); const m=new THREE.MeshPhysicalMaterial({ color:'#35b4ea', roughness:.12, transparent:true, opacity:.84, clearcoat:.6 }); this.s=new THREE.Mesh(this.g,m); this.s.receiveShadow=true; this.o.add(this.s);
    const r=hasard(4); this.ec=Array.from({length:34},()=>{const e=M(new THREE.TorusGeometry(1,.09,6,28),new THREE.MeshBasicMaterial({color:'#e9fbff',transparent:true,opacity:.65}),[(r()-.5)*7,0,-2.2+r()*5],[-Math.PI/2,0,0]);e.castShadow=false;e.userData=r()*3;this.o.add(e);return e;}); }
  h(x,z,t,a) { return a*(Math.sin(x*1.7+t*2.6)*.5+Math.sin(z*2.3-t*2.1+x)*.35+Math.sin((x+z)*3.4+t*4)*.15); }
  pose(t,y,a=.08) { this.o.position.y=y; this.y=y; this.a=a; const P=this.g.attributes.position; for(let i=0;i<P.count;i++) P.setY(i,this.h(this.base[i*3],this.base[i*3+2],t,a)); P.needsUpdate=true; this.g.computeVertexNormals();
    for(const e of this.ec){const q=((t*.5+e.userData)%1.5)/1.5; e.scale.setScalar(.05+q*.32); e.material.opacity=.55*(1-q); e.position.y=this.h(e.position.x,e.position.z,t,a)+.02;} }
}
// ---------- accessoires ----------
export function pipette() { const g=new THREE.Group(); g.add(M(boule,mat('#ff6b57'),[0,.2,0],[0,0,0],[.065,.1,.065]),M(new THREE.CylinderGeometry(.035,.035,.2,16),new THREE.MeshPhysicalMaterial({color:'#dff6ff',transparent:true,opacity:.6,roughness:.1}),[0,.04,0]),M(new THREE.CylinderGeometry(.03,.008,.1,16),new THREE.MeshPhysicalMaterial({color:'#dff6ff',transparent:true,opacity:.6,roughness:.1}),[0,-.1,0]),M(new THREE.CylinderGeometry(.026,.026,.12,12),eauMat(),[0,.01,0])); return g; }
export function verre() { const g=new THREE.Group(); const v=new THREE.MeshPhysicalMaterial({color:'#e8f8ff',transparent:true,opacity:.3,roughness:.05,side:2,depthWrite:false}); g.add(M(new THREE.CylinderGeometry(.15,.12,.36,28,1,true),v),M(new THREE.CylinderGeometry(.12,.12,.02,28),v,[0,-.18,0]),M(new THREE.TorusGeometry(.15,.009,8,36),mat('#fff'),[0,.18,0],[Math.PI/2,0,0])); g.eau=M(new THREE.CylinderGeometry(.138,.115,.28,28),eauMat(),[0,-.03,0]); g.add(g.eau); return g; }
export function seau() { const g=new THREE.Group(), c=mat('#2a9d9a',{side:2}); g.add(M(new THREE.CylinderGeometry(.4,.29,.62,36,1,true),c),M(new THREE.CylinderGeometry(.29,.29,.03,36),c,[0,-.3,0]),M(new THREE.TorusGeometry(.4,.032,10,44),mat('#fff1d6'),[0,.31,0],[Math.PI/2,0,0]),M(new THREE.TorusGeometry(.355,.018,8,44),mat('#fff1d6'),[0,.05,0],[Math.PI/2,0,0])); g.eau=M(new THREE.CylinderGeometry(.385,.37,.03,36),eauMat(),[0,.22,0]); g.add(g.eau); return g; }
export function vanne() { // gros robinet mural
  const g=new THREE.Group(), t=mat('#5b8fd6',{roughness:.35}); g.add(M(new THREE.CylinderGeometry(.24,.24,2.6,28),t,[0,1.3,-.25]),M(new THREE.CylinderGeometry(.32,.32,.14,28),t,[0,.75,-.25]),M(new THREE.CylinderGeometry(.32,.32,.14,28),t,[0,2.05,-.25]),M(new THREE.CylinderGeometry(.09,.09,.4,18),mat('#fff1d6'),[0,1.4,.05],[Math.PI/2,0,0]));
  g.roue=new THREE.Group(); g.roue.position.set(0,1.4,.26); g.add(g.roue); const r=mat('#ff6b57',{roughness:.4}); g.roue.add(M(new THREE.TorusGeometry(.42,.06,14,48),r)); for(let i=0;i<3;i++) g.roue.add(M(boite(.82,.07,.05,.02),r,[0,0,0],[0,0,i*Math.PI/3])); g.roue.add(M(boule,mat('#fff1d6'),[0,0,.03],[0,0,0],[.1,.1,.06]));
  g.add(M(boite(1.02,.42,.05,.05),mat('#2a9d9a'),[0,2.42,.0]),M(new THREE.PlaneGeometry(.94,.34),mat('#fff',{map:toile(512,184,c=>{c.fillStyle='#fff1d6';c.fillRect(0,0,512,184);c.fillStyle='#2f86d8';for(let r=0;r<2;r++){c.beginPath();c.moveTo(60,70+r*55);for(let i=0;i<=20;i++)c.lineTo(60+i*19.6,70+r*55+Math.sin(i*1.25)*15);c.lineWidth=17;c.strokeStyle='#2f86d8';c.stroke();}})}),[0,2.42,.09])); return g; }
