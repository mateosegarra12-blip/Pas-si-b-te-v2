// 01 — ARROSER LA PLANTE : 1 goutte / 1 verre / 1 seau / 1 piscine
import { Pepin, Plouf, HAUT } from '../../../src/duo/persos.js';
import { salon, table, Plante, Gouttes, Jet, Mer, pipette, verre, seau, vanne, eauMat } from '../../../src/duo/decors.js';
import { k, etape, clamp, boule, M } from '../../../src/duo/outils.js';

const Y = .77, PZ = .12;                       // dessus de table, profondeur de la plante
const DERRIERE = [.2, HAUT, -.74], COIN = [-.55, Y, .1], PX = .02;
const tremble = (t, a) => Math.sin(t*45)*a;

export default {
  titres: { fr: ['1 goutte','1 verre','1 seau','1 piscine'], en: ['1 drop','1 glass','1 bucket','1 pool'], de: ['1 Tropfen','1 Glas','1 Eimer','1 Pool'] },
  musique: { volume: .3 },
  monte(sc, plan) {
    const S = { sc, a: new Pepin(), b: new Plouf(), pl: new Plante(), decor: salon() };
    sc.add(S.decor, S.a.o, S.b.o, S.pl.o);
    if (!plan.sansTable) { S.table = table(); sc.add(S.table); }
    plan.monte?.(S, sc); return S;
  },
  plans: [
    { // 1. HOOK : la goutte tombe, tout le monde retient son souffle
      duree: 2.7, actif: 0,
      son: [[0,'hum',.9],[.62,'goutte',1],[.8,'boing',.55],[1.45,'tic',.4],[1.75,'hum',.8,1.18]],
      monte(S, sc) { S.pip = pipette(); S.g = M(boule, eauMat()); S.ecl = new Gouttes(9, { r: .016 }); sc.add(S.pip, S.g, S.ecl.o); },
      cam: t => ({ pos: k(t, [[0,[-.1,1.62,3.15]],[2.7,[-.02,1.6,2.75],'lin']]), vise: [.0,1.48,0], fov: 40 }),
      joue(t, S) {
        const m = k(t, [[0,[.0,1.68,.14]],[.12,[.0,1.65,.14]],[.4,[.0,1.68,.14]],[1,[.0,1.68,.14]],[1.4,[-.25,1.3,.05]]]);
        S.a.pose({ pos: [.34,HAUT,-.74], penche: k(t,[[0,.2],[.9,.3],[1.5,.3]]), roule: k(t,[[0,0],[1.4,0],[1.8,.13]]), face: etape(t,[[0,'joie'],[.62,'surpris'],[1.4,'fixe']]), d: [.5,.55,.45], ecrase: k(t,[[.6,1],[.72,1.06],[1.1,1,'boing']]) }, t);
        S.pip.position.set(...m); S.pip.rotation.z = -.12; S.a.attrape(0, [m[0]-.06, m[1]+.16, m[2]-.02]);
        const y0 = 1.5, a = clamp((t-.12)/.5), y = y0 + (Y+.42-y0)*a*a;
        S.g.visible = t < .62; S.g.position.set(PX, y, PZ+.01); S.g.scale.set(.032,.032*(1+a*.45),.032);
        S.ecl.pose(t, (i,h) => ({ p:[PX,Y+.4,PZ], v:[(h[0]-.5)*1.3, 1+h[1], (h[2]-.3)*1.2], t0:.62 }), Y+.02);
        S.pl.pose({ echelle: .82, pos: [PX,Y,PZ], taille: k(t,[[0,.13],[.66,.08],[1.15,.17,'boing']]), courbe: k(t,[[0,.06],[.7,-.1],[1.2,.03,'boing']]), face: etape(t,[[0,'dort'],[.62,'joie']]) }, t);
        S.b.pose({ pos: [-.46,Y,-.02], tourne: .45, face: etape(t,[[0,'yeux'],[1.5,'zen']]), ecrase: k(t,[[.62,1],[.75,.9],[1.1,1,'boing']]) }, t);
      } },
    { // 2. Il attend... rien. Déçu.
      duree: 2.5, actif: 0,
      son: [[.12,'tic',.5],[.5,'tic',.5],[.9,'tic',.5],[1.35,'oh',.95],[1.75,'couic',.5]],
      cam: t => ({ pos: k(t, [[0,[-.1,1.7,4.1]],[2.5,[-.06,1.66,3.6],'lin']]), vise: [-.02,1.42,0] }),
      joue(t, S) {
        const tape = Math.max(0, Math.sin(t*16))*(t<1.2?.1:0);
        S.a.pose({ pos: DERRIERE, face: etape(t,[[0,'neutre'],[.7,'blase'],[1.35,'triste']]), roule: k(t,[[0,0],[.3,.1],[1.25,.1],[1.6,-.06]]), ecrase: k(t,[[1.3,1],[1.8,.9]]), d: [.55,.62+tape,.5], g: k(t,[[0,[-.3,.62,.5]],[1.3,[-.3,.62,.5]],[1.7,[-.5,.6,.42]]]) }, t);
        S.pl.pose({ echelle: .82, pos: [PX,Y,PZ+.1], taille: .17, courbe: k(t,[[1.2,.03],[1.8,.35]]), face: etape(t,[[0,'joie'],[1.3,'dort']]) }, t);
        S.b.pose({ pos: COIN, tourne: k(t,[[0,.2],[.9,.2],[1.3,.55]]), face: etape(t,[[0,'zen'],[1,'yeux'],[1.75,'zen']]), tete: [0,0,k(t,[[1,0],[1.4,.18]])] }, t);
      } },
    { // 3. Un verre : la tige s'étire
      duree: 2.9, actif: 1,
      son: [[.05,'hum',.7,.9],[.35,'verser',1],[.95,'grandir',.6],[2.1,'pop',.9],[2.2,'ooh',.9]],
      monte(S, sc) { S.v = verre(); S.j = new Jet(); S.ecl = new Gouttes(26, { r: .014, seed: 5 }); sc.add(S.v, S.j.o, S.ecl.o); },
      cam: t => ({ pos: k(t, [[0,[.2,1.85,3.95]],[2.9,[.05,1.8,3.75],'lin']]), vise: [.02,1.5,0] }),
      joue(t, S) {
        const verse = k(t,[[.1,0],[.45,1],[1.75,1],[2.05,0]]), taille = k(t,[[0,.17],[.8,.17],[2.1,.62,'io']]);
        const d = k(t,[[0,[.62,1.2,.1]],[.4,[.36,1.62,.15]],[1.8,[.36,1.62,.15]],[2.2,[.72,1.0,.0]]]);
        S.a.pose({ pos: DERRIERE, penche: .12, roule: k(t,[[0,0],[.5,.08],[2.1,.04]]), face: etape(t,[[0,'coquin'],[1.05,'surpris'],[2.15,'joie']]), g: k(t,[[0,[-.5,.6,.42]],[2.1,[-.5,.6,.42]],[2.4,[-.6,1.05,.35]]]), ecrase: k(t,[[2.05,1],[2.2,1.08],[2.7,1,'boing']]) }, t);
        S.v.position.set(...d); S.a.attrape(1, [d[0]+.13, d[1]-.06, d[2]]); S.v.rotation.z = verse*1.45; S.v.eau.visible = t < 1.7; S.v.eau.scale.set(1,1-clamp((t-.4)/1.4)*.9,1); S.v.eau.position.y = -.03-.13*clamp((t-.4)/1.4);
        const bec = [S.v.position.x-.19, S.v.position.y+.09, S.v.position.z-.02], bas = [PX+.08,Y+.33,PZ+.03];
        S.j.pose(t, bec, bas, .026, clamp((t-1.7)/.25), clamp((t-.38)/.22));
        S.ecl.pose(t, (i,h) => ({ p: bas, v:[(h[0]-.5)*1.1,.6+h[1],(h[2]-.4)*1.1], t0:.6+i*.045 }), Y+.02);
        S.pl.pose({ echelle: .82, pos: [PX,Y,PZ], taille, fleur: k(t,[[1.95,0],[2.5,1,'boing']]), face: etape(t,[[0,'dort'],[.6,'joie']]), courbe: -.05 }, t);
        S.b.pose({ pos: COIN, tourne: .45, face: etape(t,[[0,'yeux'],[2.15,'content']]), tete: [k(t,[[.9,0],[2.1,-.22]]),0,0] }, t);
      } },
    { // 4. La fleur est là : étoiles dans les yeux, cœurs chez Plouf
      duree: 2.5, actif: 1,
      son: [[.1,'ding',.6],[.35,'chirp',1],[1.25,'rire',.9],[2.0,'glisse',.5]],
      cam: t => ({ pos: k(t, [[0,[-.15,1.8,3.7]],[2.5,[-.06,1.75,3.25],'lin']]), vise: [-.02,1.52,0], fov: 38 }),
      joue(t, S) {
        S.a.pose({ pos: DERRIERE, penche: k(t,[[0,.1],[.5,.24]]), face: etape(t,[[0,'etoiles'],[1.25,'coquin']]), roule: k(t,[[0,0],[.4,-.08],[1.2,-.08],[1.5,.09]]), g: k(t,[[0,[-.42,.98,.42]],[1.2,[-.42,.98,.42]],[1.5,[-.12,.62,.6]]]), d: k(t,[[0,[.42,.98,.42]],[1.2,[.42,.98,.42]],[1.5,[.12,.66,.62]]]), ecrase: 1+Math.abs(Math.sin(t*9))*.035 }, t);
        S.pl.pose({ echelle: .82, pos: [PX,Y,PZ], taille: .62, fleur: 1, face: 'joie', courbe: k(t,[[0,0],[.35,-.22],[1.4,-.2],[1.9,0]]) }, t);
        S.b.pose({ pos: [-.48,Y,.12], tourne: .5, face: etape(t,[[0,'content'],[.4,'coeurs'],[1.6,'cote']]), ecrase: k(t,[[.35,1],[.5,1.1],[1,1,'boing']]) }, t);
      } },
    { // 5. Un seau, évidemment
      duree: 2.9, actif: 2,
      son: [[.05,'glisse',.7],[.2,'effort',.8],[1.05,'rire',.7,1.1],[1.55,'seau',1],[1.7,'couic',.8]],
      monte(S, sc) { S.s = seau(); S.ecl = new Gouttes(190, { r: .05, seed: 9 }); S.bloc = new Jet(); sc.add(S.s, S.ecl.o, S.bloc.o); },
      cam: t => ({ pos: k(t, [[0,[.2,2.1,5.0]],[2.9,[.05,2.05,4.6],'lin']]), vise: [.04,1.68,0], secousse: t>1.6&&t<2.1 ? .012 : 0 }),
      joue(t, S) {
        const h = k(t,[[0,[.42,.9,.6]],[.7,[.3,1.72,.42],'back'],[1.35,[.3,1.8,.32]],[1.6,[.3,1.85,.62],'in'],[2.4,[.3,1.85,.62]]]);
        S.a.pose({ pos: DERRIERE, face: etape(t,[[0,'effort'],[.95,'coquin'],[1.55,'rire']]), d: h, g: [-h[0],h[1],h[2]], ecrase: k(t,[[0,.9],[.7,1.05,'back'],[1.35,1.07],[1.6,.96]]), penche: k(t,[[0,.12],[.7,-.1],[1.35,-.14],[1.65,.2]]), roule: t<1.4 ? tremble(t,.012) : 0 }, t);
        const a = S.a.mains[0].getWorldPosition(S.s.position.clone()), b = S.a.mains[1].getWorldPosition(S.s.position.clone());
        S.s.position.copy(a.add(b).multiplyScalar(.5)); S.s.position.y += .16; const inc = k(t,[[1.35,0],[1.62,1.95,'in']]); S.s.rotation.x = inc; S.s.eau.visible = t < 1.58;
        const src = [S.s.position.x-.05, S.s.position.y-.1, S.s.position.z+.3];
        S.bloc.pose(t, src, [PX,Y+.5,PZ+.03], .2, clamp((t-2.0)/.22), clamp((t-1.5)/.16));
        S.ecl.pose(t, (i,r) => ({ p:[PX+(r[3]-.5)*.4,Y+.55,PZ+.05], v:[(r[0]-.5)*4.2,1+r[1]*2.6,(r[2]-.35)*3.6], t0:1.62+r[3]*.45 }), Y-.5);
        const f = t>1.62 ? 1 : 0;
        S.pl.pose({ echelle: .82, pos: [PX,Y,PZ], taille: k(t,[[0,.62],[1.6,.62],[1.72,.4],[2.4,.62,'boing']]), fleur: 1, face: etape(t,[[0,'joie'],[.6,'peur']]), courbe: k(t,[[1.6,0],[1.75,.8],[2.5,.1,'boing']]), tremble: t>.6 ? .02 : 0 }, t);
        S.b.pose({ pos: COIN, tourne: .4, face: etape(t,[[0,'yeux'],[1.62,'content']]), tete: [k(t,[[0,0],[.7,-.25],[1.6,0]]),0,0], ecrase: k(t,[[1.6,1],[1.75,.82],[2.3,1,'boing']]) }, t);
      } },
    { // 6. Elle explose vers le ciel et l'emporte
      duree: 3.1, actif: 2,
      son: [[0,'grandir',1,.8],[.5,'boing',.7],[.75,'panique',1],[1.7,'pop',1],[2.2,'chirp',.8]],
      cam: t => ({ pos: k(t, [[0,[.1,1.9,4.5]],[.5,[.1,1.9,4.5]],[1.7,[.08,2.5,7.0]],[3.1,[.05,2.55,6.6],'lin']]), vise: k(t,[[0,[.02,1.6,0]],[.5,[.02,1.6,0]],[1.7,[.1,2.3,0]],[3.1,[.1,2.35,0]]]), secousse: t<1.6 ? .012 : 0 }),
      joue(t, S) {
        const taille = k(t,[[0,.62],[.35,.5],[1.7,2.75,'io'],[2.2,2.6]]);
        S.pl.pose({ echelle: .82, pos: [PX,Y,PZ], taille, fleur: k(t,[[0,1],[1.6,1.1],[2.1,1.55,'boing']]), face: etape(t,[[0,'peur'],[1.8,'joie']]), tremble: t<1.6 ? .035 : 0, courbe: k(t,[[0,0],[1.7,0],[2.1,-.14],[2.8,-.08]]), epais: k(t,[[0,.02],[1.7,.06]]), facing: .75 }, t);
        // Pépin s'accroche à la tige et décolle
        const y = k(t,[[0,HAUT],[.45,HAUT],[1.7,1.35,'io'],[2.2,1.2,'io'],[3.1,1.25]]), acc = t>.45;
        const bal = acc ? Math.sin(t*6)*.13 : 0;
        S.a.pose({ pos: acc ? [k(t,[[.45,.2],[.9,.62]]), y, k(t,[[.45,-.72],[.8,-.05]])] : DERRIERE, tourne: k(t,[[.45,0],[.9,-.35]]), roule: bal+k(t,[[.45,0],[.9,-.16]]), face: etape(t,[[0,'surpris'],[.75,'panique'],[2.2,'surpris'],[2.6,'fixe']]),
          g: k(t,[[0,[-.5,.7,.42]],[.45,[-.2,.9,.62]],[.9,[-.6,1.22,.12]]]), d: k(t,[[0,[.5,.7,.42]],[.5,[.5,1.2,.3]],[.9,[-.42,.86,.42]]]), marche: acc && t<2.4 ? 1.4 : .2 }, t);
        S.b.pose({ pos: COIN, tourne: .5, face: etape(t,[[0,'yeux'],[2.1,'content']]), tete: [k(t,[[.4,0],[1.6,-.42]]),0,0] }, t);
      } },
    { // 7. Dernière étape : LA vanne
      duree: 2.7, actif: 3, sansTable: true,
      son: [[.1,'rire',1,.92],[.75,'grince',.8],[1.25,'grince',.8,1.15],[1.75,'grince',.9,1.3],[2.05,'vague',.7]],
      monte(S, sc) { S.w = vanne(); S.w.position.set(.42,0,-.5); sc.add(S.w); S.pl.o.visible = false; S.ecl = new Gouttes(60,{r:.03,seed:4}); sc.add(S.ecl.o); },
      cam: t => ({ pos: k(t, [[0,[-.35,1.85,5.5]],[2.7,[-.2,1.75,4.95],'lin']]), vise: [-.02,1.4,0], secousse: t>1.9 ? .02 : 0 }),
      joue(t, S) {
        const r = k(t,[[.6,0],[1,1.6],[1.15,1.6],[1.55,3.2],[1.65,3.2],[2.05,5.2]]); S.w.roue.rotation.z = r; S.w.rotation.z = t>1.9 ? tremble(t,.012) : 0;
        const P = [-.45,0,.45], T = k(t,[[0,.25],[.55,.85]]), an = r%1.6, pris = clamp((t-.45)/.2);
        const sur = q => [.42+Math.cos(q+an*.7)*.42, 1.4+Math.sin(q+an*.7)*.42, -.16];
        S.a.pose({ pos: P, tourne: T, face: etape(t,[[0,'coquin'],[.65,'effort'],[2.05,'rire']]), g: [-.1,.7,.58], d: [.12,.72,.6], roule: k(t,[[.6,0],[1,-.14],[1.15,0],[1.55,-.14],[1.65,0],[2.05,-.2]]), ecrase: t<.5 ? 1+Math.abs(Math.sin(t*13))*.05 : 1 }, t);
        if (pris >= 1) { S.a.attrape(0, sur(2.5)); S.a.attrape(1, sur(-1.0)); }
        S.b.pose({ pos: [-.36,0,1.3], tourne: k(t,[[0,.7],[1.9,.7],[2.2,.1]]), face: etape(t,[[0,'cote'],[1.9,'yeux'],[2.25,'content']]), ecrase: k(t,[[1.9,1],[2.1,1.12],[2.6,1,'boing']]) }, t);
        S.ecl.pose(t, (i,h) => ({ p:[.42,2.05,-.3], v:[(h[0]-.5)*4,h[1]*2.5,1+h[2]*2.4], t0:1.9+h[3]*.7 }), 0);
      } },
    { // 8. L'eau monte... panique
      duree: 3.0, actif: 3,
      son: [[0,'vague',1],[.35,'panique',1,1.08],[1.5,'seau',.7],[1.9,'bulles',.8],[2.1,'chirp',.9]],
      monte(S, sc) { S.mer = new Mer(); S.ecl = new Gouttes(150,{r:.05,seed:12}); sc.add(S.mer.o, S.ecl.o); },
      cam: t => ({ pos: k(t, [[0,[.2,2.5,6.0]],[3,[.05,2.7,5.6],'lin']]), vise: k(t,[[0,[0,1.35,0]],[3,[0,1.75,0]]]), secousse: k(t,[[0,.02],[2,.004]]), roule: Math.sin(t*2.4)*.018 }),
      joue(t, S) {
        const y = k(t,[[0,.15],[2.4,1.55,'io'],[3,1.6]]); S.mer.pose(t, y, k(t,[[0,.2],[2.6,.1]]));
        const fl = Math.max(HAUT, y-.45), roulis = Math.sin(t*5)*.16;
        S.a.pose({ pos: [k(t,[[0,.2],[3,.42]]), fl+HAUT*.0, k(t,[[0,-.72],[2,-.1]])], face: etape(t,[[0,'surpris'],[.35,'panique'],[2.35,'effort']]), roule: fl>HAUT ? roulis : 0, g: [-.62,1.15+Math.sin(t*19)*.22,.3], d: [.62,1.15-Math.sin(t*19)*.22,.3] }, t);
        if (S.table) { S.table.position.y = Math.max(0,y-.9)*.9; S.table.rotation.z = Math.sin(t*2)*.05*clamp(y-.8); }
        S.pl.pose({ pos: [k(t,[[0,0],[3,-.12]]),Y+Math.max(0,y-.95),PZ-.25], taille: 1.75, fleur: 1.7, face: 'peur', roule: Math.sin(t*2.1)*.1*clamp(y), courbe: Math.sin(t*2)*.12, facing: .75 }, t);
        const py = Math.max(Y, y-.18);
        S.b.pose({ pos: [k(t,[[0,-.55],[1.5,-.6],[3,-.5]]), py, .55], tourne: .35, face: etape(t,[[0,'yeux'],[1.3,'content']]), nage: clamp(y-.8), roule: Math.sin(t*3)*.1*clamp(y-.8) }, t);
        S.ecl.pose(t, (i,h) => ({ p:[(h[0]-.5)*3.6,y-.05,-1+h[3]*2.4], v:[(h[4]-.5)*2.5,1.5+h[1]*3,(h[2]-.4)*2], t0:h[3]*2.3 }), y-.12);
      } },
    { // 9. CHUTE : Plouf adore, Pépin boude... et une goutte retombe sur sa tête (boucle avec le début)
      duree: 4.0, actif: 3, sansTable: true,
      son: [[0,'bulles',.8],[.25,'chirp',1],[1.15,'chirp',.9,1.15],[1.5,'oh',.8,.9],[2.75,'glisse',.3],[3.12,'goutte',1],[3.25,'couic',.7]],
      monte(S, sc) { S.mer = new Mer(); S.rad = new Plante(); S.g = M(boule, eauMat()); S.ecl = new Gouttes(12,{r:.02,seed:2}); S.gm = eauMat(); S.gg = [0,1,2,3].map(() => { const m = M(boule, S.gm); sc.add(m); return m; }); sc.add(S.mer.o, S.g, S.ecl.o); },
      cam: t => ({ pos: k(t, [[0,[-.1,3.0,5.6]],[2.4,[.0,2.85,4.9]],[4,[.04,2.8,4.4],'lin']]), vise: k(t,[[0,[.0,2.05,0]],[4,[.04,2.2,0]]]), roule: Math.sin(t*1.6)*.012 }),
      joue(t, S) {
        const y = 1.35; S.mer.pose(t+3, y, .07); const b = Math.sin(t*2.2)*.035;
        // la fleur géante sert de bouée
        S.pl.pose({ pos: [.3,y-.98+b,-.12], taille: .72, fleur: 5.4, face: 'joie', facing: .1, roule: Math.sin(t*1.8)*.03 }, t); S.pl.pot.visible = false;
        const plop = k(t,[[3.12,0],[3.2,1],[3.7,0,'boing']]);
        S.a.pose({ pos: [.3,y-.14+b,-.18], face: etape(t,[[0,'fixe'],[1.2,'blase'],[3.12,'surpris'],[3.45,'blase']]), roule: Math.sin(t*1.8)*.03, tourne: k(t,[[0,0],[1.1,0],[1.5,-.3],[2.6,-.3],[3,0]]), g: [-.2,.62,.58], d: [.2,.66,.6], ecrase: .94-plop*.09, pousse: k(t,[[0,.5],[3.1,.5],[3.2,-.5],[3.9,.4,'boing']]) }, t);
        const x = k(t,[[0,-1.5],[1.3,-.52,'out'],[4,-.46]]);
        S.b.pose({ pos: [x,y-.22+b*1.5+Math.max(0,Math.sin((t-.9)*3.6))*(t>.9&&t<1.75?.32:0),.75], tourne: k(t,[[0,1],[1.2,.35],[4,.2]]), face: etape(t,[[0,'content'],[1.1,'coeurs'],[2.6,'zen'],[3.2,'content']]), nage: 1, roule: Math.sin(t*3.2)*.09, echelle: .8 }, t);
        S.gg.forEach((m,i) => { const q = (t*.8+i*.25)%1; m.position.set(.3+[-.36,.33,-.42,.4][i], y+1.55-q*q*1.1+[0,.1,-.2,-.1][i], .24); m.scale.setScalar(.016*(1-q*.4)); });
        const a = clamp((t-2.75)/.37); S.g.visible = t>2.4 && t<3.12; S.g.position.set(.3, y+2.95-a*a*1.3, .0); S.g.scale.set(.036,.036*(1+a*.4),.036);
        S.ecl.pose(t, (i,h) => ({ p:[.3,y+1.64,0], v:[(h[0]-.5)*2,1+h[1],(h[2]-.2)*1.6], t0:3.12 }), y);
      } },
  ],
};
