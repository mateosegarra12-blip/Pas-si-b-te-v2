import * as THREE from 'three';
import { mat, M, boule, boite, toile, bois, tube, hasard, clamp } from './outils.js';
// ---------- le salon (style jeu vidéo : gros volumes simples, vraies textures) ----------
const crepi = (base, n=2600, seed=8) => (g, w, h) => { g.fillStyle = base; g.fillRect(0,0,w,h); const r = hasard(seed);
  for (let i = 0; i < n; i++) { g.globalAlpha = .035+r()*.05; g.fillStyle = r()>.5 ? '#fff' : '#8d8173'; const x=r()*w,y=r()*h; g.beginPath(); g.ellipse(x,y,3+r()*46,2+r()*22,r()*3,0,7); g.fill(); }
  g.globalAlpha = .12; g.strokeStyle = '#7d7265'; for (let i=0;i<40;i++) { g.beginPath(); let x=r()*w,y=r()*h; g.moveTo(x,y); for (let k=0;k<5;k++) { x+=(r()-.5)*50; y+=(r()-.5)*50; g.lineTo(x,y); } g.stroke(); } };
export function salon() {
  const s = new THREE.Group();
  s.add(M(new THREE.PlaneGeometry(16, 12), mat('#fff', { map: toile(1024, 1024, bois('#a89684', '#5c4a3b', 8), [2, 2]), roughness: .55 }), [0,0,1], [-Math.PI/2,0,0]));
  s.add(M(new THREE.PlaneGeometry(16, 8), mat('#fff', { roughness: .95, map: toile(1024, 1024, crepi('#c9c8c5'), [3, 1.5]) }), [0,4,-2.6]));
  s.add(M(boite(16,.2,.08,.02), mat('#fbf6ee'), [0,.1,-2.55]));
  // fenêtre rectangulaire + rideaux
  const ciel = toile(512, 512, (g, w, h) => { const d = g.createLinearGradient(0,0,0,h); d.addColorStop(0,'#3f9ff0'); d.addColorStop(1,'#bfe6ff'); g.fillStyle = d; g.fillRect(0,0,w,h);
const r = hasard(21); for (const [cx,cy,l] of [[130,150,150],[370,240,170],[300,90,90]]) for (let i=0;i<90;i++) { g.globalAlpha=.09; g.fillStyle='#fff'; g.beginPath(); const u=(r()-.5)*2; g.ellipse(cx+u*l*.6,cy-r()*46*(1-u*u),16+r()*34,10+r()*17,0,0,7); g.fill(); }
    g.globalAlpha=1; for (let i=0;i<16;i++) { const x=i*34-8,b=70+r()*130; g.fillStyle=['#8c98a3','#9ba6af','#7e8b97'][i%3]; g.fillRect(x,h-b,40,b); g.fillStyle='rgba(60,75,92,.45)'; for (let k=0;k<b/14-1;k++) g.fillRect(x+5,h-b+7+k*14,30,6); } });
  const f = new THREE.Group(); f.position.set(1.35, 2.65, -2.55); s.add(f); const cad = mat('#6b5344');
  f.add(M(new THREE.PlaneGeometry(1.7,1.9), new THREE.MeshBasicMaterial({ map: ciel }), [0,0,.02]));
  for (const x of [-.87,0,.87]) f.add(M(boite(x ? .1 : .06,2,.1,.02), cad, [x,0,.04]));
  for (const y of [-.97,.15,.97]) f.add(M(boite(1.84,y===.15 ? .06 : .1,.1,.02), cad, [0,y,.04]));
  f.add(M(new THREE.CylinderGeometry(.03,.03,2.9,12), mat('#3d342e'), [0,1.16,.18], [0,0,Math.PI/2]));
  for (const x of [-1.12,1.12]) for (let i=0;i<4;i++) f.add(M(boite(.12,2.35,.09,.04), mat('#4b4f57', { roughness: .95 }), [x+(i-1.5)*.115,-.04,.14+(i%2)*.04]));
  // étagère
  const e = new THREE.Group(); e.position.set(-1.45, 2.3, -2.35); s.add(e); e.add(M(boite(1.7,.08,.4,.02), mat('#fff', { map: toile(512,128,bois('#8a5c3a','#4c2e1a',1,2)) })));
  [['#6b2c28',.44],['#2f4246',.52],['#a48a4a',.4],['#33343c',.48],['#cfc8ba',.42]].forEach(([c,h],i) => e.add(M(boite(.11,h,.28,.01), mat(c), [-.7+i*.13,.04+h/2,0], [0,0,i===4?-.16:0])));
  e.add(M(boite(.2,.17,.2,.02), mat('#6b5a4c'), [.42,.125,0]), M(boite(.15,.34,.15,.03), mat('#4f6b45'), [.42,.36,0]), M(boite(.1,.14,.1,.02), mat('#4f6b45'), [.54,.42,0]));
  // canapé en gros blocs
  const can = new THREE.Group(); can.position.set(.2,0,-1.75); s.add(can); const tx = c => mat('#fff', { roughness: 1, map: toile(256,256,crepi(c,700,3)) }), a = tx('#77706a'), b = tx('#8a827b');
  can.add(M(boite(3.9,.42,1.05,.07), a, [0,.36,0]), M(boite(3.9,1.0,.34,.08), a, [0,.85,-.42]), M(boite(.42,.85,1.08,.08), a, [-1.95,.56,0]), M(boite(.42,.85,1.08,.08), a, [1.95,.56,0]));
  for (const x of [-.87,.87]) can.add(M(boite(1.68,.24,.86,.07), b, [x,.68,.08]));
  const cous = toile(128,128,g => { g.fillStyle='#4d5a4a'; g.fillRect(0,0,128,128); g.fillStyle='#5f6e5b'; for (let y=0;y<128;y+=32) for (let x=0;x<128;x+=32) if ((x+y)/32%2) g.fillRect(x,y,32,32); }, [2,2]);
  can.add(M(boite(.56,.56,.18,.07), mat('#fff', { map: cous }), [-1.35,1.05,.02], [-.25,.2,.2]), M(boite(.52,.52,.18,.07), mat('#7a2f2b', { roughness: 1 }), [1.32,1.02,.02], [-.25,-.2,-.15]));
  // tapis à carreaux
  s.add(M(boite(4.4,.03,2.9,.01), mat('#55565a', { roughness: 1 }), [0,.012,.6]));
  s.add(M(new THREE.PlaneGeometry(4.2,2.7), mat('#fff', { roughness: 1, map: toile(512,512,(g,w,h) => { g.fillStyle='#6a6c70'; g.fillRect(0,0,w,h); const r=hasard(6); for (let y=0;y<4;y++) for (let x=0;x<4;x++) if ((x+y)%2) { g.fillStyle='#74767a'; g.fillRect(x*w/4,y*h/4,w/4,h/4); } for (let i=0;i<9000;i++) { g.globalAlpha=.13; g.fillStyle=r()>.5?'#fff':'#000'; g.fillRect(r()*w,r()*h,2,5); } }, [2,1.3]) }), [0,.032,.6], [-Math.PI/2,0,0]));
  return s;
}
export function table() {
  const g = new THREE.Group(), m = mat('#fff', { map: toile(1024, 512, bois('#8f6a48', '#4a2f1b', 3, 5)), roughness: .5 }), u = mat('#6b472b');
  const top = M(boite(3.4,.1,1.5,.04), u, [0,.72,0]); g.add(top);
  g.add(M(new THREE.PlaneGeometry(3.32,1.42), m, [0,.772,0], [-Math.PI/2,0,0]));
  for (const x of [-1.5,1.5]) for (const z of [-.6,.6]) g.add(M(new THREE.CylinderGeometry(.06,.045,.7,16), u, [x,.35,z]));
  return g;
}
// ---------- la plante (pousse: 0 → 1 petite, → 2 fleur, jusqu'à 8 géante) ----------
export class Plante {
  constructor() {
    this.o = new THREE.Group(); const p = mat('#6f7072', { roughness: .9 });
    this.pot = new THREE.Group(); this.o.add(this.pot);
    this.pot.add(M(new THREE.LatheGeometry([[0,0],[.15,0],[.17,.02],[.215,.27],[.245,.28],[.245,.35],[.215,.36],[.2,.32]].map(a => new THREE.Vector2(...a)), 40), p), M(new THREE.CylinderGeometry(.205,.2,.02,32), mat('#6b4330', { roughness: 1 }), [0,.315,0]));
    this.fpot = {}; for (const n of ['dort','joie','peur']) this.fpot[n] = toile(256, 256, g => { g.strokeStyle = g.fillStyle = '#5a2530'; g.lineWidth = 11; g.lineCap = 'round'; const a = (x,y,r,s,e) => { g.beginPath(); g.arc(x,y,r,s,e); g.stroke(); };
      if (n==='dort') { a(75,110,18,.3,2.84); a(181,110,18,.3,2.84); a(128,140,11,.3,2.84); }
      if (n==='joie') { a(75,122,20,3.5,5.93); a(181,122,20,3.5,5.93); a(128,132,20,.2,2.94); }
      if (n==='peur') { for (const x of [75,181]) { g.beginPath(); g.arc(x,110,17,0,7); g.fill(); } g.beginPath(); g.arc(128,160,15,0,7); g.fill(); }
      g.globalAlpha=.5; g.fillStyle='#ff5d6c'; for (const x of [38,218]) { g.beginPath(); g.ellipse(x,146,20,12,0,0,7); g.fill(); } });
    const fg = new THREE.PlaneGeometry(1,1,12,8), P = fg.attributes.position; for (let i=0;i<P.count;i++) { const y=.15+P.getY(i)*.25, r=.172+(y-.02)*.17+.008, a=P.getX(i)*1.45; P.setXYZ(i,Math.sin(a)*r,y,Math.cos(a)*r); }
    this.face = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ transparent: true })); this.face.visible = false; this.pot.add(this.face);
    this.vert = mat('#4c7a3f'); this.vert2 = mat('#5b8c48', { side: 2 });
    this.tige = new THREE.Mesh(new THREE.BufferGeometry(), this.vert); this.tige.castShadow = true; this.o.add(this.tige);
    this.feuilles = Array.from({ length: 10 }, () => { const f = new THREE.Group(); f.add(M(boule, this.vert2, [.5,0,0], [0,0,0], [.5,.05,.24])); this.o.add(f); return f; });
    this.fleur = new THREE.Group(); this.o.add(this.fleur); this.petales = [];
    for (let i=0;i<9;i++) { const q = new THREE.Group(); q.rotation.y = i*Math.PI*2/9; const pt = M(boule, mat(i%2 ? '#e9e4da' : '#f6f2ea'), [.62,0,0], [0,0,0], [.5,.07,.27]); const h = new THREE.Group(); h.add(pt); q.add(h); this.fleur.add(q); this.petales.push(h); }
    this.fleur.add(M(boule, mat('#c98f1e', { roughness: .9 }), [0,.04,0], [0,0,0], [.33,.2,.33]));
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
export const eauMat = () => new THREE.MeshPhysicalMaterial({ color: '#9cc9da', roughness: .08, transparent: true, opacity: .8, clearcoat: 1 });
export class Gouttes { // gerbe d'éclaboussures : naissance t0, gravité, calculée à partir du temps (toujours identique)
  constructor(n, { seed=1, r=.035, m=eauMat() }={}) { this.n=n; this.m = new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,9), m, n); this.m.frustumCulled=false; this.m.castShadow=true; const h=hasard(seed); this.d=Array.from({length:n},()=>[h(),h(),h(),h(),h()]); this.r=r; this.o=this.m; }
  // f(i, rnd) → {p:[x,y,z], v:[..], t0}
  pose(t, f, sol=-9) { const M4=new THREE.Matrix4(), q=new THREE.Quaternion(); for (let i=0;i<this.n;i++) { const {p,v,t0=0}=f(i,this.d[i]); const a=t-t0; let y=p[1]+v[1]*a-4.9*a*a; let s=a<0?0:this.r*(.5+this.d[i][4]); if (y<sol) s=0; M4.compose(new THREE.Vector3(p[0]+v[0]*a,y,p[2]+v[2]*a), q, new THREE.Vector3(s,s*(1+Math.min(1.2,Math.abs(v[1]-9.8*a)*.12)),s)); this.m.setMatrixAt(i,M4);} this.m.instanceMatrix.needsUpdate=true; }
}
export class Jet { // filet d'eau entre deux points
  constructor() { this.o = new THREE.Mesh(new THREE.BufferGeometry(), eauMat()); }
  pose(t, a, b, r, debut=0, fin=1) { this.o.visible = r>.001 && fin>debut+.01; if (!this.o.visible) return; const pts=[]; for (let i=0;i<=14;i++) { const q=debut+(fin-debut)*i/14, x=a[0]+(b[0]-a[0])*Math.sqrt(q), z=a[2]+(b[2]-a[2])*Math.sqrt(q); pts.push(new THREE.Vector3(x+Math.sin(t*22+i)*.006, a[1]+(b[1]-a[1])*q, z)); }
    const c=new THREE.CatmullRomCurve3(pts); this.o.geometry.dispose(); const g=this.o.geometry=new THREE.TubeGeometry(c,28,r,10); const P=g.attributes.position; for (let i=0;i<P.count;i++) { const ring=Math.floor(i/11), w=1+(r>.1?.07:.22)*Math.sin(ring*(r>.1?.6:1.1)-t*26); const cc=c.getPoint(Math.min(1,ring/28)); P.setXYZ(i,cc.x+(P.getX(i)-cc.x)*w,P.getY(i),cc.z+(P.getZ(i)-cc.z)*w); } g.computeVertexNormals(); }
}
export class Mer { // grande nappe d'eau qui monte dans la pièce
  constructor() { this.g=new THREE.PlaneGeometry(16,9,90,56); this.g.rotateX(-Math.PI/2); this.base=this.g.attributes.position.array.slice();
    this.o=new THREE.Group(); const m=new THREE.MeshPhysicalMaterial({ color:'#4d93ad', roughness:.12, transparent:true, opacity:.84, clearcoat:.6 }); this.s=new THREE.Mesh(this.g,m); this.s.receiveShadow=true; this.o.add(this.s);
    const r=hasard(4); this.ec=Array.from({length:34},()=>{const e=M(new THREE.TorusGeometry(1,.09,6,28),new THREE.MeshBasicMaterial({color:'#e9fbff',transparent:true,opacity:.65}),[(r()-.5)*7,0,-2.2+r()*5],[-Math.PI/2,0,0]);e.castShadow=false;e.userData=r()*3;this.o.add(e);return e;}); }
  h(x,z,t,a) { return a*(Math.sin(x*1.7+t*2.6)*.5+Math.sin(z*2.3-t*2.1+x)*.35+Math.sin((x+z)*3.4+t*4)*.15); }
  pose(t,y,a=.08) { this.o.position.y=y; this.y=y; this.a=a; const P=this.g.attributes.position; for(let i=0;i<P.count;i++) P.setY(i,this.h(this.base[i*3],this.base[i*3+2],t,a)); P.needsUpdate=true; this.g.computeVertexNormals();
    for(const e of this.ec){const q=((t*.5+e.userData)%1.5)/1.5; e.scale.setScalar(.05+q*.32); e.material.opacity=.55*(1-q); e.position.y=this.h(e.position.x,e.position.z,t,a)+.02;} }
}
// ---------- accessoires ----------
export function pipette() { const g=new THREE.Group(); g.add(M(boule,mat('#ff6b57'),[0,.2,0],[0,0,0],[.065,.1,.065]),M(new THREE.CylinderGeometry(.035,.035,.2,16),new THREE.MeshPhysicalMaterial({color:'#dff6ff',transparent:true,opacity:.6,roughness:.1}),[0,.04,0]),M(new THREE.CylinderGeometry(.03,.008,.1,16),new THREE.MeshPhysicalMaterial({color:'#dff6ff',transparent:true,opacity:.6,roughness:.1}),[0,-.1,0]),M(new THREE.CylinderGeometry(.026,.026,.12,12),eauMat(),[0,.01,0])); return g; }
export function verre() { const g=new THREE.Group(); const v=new THREE.MeshPhysicalMaterial({color:'#e8f8ff',transparent:true,opacity:.3,roughness:.05,side:2,depthWrite:false}); g.add(M(new THREE.CylinderGeometry(.15,.12,.36,28,1,true),v),M(new THREE.CylinderGeometry(.12,.12,.02,28),v,[0,-.18,0]),M(new THREE.TorusGeometry(.15,.009,8,36),mat('#fff'),[0,.18,0],[Math.PI/2,0,0])); g.eau=M(new THREE.CylinderGeometry(.138,.115,.28,28),eauMat(),[0,-.03,0]); g.add(g.eau); return g; }
export function seau() { const g=new THREE.Group(), c=mat('#a3a8ad',{side:2,metalness:.55,roughness:.38}); g.add(M(new THREE.CylinderGeometry(.4,.29,.62,36,1,true),c),M(new THREE.CylinderGeometry(.29,.29,.03,36),c,[0,-.3,0]),M(new THREE.TorusGeometry(.4,.032,10,44),mat('#fff1d6'),[0,.31,0],[Math.PI/2,0,0]),M(new THREE.TorusGeometry(.355,.018,8,44),mat('#fff1d6'),[0,.05,0],[Math.PI/2,0,0])); g.eau=M(new THREE.CylinderGeometry(.385,.37,.03,36),eauMat(),[0,.22,0]); g.add(g.eau); return g; }
export function vanne() { // gros robinet mural
  const g=new THREE.Group(), t=mat('#8b9299',{metalness:.6,roughness:.4}); g.add(M(new THREE.CylinderGeometry(.24,.24,2.6,28),t,[0,1.3,-.25]),M(new THREE.CylinderGeometry(.32,.32,.14,28),t,[0,.75,-.25]),M(new THREE.CylinderGeometry(.32,.32,.14,28),t,[0,2.05,-.25]),M(new THREE.CylinderGeometry(.09,.09,.4,18),mat('#fff1d6'),[0,1.4,.05],[Math.PI/2,0,0]));
  g.roue=new THREE.Group(); g.roue.position.set(0,1.4,.26); g.add(g.roue); const r=mat('#a8322a',{roughness:.45}); g.roue.add(M(new THREE.TorusGeometry(.42,.06,14,48),r)); for(let i=0;i<3;i++) g.roue.add(M(boite(.82,.07,.05,.02),r,[0,0,0],[0,0,i*Math.PI/3])); g.roue.add(M(boule,mat('#fff1d6'),[0,0,.03],[0,0,0],[.1,.1,.06]));
  g.add(M(boite(1.02,.42,.05,.05),mat('#3a3d44'),[0,2.42,.0]),M(new THREE.PlaneGeometry(.94,.34),mat('#fff',{map:toile(512,184,c=>{c.fillStyle='#fff1d6';c.fillRect(0,0,512,184);c.fillStyle='#2f86d8';for(let r=0;r<2;r++){c.beginPath();c.moveTo(60,70+r*55);for(let i=0;i<=20;i++)c.lineTo(60+i*19.6,70+r*55+Math.sin(i*1.25)*15);c.lineWidth=17;c.strokeStyle='#2f86d8';c.stroke();}})}),[0,2.42,.09])); return g; }
