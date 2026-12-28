// 02 — LE PIMENT : LEVEL 1 / LEVEL 5 / LEVEL 10 — Pépin crache du feu, Plouf y grille sa guimauve puis finit les piments
import * as THREE from 'three';
import { Pepin, Plouf } from '../../../src/duo/persos.js';
import { salon, table, verre, eauMat } from '../../../src/duo/decors.js';
import { k, etape, clamp, hasard, mat, M, boule, boite, tube } from '../../../src/duo/outils.js';
const Y = .77, P = [.12, 0, -.74], JAUNE = new THREE.Color('#e9b52b'), ROUGE = new THREE.Color('#c8281a');
function piment(c0='#b81f17') { const g = new THREE.Group(), r = mat(c0, { roughness: .28 });
  const c = new THREE.CatmullRomCurve3([[0,0,0],[-.1,.015,0],[-.2,.0,0],[-.29,-.06,0]].map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(c, 30, .055, 14), A = geo.attributes.position; for (let i = 0; i < A.count; i++) { const q = Math.floor(i/15)/30, o = c.getPoint(q), f = q < .15 ? .75+q*1.6 : 1-.9*((q-.15)/.85)**1.6; A.setXYZ(i, o.x+(A.getX(i)-o.x)*f, o.y+(A.getY(i)-o.y)*f, A.getZ(i)*f); } geo.computeVertexNormals();
  g.add(M(geo, r), M(boule, mat('#4c7a3f'), [.012,0,0], [0,0,0], [.03,.05,.05]), tube([[.02,0,0],[.07,.015,0],[.11,.05,0]], .013, mat('#4c7a3f'))); return g; }
const VERT = '#5c9a2e', ORANGE = '#e0761a', COIN = [-.58, Y, .05];
// vapeur : ears = oreilles, haut = sommet du crâne ; t0 = départ, dur = durée d'émission
function vapeur(S, t, t0, dur, force=1, base=P) { S.fum.forEach(f => { const u = f.userData, a = t-t0-u.t/1.5*dur; f.visible = a > 0 && a < .75; if (!f.visible) return; const x = a/.75;
  f.position.set(base[0]+(u.c ? u.c*(.36+x*.75*force+u.a*.08) : (u.a-.5)*(.2+x*.5)), u.c ? 1.68+x*(.12+u.b*.3) : 2.02+x*(.4+u.b*.35)*force, base[2]+.05+(u.a-.5)*.25); f.scale.setScalar((.03+x*(.1+u.r*.08))*(.6+.4*force)); f.material.opacity = .55*(1-x); }); }
// flammes qui sortent de la bouche, dans l'axe de la tête
class Feu { constructor() { const h = hasard(31); this.o = new THREE.Group(); this.p = Array.from({ length: 110 }, () => { const m = new THREE.Mesh(boule, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.userData = [h(),h(),h(),h()]; this.o.add(m); return m; }); this.l = new THREE.PointLight('#ff8a2a', 0, 5); this.o.add(this.l); }
  pose(t, S, t0, t1) { S.a.o.updateWorldMatrix(true, true); const o = S.a.tete.localToWorld(new THREE.Vector3(0,.12,.3)), d = S.a.tete.localToWorld(new THREE.Vector3(0,.12,1.3)).sub(o).normalize(); const A = new THREE.Color('#fff3b0'), B = new THREE.Color('#ffa51f'), C = new THREE.Color('#e8431a');
    for (const m of this.p) { const [a,b,c,e] = m.userData, V = .55, n = Math.floor(t/V+a), q = t/V+a-n, ne = (n-a)*V; m.visible = ne >= t0 && ne < t1; if (!m.visible) continue;
      m.position.copy(o).addScaledVector(d, q*(1.7+e*.35)); m.position.y += (b-.5)*.42*q+q*q*.16; m.position.z += (c-.5)*.42*q; m.scale.setScalar(.045+q*(.13+e*.09)); m.material.color.copy(A).lerp(B, clamp(q*2.6)).lerp(C, clamp(q*1.9-.8)); m.material.opacity = .9*(1-q**3); }
    this.l.position.copy(o).addScaledVector(d,.7); this.l.position.z += .5; this.l.intensity = t>t0 && t<t1+.2 ? 2.6+Math.sin(t*40)*.7 : 0; } }
// une bouchée : la main monte, croque, redescend
function bouchee(t, S, ech, faces) { const m = k(t, [[0,[.24,1.5,-.02]],[.42,[.3,1.59,-.26]],[.62,[.31,1.6,-.26]],[1.05,[.5,1.1,.05]]]), mache = t>.62 ? Math.abs(Math.sin((t-.6)*9))*.02 : 0;
  S.a.pose({ pos: P, penche: k(t,[[0,.02],[.45,.09],[.75,.02]]), face: etape(t, faces), tete: [mache*2,0,k(t,[[.4,0],[.52,-.12],[.8,0]])], g: [-.5,.36,.5] }, t);
  S.a.attrape(1, m); S.pi.position.set(m[0]-.07*ech, m[1]+.02, m[2]+.13); S.pi.scale.setScalar(ech*(t>.5 ? .62 : 1)); S.pi.rotation.z = -.1; }
const peau = (S, q, c=ROUGE) => S.a.peau.color.copy(JAUNE).lerp(c, q);
export default {
  titres: { fr: ['NIVEAU 1','NIVEAU 5','NIVEAU 10'], en: ['LEVEL 1','LEVEL 5','LEVEL 10'], de: ['STUFE 1','STUFE 5','STUFE 10'] },
  musique: { volume: .26 },
  monte(sc, plan) { const S = { a: new Pepin(), b: new Plouf(), pi: piment([VERT,ORANGE,'#b81f17'][plan.actif]), v: verre() }; S.a.peau.color.copy(JAUNE); S.v.position.set(-.3,Y+.19,.42); sc.add(salon(), table(), S.a.o, S.b.o, S.pi, S.v);
    S.as = M(new THREE.CylinderGeometry(.24,.17,.035,40), mat('#e6e4df', { roughness: .3 }), [.1,Y+.02,.2]); sc.add(S.as);
    S.reste = [['#b81f17',.2,.07,.17,.5],['#b81f17',.17,.12,.24,2.9],['#b81f17',.12,.09,.13,1.7],[ORANGE,.22,.07,.31,.2]].slice(0, 4-plan.actif).map(([c,x,y,z,r]) => { const p = piment(c); p.position.set(x,Y+y,z); p.rotation.set(0,r,0); p.scale.setScalar(.8); sc.add(p); return p; });
    const h = hasard(7); S.fum = Array.from({ length: 44 }, (_, i) => { const m = M(boule, new THREE.MeshStandardMaterial({ color: '#f4f4f2', transparent: true, opacity: .5, roughness: 1, depthWrite: false })); m.castShadow = false; m.userData = { c: [-1,1,0][i%3], t: h()*1.5, a: h(), b: h(), r: h() }; sc.add(m); m.visible = false; return m; });
    plan.monte?.(S, sc); return S; },
  plans: [
    { // 1. HOOK : le petit vert, avalé sans réfléchir
      duree: 2.0, actif: 0, son: [[.02,'hum',.7],[.5,'croque',.9,1.2],[.95,'croque',.45,1.1],[1.3,'croque',.4,1.05],[1.7,'tic',.4]],
      cam: t => ({ pos: k(t, [[0,[-.05,1.75,3.8]],[2,[0,1.72,3.35],'lin']]), vise: [-.02,1.42,0] }),
      joue(t, S) { bouchee(t, S, .7, [[0,'joie'],[.42,'effort'],[.62,'neutre'],[1.65,'blase']]); S.b.pose({ pos: COIN, tourne: .5, face: etape(t,[[0,'yeux'],[1.2,'cote']]) }, t); } },
    { // 2. « Facile » : il fait le malin
      duree: 2.1, actif: 0, son: [[.1,'rire',.9],[.35,'boing',.4],[.85,'boing',.4,1.1],[1.45,'couic',.35]],
      cam: t => ({ pos: k(t, [[0,[-.1,1.75,4.2]],[2.1,[-.05,1.75,3.85],'lin']]), vise: [-.02,1.5,0] }),
      joue(t, S) { S.pi.visible = false; const b = Math.abs(Math.sin(t*6.3))*.12;
        S.a.pose({ pos: P, face: etape(t,[[0,'rire'],[1.2,'coquin']]), g: [-.66,1.12+b,.22], d: [.66,1.12+b,.22], ecrase: 1+b*.35, roule: Math.sin(t*6.3)*.05 }, t);
        S.b.pose({ pos: COIN, tourne: k(t,[[0,.5],[.9,.5],[1.4,0]]), face: etape(t,[[0,'cote'],[1.3,'zen']]) }, t); } },
    { // 3. L'orange, plus gros
      duree: 1.8, actif: 1, son: [[.02,'glisse',.4],[.5,'croque',1],[.95,'croque',.5,.92],[1.3,'croque',.45,.88]],
      cam: t => ({ pos: k(t, [[0,[.05,1.75,3.6]],[1.8,[0,1.72,3.2],'lin']]), vise: [0,1.45,0] }),
      joue(t, S) { bouchee(t, S, .85, [[0,'coquin'],[.42,'effort'],[.62,'neutre'],[1.45,'fixe']]); S.b.pose({ pos: COIN, tourne: .5, face: 'cote' }, t); } },
    { // 4. « Ça va. » Ça ne va pas.
      duree: 2.8, actif: 1, son: [[.25,'tic',.5],[.7,'tic',.5],[1.0,'goutte',.6],[1.35,'vapeur',.5,1.3],[1.45,'couic',.6],[2.0,'hum',.9,1.15]],
      monte(S, sc) { S.su = [[-.2,.5],[.22,.46],[.27,.3]].map(([x,y]) => { const m = M(boule, eauMat()); S.a.tete.add(m); m.userData = [x,y]; return m; }); },
      cam: t => ({ pos: k(t, [[0,[.02,1.78,3.1]],[2.8,[.06,1.76,2.6],'lin']]), vise: [.04,1.6,0] }),
      joue(t, S) { S.pi.visible = false; const q = k(t,[[.2,0],[1.4,.62],[2.8,.7]]), v = Math.sin(t*60)*.008*q; peau(S, q, new THREE.Color('#e8641c'));
        S.a.pose({ pos: [P[0]+v,0,P[2]], face: etape(t,[[0,'neutre'],[.8,'fixe'],[1.35,'surpris'],[1.75,'effort'],[2.1,'blase']]), tourne: k(t,[[1.9,0],[2.2,-.22]]), ecrase: k(t,[[1.3,1],[1.42,1.05],[1.8,1,'boing']]), g: [-.5,.36,.5], d: k(t,[[0,[.5,.4,.4]],[1.9,[.5,.4,.4]],[2.2,[.5,1.12,.42]]]) }, t);
        S.su.forEach((m, i) => { const [x,y] = m.userData, a = clamp((t-.7-i*.35)/.9); m.visible = a > 0 && a < 1; m.position.set(x, y-a*a*.3, .295); m.scale.set(.02,.032,.014); });
        vapeur(S, t, 1.35, .35, .6); S.b.pose({ pos: COIN, tourne: k(t,[[1.2,.5],[1.5,.75]]), face: etape(t,[[0,'cote'],[1.4,'yeux'],[2.1,'cote']]) }, t); } },
    { duree: 1.7, actif: 2, son: [[.02,'glisse',.4],[.5,'croque',1],[.95,'croque',.55,.85],[1.3,'croque',.45,.8]],
      cam: t => ({ pos: k(t, [[0,[-.05,1.75,3.9]],[1.7,[0,1.72,3.55],'lin']]), vise: [-.02,1.42,0] }),
      joue(t, S) { const mord = clamp((t-.5)/.05); const m = k(t, [[0,[.24,1.5,-.02]],[.42,[.3,1.59,-.26]],[.62,[.31,1.6,-.26]],[1.05,[.5,1.1,.05]]]);
        const mache = t>.62 ? Math.abs(Math.sin((t-.6)*9))*.02 : 0;
        S.a.pose({ pos: P, penche: k(t,[[0,.02],[.45,.09],[.75,.02]]), face: etape(t,[[0,'coquin'],[.42,'effort'],[.62,'neutre']]), tete: [mache*2,0,k(t,[[.4,0],[.52,-.12],[.8,0]])], g: [-.5,.36,.5] }, t);
        S.a.attrape(1, m); S.pi.position.set(m[0]-.07, m[1]+.02, m[2]+.13); S.pi.scale.setScalar(mord ? .62 : 1); S.pi.rotation.z = -.1;
        S.a.peau.color.copy(JAUNE); S.v.position.set(-.3,Y+.19,.42);
        S.b.pose({ pos: [-.58,Y,.05], tourne: .5, face: 'cote' }, t); } },
    { duree: 2.8, actif: 2, son: [[.3,'tic',.5],[.75,'tic',.5],[1.2,'grandir',.45,.8],[1.72,'vapeur',1],[1.75,'panique',1],[1.75,'pop',.8],[2.5,'chirp',.5]],
      cam: t => ({ pos: k(t, [[0,[.02,1.78,3.0]],[1.7,[.04,1.75,2.55],'lin'],[1.85,[.04,1.85,4.5],'out'],[2.8,[.04,1.85,4.3],'lin']]), vise: [.02,1.56,0], secousse: t>1.72 && t<2.4 ? .014 : 0 }),
      joue(t, S) { const q = k(t,[[.6,0],[1.7,1,'in']]), ex = clamp((t-1.72)/.12), vib = Math.sin(t*70)*.012*q;
        S.a.pose({ pos: [P[0]+vib,0,P[2]], ecrase: k(t,[[.8,1],[1.68,.94],[1.8,1.06,'out'],[2.4,1,'boing']]), face: etape(t,[[0,'neutre'],[.75,'blase'],[1.15,'fixe'],[1.72,'panique']]), tete: [k(t,[[1.2,0],[1.7,.12],[1.8,-.14],[2.8,-.05]]),0,0], g: k(t,[[0,[-.5,.36,.5]],[1.7,[-.5,.36,.5]],[1.85,[-.78,1.15,.3],'out']]), d: k(t,[[0,[.5,.4,.4]],[1.7,[.5,.4,.4]],[1.85,[.78,1.15,.3],'out']]) }, t);
        S.a.peau.color.copy(JAUNE).lerp(ROUGE, q*.92);
        S.pi.visible = false; S.v.position.set(-.3,Y+.19,.42);
        S.fum.forEach(f => { const u = f.userData, a = t-1.72-u.t*.6; f.visible = a>0 && a<.75; if (!f.visible) return; const x = a/.75; f.position.set(P[0]+(u.c ? u.c*(.36+x*.75+u.a*.08) : (u.a-.5)*(.2+x*.5)), u.c ? 1.68+x*(.12+u.b*.3) : 2.02+x*(.4+u.b*.35), P[2]+.05+(u.a-.5)*.25); f.scale.setScalar(.03+x*(.1+u.r*.08)); f.material.opacity = .55*(1-x); });
        S.b.pose({ pos: [-.58,Y,.05], tourne: k(t,[[1.9,.5],[2.3,.1]]), face: etape(t,[[0,'cote'],[1.8,'yeux'],[2.4,'zen']]) }, t); } },
    { // 7. Il crache du feu
      duree: 2.3, actif: 2, son: [[0,'effort',.9],[.32,'feu',1.2],[.36,'panique',.8,.9],[1.3,'boing',.4]],
      monte(S, sc) { S.f = new Feu(); sc.add(S.f.o); },
      cam: t => ({ pos: k(t, [[0,[-.2,1.85,4.7]],[.35,[-.25,1.85,4.9]],[2.3,[-.3,1.85,5.2],'lin']]), vise: [-.25,1.5,0], secousse: t>.35 ? .016 : 0 }),
      joue(t, S) { S.pi.visible = false; peau(S, .92); const s = Math.sin(t*50)*.01;
        S.a.pose({ pos: [.45+s,0,P[2]], tourne: k(t,[[0,-.2],[.32,-1.0,'out']]), penche: k(t,[[0,-.12],[.35,.1,'out']]), tete: [k(t,[[0,-.2],[.35,-.12]]),0,0], face: etape(t,[[0,'effort'],[.32,'panique']]), ecrase: k(t,[[0,1.08],[.35,.96,'out']]), g: [-.7,.9+Math.sin(t*22)*.15,.2], d: [.7,.9-Math.sin(t*22)*.15,.2] }, t);
        S.f.pose(t, S, .32, 9); S.b.pose({ pos: [-.6,Y,.3], tourne: .3, face: etape(t,[[0,'cote'],[.4,'yeux'],[1.3,'zen']]), ecrase: k(t,[[.35,1],[.5,.8],[1,1,'boing']]) }, t); } },
    { // 8. Plouf y grille sa guimauve
      duree: 2.9, actif: 2, son: [[0,'feu',.9],[.25,'pop',.7],[1.5,'ding',.6],[1.75,'chirp',.9]],
      monte(S, sc) { S.f = new Feu(); S.gu = new THREE.Group(); S.gm = mat('#fbf7ee', { roughness: .8 }); S.gu.add(M(new THREE.CylinderGeometry(.085,.085,.15,28), S.gm), M(new THREE.TorusGeometry(.065,.02,10,28), S.gm, [0,.075,0], [Math.PI/2,0,0])); S.ba = M(new THREE.CylinderGeometry(.013,.013,1,10), mat('#7a5a3a')); sc.add(S.f.o, S.gu, S.ba); },
      cam: t => ({ pos: k(t, [[0,[-.4,1.7,3.9]],[2.9,[-.45,1.65,3.3],'lin']]), vise: [-.38,1.36,0], secousse: .006 }),
      joue(t, S) { S.pi.visible = false; peau(S, .92);
        S.a.pose({ pos: [.45,0,P[2]], tourne: -1.0, penche: .1, tete: [-.12,0,0], face: 'panique', g: [-.7,.9+Math.sin(t*22)*.15,.2], d: [.7,.9-Math.sin(t*22)*.15,.2] }, t); S.f.pose(t+2, S, 0, 9);
        const b = k(t,[[0,[-.2,1.05,.55]],[.5,[-.3,1.6,.2],'back'],[1.5,[-.3,1.6,.2]],[1.9,[-.36,1.32,.5]]]), a = [-.52,1.0,.5];
        S.gu.position.set(...b); const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(); S.ba.position.copy(A).addScaledVector(D,.5); S.ba.scale.y = L; S.ba.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), D.normalize()); S.gu.quaternion.copy(S.ba.quaternion);
        S.gm.color.set('#fbf7ee').lerp(new THREE.Color('#a8632a'), k(t,[[.6,0],[1.5,.85]]));
        S.b.pose({ pos: [-.72,Y,.35], tourne: .35, face: etape(t,[[0,'yeux'],[.6,'zen'],[1.75,'content']]), tete: [k(t,[[.2,0],[.5,-.15],[1.5,-.15],[1.9,0]]),0,0] }, t); S.b.pattes[1].rotation.z = 2.1; } },
    { // 9. L'eau ! Elle s'évapore aussitôt
      duree: 2.5, actif: 2, son: [[.05,'glisse',.6],[.45,'verser',.8,1.3],[1.35,'vapeur',1,.9],[1.45,'oh',1]],
      cam: t => ({ pos: k(t, [[0,[.1,1.85,3.9]],[2.5,[.08,1.85,3.5],'lin']]), vise: [.06,1.58,0], secousse: t>1.35 && t<1.8 ? .008 : 0 }),
      joue(t, S) { S.pi.visible = false; peau(S, k(t,[[0,.92],[1.3,.92],[2.2,.12]]));
        const v = k(t,[[0,[.42,1.15,.1]],[.4,[.17,1.66,.02],'out'],[1.2,[.17,1.68,.02]],[1.6,[.55,1.02,.12]]]), inc = k(t,[[.2,0],[.5,-1.25],[1.2,-1.45],[1.6,0]]);
        S.a.pose({ pos: P, face: etape(t,[[0,'panique'],[1.3,'fixe'],[1.75,'triste']]), tete: [k(t,[[.1,0],[.45,-.28],[1.2,-.28],[1.5,.08]]),0,0], g: [-.5,.5,.45], ecrase: k(t,[[1.3,1],[1.42,1.06],[1.8,.95],[2.4,.93]]) }, t);
        S.v.position.set(...v); S.v.rotation.x = inc; S.a.attrape(1, [v[0]+.17,v[1]-.04,v[2]]); S.v.eau.visible = t < 1.05; S.v.eau.scale.set(1,1-clamp((t-.45)/.6)*.85,1);
        vapeur(S, t, 1.35, .5, 1.1); S.b.pose({ pos: COIN, tourne: .5, face: 'cote' }, t); } },
    { // 10. CHUTE : Plouf finit les piments, l'un après l'autre. Rien.
      duree: 4.2, actif: 2, son: [[.1,'glisse',.4],[.6,'croque',1],[.95,'croque',.6,.9],[1.4,'glisse',.4],[1.85,'croque',1,.92],[2.2,'croque',.6,.85],[2.75,'tic',.6],[3.15,'tic',.6],[3.5,'oh',.9,.9],[3.55,'pop',.5]],
      cam: t => ({ pos: k(t, [[0,[-.12,1.72,4.1]],[4.2,[-.1,1.68,3.5],'lin']]), vise: [-.06,1.42,0] }),
      joue(t, S) { S.pi.visible = false; S.v.position.set(.72,Y+.19,.1); S.v.eau.visible = false; peau(S, .1);
        const B = [-.5,Y,.22], bou = [-.36,Y+.43,.49];
        S.reste.forEach((p, i) => { const a = i*1.25, q = clamp((t-.1-a)/.42), d = i ? [.17,Y+.12,.24] : [.2,Y+.07,.17], e = q*q*(3-2*q); p.visible = t < .98+a; p.position.set(d[0]+(bou[0]-d[0])*e, d[1]+(bou[1]-d[1])*e+Math.sin(e*3.14)*.15, d[2]+(bou[2]-d[2])*e); p.rotation.set(0,(i?2.9:.5)*(1-e),0); p.scale.setScalar(t > .6+a ? .5 : .8); });
        const m = (t>.6 && t<1.35) || (t>1.85 && t<2.6) ? Math.abs(Math.sin(t*13))*.05 : 0;
        S.b.pose({ pos: B, tourne: k(t,[[2.6,.15],[2.95,.15],[3.2,.6]]), face: etape(t,[[0,'yeux'],[.62,'zen'],[1.35,'yeux'],[1.87,'zen'],[3.0,'cote'],[3.75,'content']]), ecrase: 1-m, echelle: .72 }, t);
        S.a.pose({ pos: [.3,0,P[2]], tourne: k(t,[[0,-.25],[2.8,-.25],[3.3,0]]), face: etape(t,[[0,'triste'],[.6,'surpris'],[1.85,'fixe'],[3.5,'triste']]), ecrase: k(t,[[0,.94],[.6,1,'out'],[3.4,1],[3.8,.9]]), g: [-.45,.4,.5], d: [.5,.4,.45] }, t);
        vapeur(S, t, 3.5, .25, .5, [.3,0,P[2]]); } },
  ],
};
