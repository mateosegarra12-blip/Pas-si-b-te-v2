// Épisode 06 — « Qu'est-ce que ça fait d'être coupé du monde » : les hommes cagoulés (Irlande du Nord, 1971).
import React from 'react';
import {K, clamp01, ease, easeOut, lerp, pop} from './theme';
import {POSES, Toi, mixPose, walkPose} from './Toi';
import {Crowd, Person} from './People';
import {Court} from './Sets';
import {Parchment, Waves, type SceneProps} from './Shots';
import {Bubble} from './ShotsCalas';

type Out = {el: React.ReactNode; zoom?: [number, number, number, number]; shake?: number};
const PYJ = {torso: '#3A4A6A', legs: '#2A3448'};
const FONTC = "'Roboto Condensed', sans-serif";
const SOLDIER = {robe: '#4A5A36', hat: 'helmet' as const, hatColor: '#3A4A2A'};
// toi contre le mur (vu de dos), pieds à (WX, WY)
const WX = 540;
const WY = 1720;
const WS = 1.05;
const WHEAD: [number, number] = [WX, WY - 560 * WS];

const lastHit = (t: number, hits: number[]) => {
  const h = hits.filter((x) => x <= t).pop();
  return h === undefined ? 9 : t - h;
};

// sac de toile sur la tête (cx, cy = centre de la tête, s = échelle)
const Sack: React.FC<{cx: number; cy: number; s?: number; drop?: number}> = ({cx, cy, s = 1, drop = 1}) => (
  <g transform={`translate(${cx} ${cy - (1 - drop) * 260}) scale(${s})`} opacity={clamp01(drop * 3)}>
    <path d="M-80 70 Q-96 -20 -70 -80 Q-30 -118 6 -112 Q58 -108 82 -62 Q98 0 82 72 Q0 92 -80 70Z" fill="#9A7A4A" stroke="#4A3418" strokeWidth={5} />
    {Array.from({length: 7}).map((_, i) => <line key={i} x1={-70} y1={-70 + i * 22} x2={74} y2={-66 + i * 22} stroke="#7A5A30" strokeWidth={3} opacity={0.6} />)}
    {Array.from({length: 7}).map((_, i) => <line key={i} x1={-60 + i * 22} y1={-100} x2={-62 + i * 22} y2={76} stroke="#7A5A30" strokeWidth={3} opacity={0.5} />)}
    <path d="M-72 64 Q0 84 76 66" stroke="#3A2A14" strokeWidth={10} fill="none" />
  </g>
);

// mur blanc clinique, éclairage cru
const WhiteRoom: React.FC<{t: number; noise?: number; dark?: number}> = ({t, noise = 0, dark = 0}) => (
  <g>
    <rect width={1080} height={1920} fill="#E6E2DA" />
    {Array.from({length: 9}).map((_, i) => <line key={i} x1={i * 135} y1={0} x2={i * 135} y2={1560} stroke="#CFC9BE" strokeWidth={4} />)}
    <rect y={1560} width={1080} height={360} fill="#8A847A" />
    <rect y={1560} width={1080} height={10} fill="#000" opacity={0.25} />
    <rect x={380} y={120} width={320} height={40} rx={10} fill="#FFFFF4" filter="url(#glow)" />
    {noise > 0 && <Static t={t} o={noise} />}
    {dark > 0 && <rect width={1080} height={1920} fill="#000" opacity={dark} />}
  </g>
);

// grésillement (bruit blanc) : lignes et points qui scintillent
const Static: React.FC<{t: number; o?: number}> = ({t, o = 1}) => {
  const f = Math.floor(t * 30);
  return (
    <g opacity={0.35 * o}>
      {Array.from({length: 70}).map((_, i) => {
        const r = Math.sin(f * 12.9898 + i * 78.233) * 43758.5453;
        const x = (r - Math.floor(r)) * 1080;
        const r2 = Math.sin(f * 4.1 + i * 9.7) * 9999.1;
        const y = (r2 - Math.floor(r2)) * 1920;
        return <rect key={i} x={x} y={y} width={40 + (i % 5) * 30} height={3 + (i % 3) * 2} fill={i % 2 ? '#fff' : '#222'} />;
      })}
    </g>
  );
};

