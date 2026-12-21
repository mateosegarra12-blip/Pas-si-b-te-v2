// « TOI » : le condamné en radiographie (peau sombre translucide, squelette blanc, néon rouge).
// Origine = entre les pieds, au sol. Hauteur ≈ 620 px à l'échelle 1.
import React from 'react';
import {K, lerp} from './theme';

export type P = [number, number];
export type Pose = {
  head: P; neck: P;
  shL: P; shR: P; elL: P; elR: P; haL: P; haR: P;
  hipL: P; hipR: P; knL: P; knR: P; ftL: P; ftR: P;
  tilt?: number; // inclinaison de la tête (degrés)
  armsBehind?: boolean;
};

export const POSES: Record<string, Pose> = {
  stand: {
    head: [0, -560], neck: [0, -490],
    shL: [-62, -468], shR: [62, -468], elL: [-82, -350], elR: [82, -350], haL: [-88, -235], haR: [88, -235],
    hipL: [-32, -270], hipR: [32, -270], knL: [-36, -138], knR: [36, -138], ftL: [-40, 0], ftR: [40, 0],
  },
  shrug: {
    head: [0, -565], neck: [0, -490],
    shL: [-64, -478], shR: [64, -478], elL: [-120, -390], elR: [120, -390], haL: [-150, -455], haR: [150, -455],
    hipL: [-32, -270], hipR: [32, -270], knL: [-36, -138], knR: [36, -138], ftL: [-40, 0], ftR: [40, 0],
  },
  limp: {
    head: [10, -540], neck: [4, -484], tilt: 14,
    shL: [-60, -456], shR: [62, -452], elL: [-70, -335], elR: [74, -333], haL: [-72, -215], haR: [78, -213],
    hipL: [-32, -270], hipR: [32, -270], knL: [-36, -138], knR: [36, -138], ftL: [-40, 0], ftR: [40, 0],
  },
  // estrapade : poignets liés dans le dos, tirés vers le haut (vue de face, bras derrière le corps)
  hang: {
    head: [0, -520], neck: [0, -462], tilt: 22, armsBehind: true,
    shL: [-58, -452], shR: [58, -452], elL: [-120, -560], elR: [120, -560], haL: [-14, -660], haR: [14, -660],
    hipL: [-30, -250], hipR: [30, -250], knL: [-40, -120], knR: [26, -118], ftL: [-30, 10], ftR: [34, 14],
  },
  hangDrop: {
    head: [0, -505], neck: [0, -456], tilt: 34, armsBehind: true,
    shL: [-62, -446], shR: [62, -446], elL: [-130, -572], elR: [130, -572], haL: [-10, -664], haR: [10, -664],
    hipL: [-30, -246], hipR: [30, -246], knL: [-44, -112], knR: [40, -110], ftL: [-38, 20], ftR: [44, 22],
  },
  tied: {
    head: [0, -560], neck: [0, -490], armsBehind: true,
    shL: [-58, -466], shR: [58, -466], elL: [-50, -360], elR: [50, -360], haL: [-8, -290], haR: [8, -290],
    hipL: [-32, -270], hipR: [32, -270], knL: [-36, -138], knR: [36, -138], ftL: [-40, 0], ftR: [40, 0],
  },
  // vu de dos : mains croisées dans le bas du dos (les bras passent devant le torse)
  tiedBack: {
    head: [0, -560], neck: [0, -490],
    shL: [-62, -466], shR: [62, -466], elL: [-78, -360], elR: [78, -360], haL: [-14, -292], haR: [14, -292],
    hipL: [-32, -270], hipR: [32, -270], knL: [-36, -138], knR: [36, -138], ftL: [-40, 0], ftR: [40, 0],
  },
  sitFloor: {
    head: [0, -400], neck: [0, -332], tilt: 8,
    shL: [-60, -312], shR: [60, -312], elL: [-92, -210], elR: [92, -210], haL: [-60, -130], haR: [60, -130],
    hipL: [-34, -110], hipR: [34, -110], knL: [-90, -150], knR: [90, -150], ftL: [-120, -10], ftR: [120, -10],
  },
  write: {
    head: [10, -545], neck: [4, -478], tilt: 16,
    shL: [-60, -456], shR: [64, -456], elL: [-90, -350], elR: [95, -352], haL: [-40, -300], haR: [40, -300],
    hipL: [-32, -270], hipR: [32, -270], knL: [-36, -138], knR: [36, -138], ftL: [-40, 0], ftR: [40, 0],
  },
  writeLimp: {
    head: [10, -540], neck: [4, -478], tilt: 20,
    shL: [-58, -452], shR: [62, -450], elL: [-74, -345], elR: [84, -340], haL: [-46, -262], haR: [30, -268],
    hipL: [-32, -270], hipR: [32, -270], knL: [-36, -138], knR: [36, -138], ftL: [-40, 0], ftR: [40, 0],
  },
};

