// 02 — LE PIMENT (plan test) : une bouchée, le silence, puis la vapeur
import * as THREE from 'three';
import { Pepin, Plouf } from '../../../src/duo/persos.js';
import { salon, table, verre } from '../../../src/duo/decors.js';
import { k, etape, clamp, hasard, mat, M, boule, boite, tube } from '../../../src/duo/outils.js';
const Y = .77, P = [.12, 0, -.74], JAUNE = new THREE.Color('#e9b52b'), ROUGE = new THREE.Color('#c8281a');
function piment() { const g = new THREE.Group(), r = mat('#b81f17', { roughness: .28 });
  const c = new THREE.CatmullRomCurve3([[0,0,0],[-.1,.015,0],[-.2,.0,0],[-.29,-.06,0]].map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(c, 30, .055, 14), A = geo.attributes.position; for (let i = 0; i < A.count; i++) { const q = Math.floor(i/15)/30, o = c.getPoint(q), f = q < .15 ? .75+q*1.6 : 1-.9*((q-.15)/.85)**1.6; A.setXYZ(i, o.x+(A.getX(i)-o.x)*f, o.y+(A.getY(i)-o.y)*f, A.getZ(i)*f); } geo.computeVertexNormals();
  g.add(M(geo, r), M(boule, mat('#4c7a3f'), [.012,0,0], [0,0,0], [.03,.05,.05]), tube([[.02,0,0],[.07,.015,0],[.11,.05,0]], .013, mat('#4c7a3f'))); return g; }
export default {
  titres: { fr: ['niveau 1','niveau 5','niveau 10'], en: ['level 1','level 5','level 10'], de: ['Stufe 1','Stufe 5','Stufe 10'] },
  musique: { volume: .26 },
  monte(sc) { const S = { a: new Pepin(), b: new Plouf(), pi: piment(), v: verre() }; sc.add(salon(), table(), S.a.o, S.b.o, S.pi, S.v);
    S.as = M(new THREE.CylinderGeometry(.24,.17,.035,40), mat('#e6e4df', { roughness: .3 }), [.1,Y+.02,.2]); sc.add(S.as);
    S.reste = [0,1].map(i => { const p = piment(); p.position.set(.2-i*.03,Y+.07+i*.05,.17+i*.07); p.rotation.set(0,.5+i*2.4,0); p.scale.setScalar(.8); sc.add(p); return p; });
    const h = hasard(7); S.fum = Array.from({ length: 44 }, (_, i) => { const m = M(boule, new THREE.MeshStandardMaterial({ color: '#f4f4f2', transparent: true, opacity: .5, roughness: 1, depthWrite: false })); m.castShadow = false; m.userData = { c: i%2 ? 1 : -1, t: h()*1.5, a: h(), b: h(), r: h() }; sc.add(m); return m; });
    return S; },
  plans: [
    { duree: 1.7, actif: 2, son: [[.02,'glisse',.4],[.5,'croque',1],[.95,'croque',.55,.85],[1.3,'croque',.45,.8]],
      cam: t => ({ pos: k(t, [[0,[-.05,1.75,3.9]],[1.7,[0,1.72,3.55],'lin']]), vise: [-.02,1.42,0] }),
      joue(t, S) { const mord = clamp((t-.5)/.05); const m = k(t, [[0,[.24,1.5,-.02]],[.42,[.3,1.59,-.26]],[.62,[.31,1.6,-.26]],[1.05,[.5,1.1,.05]]]);
        const mache = t>.62 ? Math.abs(Math.sin((t-.6)*9))*.02 : 0;
        S.a.pose({ pos: P, penche: k(t,[[0,.02],[.45,.09],[.75,.02]]), face: etape(t,[[0,'coquin'],[.42,'effort'],[.62,'neutre']]), tete: [mache*2,0,k(t,[[.4,0],[.52,-.12],[.8,0]])], g: [-.5,.36,.5] }, t);
        S.a.attrape(1, m); S.pi.position.set(m[0]-.07, m[1]+.02, m[2]+.13); S.pi.scale.setScalar(mord ? .62 : 1); S.pi.rotation.z = -.1;
        S.a.peau.color.copy(JAUNE); S.fum.forEach(f => f.visible = false); S.v.position.set(-.3,Y+.19,.42);
        S.b.pose({ pos: [-.58,Y,.05], tourne: .5, face: 'cote' }, t); } },
    { duree: 2.8, actif: 2, son: [[.3,'tic',.5],[.75,'tic',.5],[1.2,'grandir',.45,.8],[1.72,'vapeur',1],[1.75,'panique',1],[1.75,'pop',.8],[2.5,'chirp',.5]],
      cam: t => ({ pos: k(t, [[0,[.02,1.78,3.0]],[1.7,[.04,1.75,2.55],'lin'],[1.85,[.04,1.85,4.5],'out'],[2.8,[.04,1.85,4.3],'lin']]), vise: [.02,1.56,0], secousse: t>1.72 && t<2.4 ? .014 : 0 }),
      joue(t, S) { const q = k(t,[[.6,0],[1.7,1,'in']]), ex = clamp((t-1.72)/.12), vib = Math.sin(t*70)*.012*q;
        S.a.pose({ pos: [P[0]+vib,0,P[2]], ecrase: k(t,[[.8,1],[1.68,.94],[1.8,1.06,'out'],[2.4,1,'boing']]), face: etape(t,[[0,'neutre'],[.75,'blase'],[1.15,'fixe'],[1.72,'panique']]), tete: [k(t,[[1.2,0],[1.7,.12],[1.8,-.14],[2.8,-.05]]),0,0], g: k(t,[[0,[-.5,.36,.5]],[1.7,[-.5,.36,.5]],[1.85,[-.78,1.15,.3],'out']]), d: k(t,[[0,[.5,.4,.4]],[1.7,[.5,.4,.4]],[1.85,[.78,1.15,.3],'out']]) }, t);
        S.a.peau.color.copy(JAUNE).lerp(ROUGE, q*.92); S.a.bonnet.position.y = k(t,[[1.7,0],[1.88,.42,'out'],[2.25,.1,'in'],[2.4,.17],[2.55,.1]]); S.a.bonnet.rotation.z = k(t,[[1.7,0],[1.9,.22],[2.3,-.06]]);
        S.pi.visible = false; S.v.position.set(-.3,Y+.19,.42);
        S.fum.forEach(f => { const u = f.userData, a = t-1.72-u.t*.6; f.visible = a>0 && a<.75; if (!f.visible) return; const x = a/.75; f.position.set(P[0]+u.c*(.36+x*.75+u.a*.08), 1.68+x*(.12+u.b*.3), P[2]+.05+(u.a-.5)*.25); f.scale.setScalar(.03+x*(.1+u.r*.08)); f.material.opacity = .55*(1-x); });
        S.b.pose({ pos: [-.58,Y,.05], tourne: k(t,[[1.9,.5],[2.3,.1]]), face: etape(t,[[0,'cote'],[1.8,'yeux'],[2.4,'zen']]) }, t); } },
  ],
};