// toi contre le mur, cagoulé, vu de dos
const AtWall: React.FC<{t: number; heat?: number; sag?: number; shake?: number}> = ({t, heat = 0, sag = 0, shake = 0}) => {
  const sx = shake * Math.sin(t * 50) * 5;
  const p = mixPose(POSES.spread, POSES.stand, sag);
  return (
    <g transform={`translate(${sx} 0)`}>
      <Toi pose={p} x={WX} y={WY} s={WS} costume={PYJ} back heatShoulders={heat} />
      <Sack cx={WX + p.head[0] * WS} cy={WY + p.head[1] * WS} s={WS * 0.95} />
    </g>
  );
};

const Soldier: React.FC<{x: number; t: number; armR?: number; armL?: number; walk?: number; flip?: boolean; s?: number; y?: number}> = ({x, t, armR = 10, armL = 10, walk, flip, s = 0.9, y = 1760}) => (
  <Person x={x} y={y} s={s} robe={SOLDIER.robe} hat={SOLDIER.hat} hatColor={SOLDIER.hatColor} armR={armR} armL={armL} walk={walk} flip={flip} />
);

const Belfast: React.FC<{t: number; night?: boolean}> = ({t, night}) => (
  <g>
    <rect width={1080} height={1920} fill={night ? 'url(#nightSky)' : 'url(#sunset)'} />
    {!night && <circle cx={760} cy={1000} r={320} fill="url(#sunGlow)" />}
    {/* maisons mitoyennes en brique */}
    {Array.from({length: 5}).map((_, i) => (
      <g key={i} transform={`translate(${i * 220 - 10} 0)`}>
        <rect x={0} y={900} width={220} height={700} fill={i % 2 ? '#7A3A2A' : '#6A3226'} stroke="#2A140E" strokeWidth={5} />
        <path d="M-10 905 L110 820 L230 905Z" fill="#2A2A30" />
        <rect x={130} y={780} width={30} height={70} fill="#3A2A22" />
        <rect x={30} y={980} width={70} height={100} fill={night ? ((i + 1) % 3 ? '#141820' : K.gold) : '#F4D08A'} />
        <rect x={120} y={1300} width={70} height={300} fill="#2A1A14" />
        <rect x={30} y={1180} width={70} height={100} fill={night ? '#141820' : '#F4D08A'} />
      </g>
    ))}
    <rect y={1600} width={1080} height={320} fill="#3A3A40" />
    <rect width={1080} height={700} fill="url(#topFade)" />
  </g>
);