const mixP = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const o: any = {};
  for (const k of Object.keys(a) as (keyof Pose)[]) {
    const va: any = a[k];
    const vb: any = b[k];
    if (Array.isArray(va)) o[k] = mixP(va, vb, t);
    else if (typeof va === 'number') o[k] = lerp(va, vb ?? 0, t);
    else o[k] = t < 0.5 ? va : vb;
  }
  if (o.tilt === undefined) o.tilt = lerp(a.tilt ?? 0, b.tilt ?? 0, t);
  return o as Pose;
};

// marche : on fait balancer jambes et bras autour de la pose debout
export const walkPose = (phase: number): Pose => {
  const s = Math.sin(phase);
  const b = POSES.stand;
  return {
    ...b,
    head: [0, -560 - Math.abs(s) * 6], neck: [0, -490 - Math.abs(s) * 6],
    elL: [-82 + s * 14, -350], haL: [-88 + s * 30, -238],
    elR: [82 - s * 14, -350], haR: [88 - s * 30, -238],
    knL: [-36 + s * 22, -140], ftL: [-40 + s * 44, -Math.max(0, s) * 22],
    knR: [36 - s * 22, -140], ftR: [40 - s * 44, -Math.max(0, -s) * 22],
  };
};

const Limb: React.FC<{a: P; b: P; c: P; w: number; cloth?: string}> = ({a, b, c, w, cloth}) => {
  const d = `M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]}`;
  return (
    <g>
      <path d={d} stroke={K.red} strokeWidth={w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#glowS)" />
      <path d={d} stroke={cloth ?? K.body} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.96} />
    </g>
  );
};

const Bone: React.FC<{a: P; b: P; w: number}> = ({a, b, w}) => {
  // os un peu raccourcis aux extrémités + petites têtes d'articulation
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const k = 0.06;
  const a2: P = [a[0] + dx * k, a[1] + dy * k];
  const b2: P = [b[0] - dx * k, b[1] - dy * k];
  return (
    <g>
      <line x1={a2[0]} y1={a2[1]} x2={b2[0]} y2={b2[1]} stroke={K.bone} strokeWidth={w} strokeLinecap="round" />
      <circle cx={a2[0]} cy={a2[1]} r={w * 0.72} fill={K.bone} />
      <circle cx={b2[0]} cy={b2[1]} r={w * 0.72} fill={K.bone} />
    </g>
  );
};

export type Costume = {
  torso?: string; // couleur du vêtement (translucide)
  legs?: string;
  hat?: 'berretto' | 'none';
  hatColor?: string;
};

