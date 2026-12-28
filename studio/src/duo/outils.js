import * as THREE from 'three';
// ---------- animation ----------
const E = {
  io: x => x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x+2, 3)/2,
  out: x => 1 - Math.pow(1-x, 3),
  in: x => x*x*x,
  lin: x => x,
  back: x => 1 + 2.7*Math.pow(x-1,3) + 1.7*Math.pow(x-1,2),
  boing: x => x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2,-9*x)*Math.sin((x*8-.75)*(2*Math.PI)/3)+1,
};
// k(t, [[temps, valeur, courbe?], ...]) : valeur = nombre ou liste de nombres
export function k(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i], [t0, v0] = keys[i-1];
    if (t <= t1) {
      const x = E[e || 'io']((t-t0)/Math.max(1e-6, t1-t0));
      return Array.isArray(v0) ? v0.map((a, j) => a + (v1[j]-a)*x) : v0 + (v1-v0)*x;
    }
  }
  return keys[keys.length-1][1];
}
// etape(t, [[0,'joie'],[1.2,'surpris']]) : change d'un coup (expressions)
export const etape = (t, keys) => { let r = keys[0][1]; for (const [a, v] of keys) if (t >= a) r = v; return r; };
export const clamp = (x, a=0, b=1) => Math.min(b, Math.max(a, x));
export function hasard(seed) { let a = seed*2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a>>>15, 1|a); x = x + Math.imul(x ^ x>>>7, 61|x) ^ x; return ((x ^ x>>>14)>>>0)/4294967296; }; }
// ---------- matières ----------
export const mat = (color, o={}) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: 0, ...o });
export function toile(w, h, dessin, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
}
export function bois(base, veine, planches=1, seed=3) {
  return (g, w, h) => {
    const r = hasard(seed); const ph = h/planches;
    for (let p = 0; p < planches; p++) {
      g.save(); g.beginPath(); g.rect(0, p*ph, w, ph); g.clip();
      g.fillStyle = base; g.fillRect(0, p*ph, w, ph);
      g.fillStyle = `rgba(255,255,255,${r()*.13})`; g.fillRect(0, p*ph, w, ph);
      g.strokeStyle = veine;
      for (let i = 0; i < 26; i++) {
        const y = p*ph + r()*ph, a = r()*9, f = 1+r()*2, d = r()*6; g.globalAlpha = .1+r()*.3; g.lineWidth = 1+r()*3;
        g.beginPath(); for (let x = 0; x <= w; x += 16) { const yy = y + Math.sin(x/w*Math.PI*2*Math.round(f)+d)*a; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke();
      }
      g.globalAlpha = .35; g.fillStyle = veine; if (planches > 1) g.fillRect(0, p*ph, w, 3);
      g.restore();
    }
  };
}
export const M = (geo, m, pos=[0,0,0], rot=[0,0,0], sc=1) => {
  const o = new THREE.Mesh(geo, m); o.position.set(...pos); o.rotation.set(...rot);
  Array.isArray(sc) ? o.scale.set(...sc) : o.scale.setScalar(sc); o.castShadow = o.receiveShadow = true; return o;
};
export const boule = new THREE.SphereGeometry(1, 40, 28);
export function boite(w, h, d, r=.05) { // boîte aux bords ronds
  const s = new THREE.Shape(), x = w/2-r, y = h/2-r;
  s.absarc(x, y, r, 0, Math.PI/2); s.absarc(-x, y, r, Math.PI/2, Math.PI); s.absarc(-x, -y, r, Math.PI, 1.5*Math.PI); s.absarc(x, -y, r, 1.5*Math.PI, 2*Math.PI);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d-2*r*.6), bevelEnabled: true, bevelSize: 0, bevelThickness: r*.6, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(d/2-r*.6)); return g;
}
export function tube(pts, r, m, seg=28) {
  return M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 12), m);
}