export const SCENES_CAG: Record<string, (p: SceneProps) => Out> = {
  // HOOK (clair) : contre le mur blanc, cagoulé, le grésillement ; un soldat te remet en position (coups calés sur les zooms)
  cHook: ({t, d}) => {
    const hits = [0.85, 1.4, d - 0.6];
    const dt = lastHit(t, hits);
    return {
      el: (
        <g>
          <WhiteRoom t={t} noise={1} />
          <AtWall t={t} heat={0.7} shake={dt < 0.4 ? 1 : 0.3} />
          <Soldier x={dt < 0.3 ? 300 : 230} t={t} armR={dt < 0.3 ? 100 : 30} />
          {dt < 0.4 && <Waves x={WX + 120} y={WHEAD[1] + 100} t={dt} side={1} s={1.1} />}
          {dt < 0.08 && <rect x={-300} y={-300} width={1680} height={2520} fill="#fff" opacity={0.35} />}
        </g>
      ),
      zoom: [WX, WHEAD[1] + 120, 1, 1],
      shake: dt < 0.2 ? 14 : 0,
    };
  },

  irlande: ({t}) => ({
    el: (
      <g>
        <Belfast t={t} />
        <Crowd y={1760} n={7} seed={51} t={t} color="#1A1414" />
      </g>
    ),
    zoom: [540, 1100, 1.0, 1.1],
  }),

  // arrestation de nuit, en pyjama ; ton nom sur une liste
  arrestation6: ({t, m}) => {
    const liste = m.liste ?? 2.8;
    if (t > liste - 0.2) {
      return {
        el: (
          <g>
            <rect width={1080} height={1920} fill="#2A2A30" />
            <Parchment x={540} y={1150} w={700} h={980} rot={-2} lines={0}>
              <text x={0} y={-390} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={48} fill={K.ink}>INTERNEMENT — 9 AOÛT 1971</text>
              {Array.from({length: 12}).map((_, i) => (
                <g key={i}>
                  <text x={-280} y={-300 + i * 62} fontFamily="Georgia, serif" fontSize={34} fill={K.ink}>{i + 1}.</text>
                  <path d={`M-220 ${-310 + i * 62} q20 -14 40 0 t40 -6 q25 -12 45 2 t50 -6 q20 8 ${70 + (i * 41) % 120} -4`} stroke={K.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
                </g>
              ))}
              {t > liste && (
                <rect x={-300} y={-300 + 6 * 62 - 44} width={600} height={64} rx={12} fill="none" stroke={K.red} strokeWidth={9} strokeDasharray={1400} strokeDashoffset={1400 * (1 - easeOut((t - liste) / 0.4))} filter="url(#glow)" />
              )}
            </Parchment>
          </g>
        ),
        zoom: [540, 1100, 1.05, 1.15],
      };
    }
    const k = ease(clamp01((t - 0.3) / 0.9));
    return {
      el: (
        <g>
          <Belfast t={t} night />
          <circle cx={150} cy={1500} r={260} fill="#FFF4C8" opacity={0.18} />
          {/* Land Rover */}
          <g transform="translate(620 1500)">
            <path d="M0 0 L40 -170 L380 -170 L420 -60 L460 -50 L460 100 L-20 100 L-20 0Z" fill="#4A5A36" stroke="#1E2416" strokeWidth={5} />
            <rect x={60} y={-150} width={130} height={80} fill="#2A3442" />
            <circle cx={70} cy={104} r={48} fill="#111" />
            <circle cx={360} cy={104} r={48} fill="#111" />
            <circle cx={450} cy={20} r={18} fill="#FFF4C8" filter="url(#glow)" />
          </g>
          <Soldier x={lerp(180, 360, k)} y={1780} t={t} armR={100} walk={t * 7} />
          <Toi pose={mixPose(POSES.stand, POSES.tied, 1)} x={lerp(300, 480, k)} y={1800} s={0.82} costume={PYJ} mood="fear" look={[-1, 0]} />
          <Soldier x={lerp(420, 600, k)} y={1780} t={t} armL={100} walk={t * 7 + 2} flip />
        </g>
      ),
      zoom: [540, 1350, 1.0, 1.08],
    };
  },

  // le sac sur la tête ; tu ne verras plus rien
  sac: ({t, m}) => {
    const sac = m.sac ?? 0.4;
    const rien = m.rien ?? 2;
    const drop = clamp01((t - sac) / 0.35);
    const head: [number, number] = [540, 1120];
    return {
      el: (
        <g>
          <WhiteRoom t={t} />
          <Toi pose={POSES.stand} x={540} y={1120 + 560 * 1.2} s={1.2} costume={PYJ} mood="fear" look={[0, 0]} />
          <Person x={820} y={1800} s={0.95} robe={SOLDIER.robe} hat={SOLDIER.hat} hatColor={SOLDIER.hatColor} armL={160} armR={150} flip />
          <Sack cx={head[0]} cy={head[1] - 14} s={1.2 * 0.95} drop={drop} />
          {t > rien && <rect width={1080} height={1920} fill="#000" opacity={0.85 * easeOut((t - rien) / 0.5)} />}
        </g>
      ),
      zoom: [540, 1150, 1.3, 1.45],
    };
  },

  // contre le mur, jambes écartées, bras tendus, le bout des doigts ; si tu bouges, on te remet en position
  mur: ({t, m}) => {
    const doigts = m.doigts ?? 3.6;
    const bouge = m.bouges ?? 4.6;
    const dt = t - bouge;
    const k = ease(clamp01(t / 0.8));
    return {
      el: (
        <g>
          <WhiteRoom t={t} />
          <AtWall t={t} sag={lerp(0.8, 0, k) + (dt > 0 && dt < 0.4 ? 0.3 * Math.sin(dt * 8) : 0)} />
          <Soldier x={dt > 0 ? lerp(160, 300, clamp01(dt / 0.3)) : 160} t={t} armR={dt > 0.2 && dt < 0.8 ? 100 : 20} />
          {t > doigts - 0.2 && t < bouge && [-1, 1].map((sd) => (
            <circle key={sd} cx={WX + sd * 230 * WS} cy={WY - 650 * WS} r={44} fill="none" stroke={K.red} strokeWidth={7} filter="url(#glow)" opacity={clamp01((t - doigts + 0.2) / 0.2)} />
          ))}
        </g>
      ),
      zoom: t > doigts - 0.3 && t < bouge ? [WX + 230, WY - 650 * WS, 1.7, 1.8] : [540, 1250, 1.0, 1.06],
      shake: dt > 0 && dt < 0.2 ? 10 : 0,
    };
  },

  // le bruit commence : haut-parleur, grésillement, « une radio entre deux stations »
  bruit: ({t, m}) => {
    const radio = m.radio ?? 2.7;
    const on = clamp01((t - 0.2) / 0.3);
    return {
      el: (
        <g>
          <WhiteRoom t={t} noise={on} />
          <AtWall t={t} shake={on * 0.4} />
          <g transform="translate(870 420)">
            <rect x={-90} y={-70} width={180} height={140} rx={16} fill="#2A2A2E" />
            <circle r={52} fill="#111" stroke="#444" strokeWidth={6} />
            <circle r={18 + 6 * Math.sin(t * 40)} fill="#333" />
          </g>
          {on > 0 && [0, 1, 2, 3].map((i) => {
            const k = (t * 1.5 + i / 4) % 1;
            return <circle key={i} cx={870} cy={420} r={80 + k * 520} fill="none" stroke={K.red} strokeWidth={8} opacity={(1 - k) * 0.8 * on} />;
          })}
          {t > radio && (
            <g transform={`translate(540 980) scale(${pop((t - radio) / 0.4)})`}>
              <rect x={-260} y={-70} width={520} height={140} rx={20} fill="#3A2A20" stroke="#1A120C" strokeWidth={6} />
              <rect x={-220} y={-40} width={300} height={60} rx={8} fill="#F4E0A0" />
              {Array.from({length: 11}).map((_, i) => <line key={i} x1={-210 + i * 28} y1={-30} x2={-210 + i * 28} y2={i % 2 ? -10 : 0} stroke="#3A2A20" strokeWidth={3} />)}
              <line x1={-70 + Math.sin(t * 7) * 60} y1={-42} x2={-70 + Math.sin(t * 7) * 60} y2={22} stroke={K.red} strokeWidth={5} />
              <circle cx={170} cy={-10} r={36} fill="#1A120C" />
            </g>
          )}
        </g>
      ),
      zoom: [700, 900, 1.0, 1.08],
      shake: on * 3,
    };
  },

  // heure 6 : bras qui brûlent, doigts qui gonflent ; tu comptes les secondes
  c6: ({t, m}) => {
    const sec = m.secondes ?? 2.5;
    const swell = clamp01((t - 1.4) / 0.6);
    return {
      el: (
        <g>
          <WhiteRoom t={t} noise={0.6} />
          <AtWall t={t} heat={0.6 + 0.4 * Math.sin(t * 6)} shake={0.4} />
          {[-1, 1].map((sd) => <circle key={sd} cx={WX + sd * 230 * WS} cy={WY - 650 * WS} r={22 + 16 * swell} fill="#C8423A" stroke={K.red} strokeWidth={5} filter="url(#glowS)" opacity={0.4 + 0.5 * swell} />)}
          {t > sec && (
            <text x={540} y={1500} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={160} fill="#fff" stroke="#000" strokeWidth={6} opacity={0.9}>{Math.floor((t - sec) * 1.6) % 60 + 1}</text>
          )}
        </g>
      ),
      zoom: t < 1.4 ? [WX, WY - 600, 1.15, 1.2] : [WX + 230, WY - 650 * WS, 1.5, 1.6],
    };
  },

  // heure 12 : tu t'écroules, on te relève ; presque rien à boire
  c12: ({t, m}) => {
    const fall = m.ecroules ?? 1.9;
    const up = m.releve ?? 2.6;
    const boire = m.boire ?? 3.9;
    const down = t < fall ? 0 : t < up ? easeOut((t - fall) / 0.3) : 1 - ease(clamp01((t - up) / 0.6));
    return {
      el: (
        <g>
          <WhiteRoom t={t} noise={0.6} />
          <g transform={`translate(0 ${down * 160}) rotate(${down * 10} ${WX} ${WY})`}>
            <AtWall t={t} sag={down} heat={0.8} />
          </g>
          <Soldier x={lerp(160, 360, clamp01((t - up + 0.3) / 0.3))} t={t} armR={t > up - 0.1 ? 120 : 20} />
          <Soldier x={lerp(940, 720, clamp01((t - up + 0.3) / 0.3))} t={t} armR={t > up - 0.1 ? 120 : 20} flip />
          {t > boire - 0.3 && (
            <g transform={`translate(540 1000) scale(${pop((t - boire + 0.3) / 0.4)})`}>
              <path d="M-80 -110 L80 -110 L64 110 L-64 110Z" fill="#E8F4FF" opacity={0.6} stroke="#9AB8D8" strokeWidth={6} />
              <path d="M-66 84 L66 84 L64 110 L-64 110Z" fill="#7AC0F0" />
            </g>
          )}
          {down > 0.5 && t < up && <rect x={-300} y={-300} width={1680} height={2520} fill="#fff" opacity={0.2} />}
        </g>
      ),
      zoom: [540, 1250, 1.0, 1.08],
      shake: t > fall && t < fall + 0.2 ? 16 : 0,
    };
  },

  // heure 24 : le bruit entre dans ta tête… ou vient de toi
  c24: ({t, m}) => {
    const toi = m.toi ?? 3.4;
    const inward = t < toi;
    return {
      el: (
        <g>
          <WhiteRoom t={t} noise={1} />
          <AtWall t={t} heat={0.6} shake={0.6} />
          {[0, 1, 2, 3, 4].map((i) => {
            const k = (t * 1.2 + i / 5) % 1;
            const r = inward ? lerp(620, 60, k) : lerp(60, 620, k);
            return <circle key={i} cx={WHEAD[0]} cy={WHEAD[1]} r={r} fill="none" stroke={K.red} strokeWidth={10} opacity={inward ? k : 1 - k} filter="url(#glowS)" />;
          })}
        </g>
      ),
      zoom: [WHEAD[0], WHEAD[1] + 80, 1.25, 1.45],
      shake: 4,
    };
  },

  // heure 48 : sous le sac, des formes, des visages ; tes yeux ouverts ou fermés ?
  c48: ({t, m}) => {
    const vis = m.visages ?? 2.2;
    const yeux = m.yeux ?? 3.5;
    const blink = t > yeux ? (Math.sin(t * 9) > 0.3 ? 1 : 0) : 0;
    return {
      el: (
        <g>
          {/* l'intérieur du sac : toile en gros plan, lumière à travers */}
          <rect width={1080} height={1920} fill="#2A1C10" />
          {Array.from({length: 40}).map((_, i) => <line key={i} x1={0} y1={i * 50} x2={1080} y2={i * 50 + 10} stroke="#4A3418" strokeWidth={14} opacity={0.6} />)}
          {Array.from({length: 22}).map((_, i) => <line key={i} x1={i * 50} y1={0} x2={i * 50 + 10} y2={1920} stroke="#3A2810" strokeWidth={14} opacity={0.5} />)}
          <circle cx={540} cy={500} r={420} fill="#C8A060" opacity={0.18} filter="url(#blur20)" />
          {t > 0.6 && [[300, 900, 0], [780, 1100, 0.6], [520, 1450, 1.2]].map(([x, y, dl], i) => {
            const show = t > vis - 1.2 + dl;
            const o = show ? 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + i)) : 0;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${1.6 + 0.2 * Math.sin(t + i)})`} opacity={o}>
                <ellipse rx={90} ry={115} fill="#E8D8C0" filter="url(#blur6)" />
                <ellipse cx={-32} cy={-14} rx={16} ry={10} fill="#000" />
                <ellipse cx={32} cy={-14} rx={16} ry={10} fill="#000" />
                <path d="M-30 50 Q0 30 30 50" stroke="#000" strokeWidth={8} fill="none" />
              </g>
            );
          })}
          {blink ? <rect width={1080} height={1920} fill="#000" opacity={0.9} /> : null}
        </g>
      ),
      zoom: [540, 1100, 1.0, 1.1],
    };
  },

  // jour 4 : tu ne sais plus depuis combien de temps ; tu parles tout seul
  j4: ({t, m}) => {
    const parle = m.parles ?? 2.3;
    return {
      el: (
        <g>
          <WhiteRoom t={t} noise={0.5} />
          {/* traits de jours effacés sur le mur */}
          {Array.from({length: 9}).map((_, i) => <line key={i} x1={160 + i * 30} y1={700} x2={170 + i * 30} y2={820} stroke="#5A544A" strokeWidth={8} opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 3 + i))} />)}
          <text x={300} y={900} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={120} fill={K.red}>?</text>
          <g transform="translate(0 0)">
            <AtWall t={t} sag={0.55} heat={0.8} shake={0.5} />
          </g>
          {t > parle && ['… maman ?', '… 3… 4…', '… pardon'].map((txt, i) => (
            <g key={i} opacity={clamp01((t - parle - i * 0.45) / 0.2)}>
              <Bubble x={[760, 300, 780][i]} y={[880, 1080, 1260][i]} t={t - parle - i * 0.45} text={txt} w={320} />
            </g>
          ))}
        </g>
      ),
      zoom: [540, 1200, 1.0, 1.08],
    };
  },

  // jour 7 : on t'enlève le sac, la lumière te brûle les yeux ; tu as perdu des kilos
  j7c: ({t, m}) => {
    const lum = m.lumiere ?? 1.4;
    const kg = m.kilos ?? 3.2;
    const lift = clamp01((t - 0.3) / 0.4);
    const head: [number, number] = [540, 1120];
    const thin = t > kg - 0.3 ? 0.84 : 1;
    return {
      el: (
        <g>
          <WhiteRoom t={t} />
          <g transform={`translate(540 0) scale(${thin} 1) translate(-540 0)`}>
            <Toi pose={POSES.stand} x={540} y={1120 + 560 * 1.2} s={1.2} costume={PYJ} mood={t > lum ? 'pain' : 'sad'} lids={t > lum ? 0.8 : 0.3} look={[0, 0]} />
          </g>
          {lift < 1 && <Sack cx={head[0]} cy={head[1] - 14 - lift * 300} s={1.14} />}
          {t > lum && <rect width={1080} height={1920} fill="#fff" opacity={0.85 * (1 - clamp01((t - lum) / 1.2))} />}
          {t > kg && (
            <g transform={`translate(540 1500) scale(${pop((t - kg) / 0.4)})`}>
              <rect x={-170} y={-60} width={340} height={110} rx={14} fill={K.night} stroke={K.red} strokeWidth={5} />
              <text x={0} y={20} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={70} fill={K.red}>− KILOS</text>
            </g>
          )}
        </g>
      ),
      zoom: [540, 1150, 1.25, 1.35],
    };
  },

  // « les cinq techniques » : les 5 icônes ; 14 hommes
  cinq: ({t, m}) => {
    const k5 = m.techniques ?? 1.4;
    const ICONS = ['CAGOULE', 'BRUIT', 'MUR', 'SANS SOMMEIL', 'SANS MANGER'];
    return {
      el: (
        <g>
          <rect width={1080} height={1920} fill="#2E3428" />
          <Parchment x={540} y={1150} w={800} h={1060} rot={-1.5}>
            <text x={0} y={-420} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={60} fill={K.ink}>LES 5 TECHNIQUES</text>
            <text x={0} y={-360} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={34} fill={K.red}>SECRET</text>
            {ICONS.map((ic, i) => (
              <g key={i} opacity={clamp01((t - k5 - i * 0.2) / 0.2)} transform={`translate(0 ${-250 + i * 140})`}>
                <circle cx={-260} cy={0} r={44} fill={K.red} />
                <text x={-260} y={16} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={44} fill="#fff">{i + 1}</text>
                <text x={-190} y={18} fontFamily={FONTC} fontWeight={900} fontSize={60} fill={K.ink}>{ic}</text>
              </g>
            ))}
          </Parchment>
        </g>
      ),
      zoom: [540, 1150, 1.0, 1.08],
    };
  },

  // 7 ans plus tard : la Cour ; « inhumain et dégradant »… « mais pas de la torture »
  cour: ({t, m}) => {
    const inh = m.inhumain ?? 3;
    const tor = m.torture ?? 5.3;
    return {
      el: (
        <g>
          <Court t={t} />
          {Array.from({length: 7}).map((_, i) => <Person key={i} x={150 + i * 130} y={1180} s={0.42} robe="#1E1E3A" hat="none" />)}
          <rect x={120} y={1180} width={840} height={260} rx={8} fill="url(#woodGrad)" stroke="#2A1A10" strokeWidth={8} />
          <g transform="translate(540 760)">
            <circle r={70} fill="#1E3A8A" />
            {Array.from({length: 12}).map((_, i) => <circle key={i} cx={50 * Math.cos((i * Math.PI) / 6)} cy={50 * Math.sin((i * Math.PI) / 6)} r={7} fill={K.gold} />)}
          </g>
          {t > inh && (
            <g transform={`translate(540 1580) rotate(-6) scale(${lerp(2, 1, easeOut((t - inh) / 0.25))})`} opacity={clamp01((t - inh) / 0.1)}>
              <rect x={-420} y={-70} width={840} height={130} rx={12} fill="#000000AA" stroke="#fff" strokeWidth={8} />
              <text x={0} y={30} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={70} fill="#fff">INHUMAIN ET DÉGRADANT</text>
            </g>
          )}
          {t > tor && (
            <g transform={`translate(540 1000) rotate(-10) scale(${lerp(2.2, 1, easeOut((t - tor) / 0.25))})`} opacity={clamp01((t - tor) / 0.1)}>
              <rect x={-300} y={-80} width={600} height={150} rx={12} fill="#000000AA" stroke={K.red} strokeWidth={12} />
              <text x={0} y={30} textAnchor="middle" fontFamily={FONTC} fontWeight={900} fontSize={100} fill={K.red}>TORTURE</text>
              <line x1={-280} y1={-60} x2={280} y2={50} stroke={K.red} strokeWidth={16} />
            </g>
          )}
        </g>
      ),
      zoom: [540, 1250, 1.0, 1.08],
      shake: (t > inh && t < inh + 0.2) || (t > tor && t < tor + 0.2) ? 12 : 0,
    };
  },
};