export const Toi: React.FC<{
  pose: Pose;
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  costume?: Costume;
  look?: [number, number]; // direction du regard (-1..1)
  mood?: 'fear' | 'pain' | 'defiant' | 'calm' | 'sad';
  beat?: number; // 0..1 battement du cœur
  heatShoulders?: number; // 0..1 douleur aux épaules
  chains?: boolean;
  back?: boolean; // vu de dos : pas de visage, bras devant le torse
}> = ({pose: p, x, y, s = 1, flip, costume = {}, look = [0, 0], mood = 'calm', beat = 0, heatShoulders = 0, chains, back}) => {
  const tilt = p.tilt ?? 0;
  const torso = `M${p.shL[0] - 8} ${p.shL[1] - 4} Q${p.neck[0]} ${p.neck[1] + 4} ${p.shR[0] + 8} ${p.shR[1] - 4} L${p.hipR[0] + 16} ${p.hipR[1] + 18} Q${(p.hipL[0] + p.hipR[0]) / 2} ${p.hipL[1] + 34} ${p.hipL[0] - 16} ${p.hipL[1] + 18} Z`;
  const pelvis: P = [(p.hipL[0] + p.hipR[0]) / 2, (p.hipL[1] + p.hipR[1]) / 2];
  const arms = (
    <g>
      <Limb a={p.shL} b={p.elL} c={p.haL} w={48} cloth={costume.torso} />
      <Limb a={p.shR} b={p.elR} c={p.haR} w={48} cloth={costume.torso} />
      <Bone a={p.shL} b={p.elL} w={9} />
      <Bone a={p.elL} b={p.haL} w={7} />
      <Bone a={p.shR} b={p.elR} w={9} />
      <Bone a={p.elR} b={p.haR} w={7} />
      <circle cx={p.haL[0]} cy={p.haL[1]} r={13} fill={K.bone} opacity={0.9} />
      <circle cx={p.haR[0]} cy={p.haR[1]} r={13} fill={K.bone} opacity={0.9} />
    </g>
  );
  // regard
  const ex = look[0] * 7;
  const ey = look[1] * 6;
  const brow =
    mood === 'fear' ? {l: 'M-48 -44 L-12 -58', r: 'M48 -44 L12 -58'} :
    mood === 'pain' ? {l: 'M-50 -60 L-12 -44', r: 'M50 -60 L12 -44'} :
    mood === 'defiant' ? {l: 'M-50 -62 L-10 -48', r: 'M50 -62 L10 -48'} :
    mood === 'sad' ? {l: 'M-48 -46 L-12 -58', r: 'M48 -46 L12 -58'} : {l: 'M-48 -56 L-12 -56', r: 'M48 -56 L12 -56'};
  const eyeH = mood === 'pain' ? 9 : mood === 'defiant' ? 14 : 22;
  const heartS = 1 + beat * 0.22;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={110} ry={16} fill="#000" opacity={0.35} />
      {p.armsBehind && !back && arms}
      {/* jambes */}
      <Limb a={p.hipL} b={p.knL} c={p.ftL} w={62} cloth={costume.legs} />
      <Limb a={p.hipR} b={p.knR} c={p.ftR} w={62} cloth={costume.legs} />
      {/* torse */}
      <path d={torso} fill={K.red} filter="url(#glow)" opacity={0.95} />
      <path d={torso} fill={costume.torso ?? K.body} opacity={0.93} transform={`translate(${pelvis[0] * 0.04} 0)`} />
      {/* os des jambes */}
      <Bone a={p.hipL} b={p.knL} w={11} />
      <Bone a={p.knL} b={p.ftL} w={9} />
      <Bone a={p.hipR} b={p.knR} w={11} />
      <Bone a={p.knR} b={p.ftR} w={9} />
      <ellipse cx={p.ftL[0] - 6} cy={p.ftL[1] - 6} rx={24} ry={10} fill={K.bone} />
      <ellipse cx={p.ftR[0] + 6} cy={p.ftR[1] - 6} rx={24} ry={10} fill={K.bone} />
      {/* bassin */}
      <path d={`M${pelvis[0] - 50} ${pelvis[1] - 16} Q${pelvis[0]} ${pelvis[1] - 50} ${pelvis[0] + 50} ${pelvis[1] - 16} Q${pelvis[0] + 44} ${pelvis[1] + 24} ${pelvis[0]} ${pelvis[1] + 28} Q${pelvis[0] - 44} ${pelvis[1] + 24} ${pelvis[0] - 50} ${pelvis[1] - 16}Z`} fill={K.bone} stroke={K.boneShade} strokeWidth={3} />
      {/* colonne + côtes */}
      <line x1={p.neck[0]} y1={p.neck[1] + 10} x2={pelvis[0]} y2={pelvis[1] - 30} stroke={K.bone} strokeWidth={15} strokeDasharray="17 6" />
      <g stroke={K.bone} strokeWidth={6.5} fill="none" strokeLinecap="round" opacity={0.82} transform={`translate(${p.neck[0]} ${p.neck[1]})`}>
        {[40, 70, 100, 130, 158].map((yy, i) => (
          <g key={i}>
            <path d={`M0 ${yy} Q-58 ${yy - 2} -${56 - i * 3} ${yy + 30}`} />
            <path d={`M0 ${yy} Q58 ${yy - 2} ${56 - i * 3} ${yy + 30}`} />
          </g>
        ))}
        <path d="M-60 22 L-6 14 M60 22 L6 14" strokeWidth={10} />
      </g>
      {/* cœur */}
      <g transform={`translate(${p.neck[0] - 18} ${p.neck[1] + 88}) scale(${1.25 * heartS})`}>
        <path d="M0 8 C0 -6 -20 -6 -20 8 C-20 18 0 28 0 34 C0 28 20 18 20 8 C20 -6 0 -6 0 8Z" fill="#E0202E" opacity={0.92} filter="url(#glowS)" />
      </g>
      {/* douleur aux épaules */}
      {heatShoulders > 0 && (
        <g opacity={heatShoulders}>
          <circle cx={p.shL[0]} cy={p.shL[1]} r={62} fill="url(#heat)" />
          <circle cx={p.shR[0]} cy={p.shR[1]} r={62} fill="url(#heat)" />
        </g>
      )}
      {(!p.armsBehind || back) && arms}
      {/* chaînes */}
      {chains && (
        <g fill="none" stroke="#9A9AA2" strokeWidth={7}>
          <ellipse cx={p.ftL[0]} cy={p.ftL[1] - 22} rx={30} ry={13} />
          <ellipse cx={p.ftR[0]} cy={p.ftR[1] - 22} rx={30} ry={13} />
          {[-1, 0, 1, 2].map((i) => (
            <ellipse key={i} cx={p.ftL[0] + 30 + i * 0} cy={p.ftL[1] - 10} rx={0} ry={0} />
          ))}
          <path d={`M${p.ftL[0] + 28} ${p.ftL[1] - 18} Q${(p.ftL[0] + p.ftR[0]) / 2} ${p.ftL[1] + 18} ${p.ftR[0] - 28} ${p.ftR[1] - 18}`} strokeDasharray="20 6" strokeWidth={9} />
        </g>
      )}
      {/* tête */}
      <g transform={`translate(${p.head[0]} ${p.head[1]}) rotate(${tilt})`}>
        <ellipse cx={0} cy={0} rx={72} ry={84} fill={K.red} filter="url(#glow)" />
        <ellipse cx={0} cy={0} rx={68} ry={80} fill={K.body} />
        {back ? (
          <g>
            <path d="M-56 -10 Q-56 -80 2 -80 Q60 -80 58 -10 Q58 40 30 60 L-26 60 Q-56 40 -56 -10Z" fill="url(#boneGrad)" stroke={K.boneShade} strokeWidth={3} />
            {costume.hat === 'berretto' && <path d="M-62 -52 Q-60 -112 6 -114 Q72 -112 66 -52 Q34 -70 2 -71 Q-32 -70 -62 -52Z" fill={costume.hatColor ?? K.redDeep} stroke="#3A0A0C" strokeWidth={4} />}
          </g>
        ) : (<g>
        {/* crâne */}
        <path d="M-56 -18 Q-54 -78 2 -78 Q58 -78 58 -18 Q60 28 42 46 L38 74 L-34 74 L-40 46 Q-60 26 -56 -18Z" fill="url(#boneGrad)" stroke={K.boneShade} strokeWidth={3} />
        <ellipse cx={-24} cy={-8} rx={21} ry={25} fill="#2A1612" />
        <ellipse cx={24} cy={-8} rx={21} ry={25} fill="#2A1612" />
        <ellipse cx={-22 + ex} cy={-6 + ey} rx={13} ry={Math.min(13, eyeH * 0.6)} fill="#fff" />
        <ellipse cx={22 + ex} cy={-6 + ey} rx={13} ry={Math.min(13, eyeH * 0.6)} fill="#fff" />
        <circle cx={-20 + ex * 1.4} cy={-5 + ey} r={5.5} fill="#000" />
        <circle cx={24 + ex * 1.4} cy={-5 + ey} r={5.5} fill="#000" />
        <g stroke={K.red} strokeWidth={7} strokeLinecap="round">
          <path d={brow.l} />
          <path d={brow.r} />
        </g>
        <path d="M0 18 L-9 36 L9 36Z" fill="#2A1612" />
        <g fill="#fff" stroke="#9C8E7E" strokeWidth={2}>
          {[-30, -18, -6, 6, 18].map((xx) => (
            <rect key={xx} x={xx} y={mood === 'pain' ? 48 : 50} width={12} height={mood === 'pain' ? 22 : 18} rx={2} />
          ))}
        </g>
        {costume.hat === 'berretto' && (
          <path d="M-62 -52 Q-60 -112 6 -114 Q72 -112 66 -52 Q34 -70 2 -71 Q-32 -70 -62 -52Z" fill={costume.hatColor ?? K.redDeep} stroke="#3A0A0C" strokeWidth={4} />
        )}
        </g>)}
      </g>
    </g>
  );
};
