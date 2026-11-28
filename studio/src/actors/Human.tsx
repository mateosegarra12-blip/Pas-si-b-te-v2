import React from 'react';
import {C, STROKE} from '../brand';
import {Brow, Eye, FaceP, MouthV2, Sweat} from '../kit/face2';
import type {Params} from '../engine/rig';

// Humain V2.1 — caricature ado/adulte : grosse tête, nez, sourcils épais,
// bras articulés (épaule + coude), jambes avec cycle de marche, position assise.

// Préréglages de bras : angle épaule (0 = le long du corps, + = vers l'extérieur) et coude
export const ARM: Record<string, [number, number]> = {
  down: [10, 6], hips: [48, -100], up: [165, 6], cheer: [150, -20], wave: [150, 35], shrug: [62, 105], point: [92, 0],
  defend: [35, -150], eat: [25, -165], scratch: [150, -125], facepalm: [28, -172], hold: [30, -80], cross: [40, -135], reach: [70, -10],
};

export const humanDefaults: Params = {
  lean: 0, tilt: 0, squash: 1, lookX: 0, lookY: 0, lid: 0, brow: 0, browTilt: 0, mouth: 'smile', open: 0.2, pupil: 1,
  armL: 'down', armR: 'down', sit: 0, mask: 0, shades: 0, sweat: 0, bumps: 0, red: 0,
};

export const normalizeHuman = (p: Params): Params => {
  const o = {...p};
  for (const side of ['armL', 'armR']) {
    const v = o[side];
    if (typeof v === 'string' && ARM[v]) {
      o[side + 'S'] = ARM[v][0];
      o[side + 'E'] = ARM[v][1];
      o[side + 'Wave'] = v === 'wave' ? 1 : 0;
      delete o[side];
    }
  }
  return o;
};

export const humanAnchors: Record<string, [number, number]> = {
  head: [0, -420], face: [0, -390], mouth: [0, -330], chest: [0, -200], heart: [22, -205], handL: [-110, -150], handR: [110, -150], legR: [40, -60], legL: [-40, -60], belt: [0, -125], armR: [92, -200], armL: [-92, -200], feet: [0, 0],
};

const Limb: React.FC<{pts: [number, number][]; color: string; w: number}> = ({pts, color, w}) => {
  const d = 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L');
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={C.ink} strokeWidth={w + STROKE * 2} />
      <path d={d} stroke={color} strokeWidth={w} />
    </g>
  );
};

export const Human: React.FC<{p: Params; t: number; f: FaceP; look: Params}> = ({p, t, f, look}) => {
  const lifeguard = look.outfit === 'lifeguard';
  const swim = !!look.swim || lifeguard;
  const skin = look.skin ?? C.skin;
  const shorts = look.shorts ?? look.shirt ?? '#3D7BFF';
  // tenue de bain : torse et bras nus, jambes nues, short coloré
  const shirt = swim ? skin : look.shirt ?? '#2EC4B6', pants = swim ? skin : look.pants ?? '#3A3F6B', hair = look.hair ?? '#5A3A2A';
  // sauveteur : débardeur rouge à croix blanche + sifflet, short rouge, pieds nus
  const torso = lifeguard ? '#E63946' : shirt;
  const tread = p.tread ?? 0; // nage sur place (bras qui godillent à la surface, jambes qui battent)
  const style = look.hairStyle ?? 'short';
  const walk = p.walk ?? 0, phase = p.phase ?? 0;
  const sit = p.sit ?? 0;
  const crouch = p.crouch ?? 0;
  const bob = -Math.abs(Math.sin(phase * Math.PI)) * 12 * walk + sit * 70 + crouch * 90;
  const breathe = Math.sin(t * 2.2) * 2.5;
  const rad = (d: number) => (d * Math.PI) / 180;

  const arm = (sg: 1 | -1) => {
    const key = sg === 1 ? 'armR' : 'armL';
    let sA = p[key + 'S'] ?? 10, eA = p[key + 'E'] ?? 6;
    if (p[key + 'Wave']) eA += Math.sin(t * 14) * 28 * p[key + 'Wave'];
    if (walk > 0 && (p[key + 'S'] ?? 10) < 20) sA += Math.sin(phase * Math.PI * 2 + (sg === 1 ? 0 : Math.PI)) * (22 + 26 * (p.run ?? 0)) * walk;
    if (walk > 0 && (p.run ?? 0) > 0 && (p[key + 'S'] ?? 10) < 20) eA -= 70 * walk; // bras pliés en courant
    // manger : la main fait des allers-retours vers la bouche
    if (sg === 1 && (p.eating ?? 0) > 0) {
      const k = (Math.sin(t * 5) + 1) / 2;
      sA = 28 + (25 - 28) * k;
      eA = -80 + (-165 + 80) * k;
    }
    if (tread > 0) {
      sA = sA + (78 + Math.sin(t * 4 + (sg === 1 ? 0 : 1.2)) * 16 - sA) * tread;
      eA = eA + (25 + Math.sin(t * 4 + 1 + (sg === 1 ? 0 : 1.2)) * 30 - eA) * tread;
    }
    const sx = sg * 64, sy = -250;
    const a1 = Math.PI / 2 - sg * rad(sA);
    const ex = sx + Math.cos(a1) * 78, ey = sy + Math.sin(a1) * 78;
    const a2 = a1 - sg * rad(eA);
    const hx = ex + Math.cos(a2) * 72, hy = ey + Math.sin(a2) * 72;
    return {pts: [[sx, sy], [ex, ey], [hx, hy]] as [number, number][], hand: [hx, hy]};
  };
  const leg = (sg: 1 | -1) => {
    const hx = sg * 34, hy = -128;
    if (crouch > 0.5) {
      return [[hx, hy], [hx + sg * 62, hy + 12], [hx + sg * 34, hy + 38]] as [number, number][];
    }
    if (sit > 0.5) {
      return [[hx, hy], [hx + sg * 8, hy + 34], [hx + sg * 12, hy + 62]] as [number, number][];
    }
    if (tread > 0) {
      // battements de jambes dans l'eau
      const k = Math.sin(t * 6 + (sg === 1 ? 0 : Math.PI)) * 0.45 * tread;
      const kx = hx + Math.sin(k) * 60 + sg * 10, ky = hy + Math.cos(k) * 60;
      return [[hx, hy], [kx, ky], [kx + sg * 6 - Math.sin(k) * 26, -26 + Math.abs(Math.sin(t * 6)) * 14]] as [number, number][];
    }
    const sw = Math.sin(phase * Math.PI * 2 + (sg === 1 ? 0 : Math.PI)) * (0.42 + 0.32 * (p.run ?? 0)) * walk;
    const kx = hx + Math.sin(sw) * 60, ky = hy + Math.cos(sw) * 60;
    const lift = Math.max(0, -Math.sin(phase * Math.PI * 2 + (sg === 1 ? 0 : Math.PI))) * 26 * walk;
    return [[hx, hy], [kx, ky], [kx - Math.sin(sw) * 10, -30 - lift]] as [number, number][];
  };
  const L = arm(-1), R = arm(1);
  const shoe = (sg: 1 | -1, pts: [number, number][]) => {
    const [x, y] = pts[pts.length - 1];
    // pieds nus en tenue de bain
    if (swim) return <ellipse key={sg} cx={x + sg * 4} cy={y + 10} rx={34} ry={20} fill={skin} stroke={C.ink} strokeWidth={STROKE} />;
    return <path key={sg} d={`M${x - 36},${y + 30} Q${x - 36},${y - 4} ${x - 2},${y - 4} L${x + 14},${y - 4} Q${x + 40},${y - 4} ${x + 40},${y + 22} L${x + 40},${y + 30} Z`} fill="white" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />;
  };
  const legL = leg(-1), legR = leg(1);

  return (
    <g>
      {!p.noShadow && <ellipse cx={0} cy={4} rx={120} ry={20} fill="rgba(30,27,58,0.2)" opacity={1 - sit * 0.6} />}
      <g transform={`translate(0,${bob}) rotate(${p.lean ?? 0} 0 -120) translate(0,-120) scale(${2 - (p.squash ?? 1)},${p.squash ?? 1}) translate(0,120)`}>
        <Limb pts={legL} color={pants} w={42} />
        <Limb pts={legR} color={pants} w={42} />
        {shoe(-1, legL)}
        {shoe(1, legR)}
        <g transform={`translate(0,${-breathe * 0.3})`}>
          <Limb pts={L.pts} color={shirt} w={36} />
          <path d="M-74,-120 C-86,-180 -84,-246 -44,-266 L44,-266 C84,-246 86,-180 74,-120 C40,-104 -40,-104 -74,-120 Z" fill={torso} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
          <path d="M34,-254 C60,-236 66,-170 58,-122" fill="none" stroke="rgba(30,27,58,0.16)" strokeWidth={18} strokeLinecap="round" />
          {lifeguard && (
            <g>
              <rect x={-14} y={-222} width={28} height={70} rx={6} fill="white" />
              <rect x={-35} y={-201} width={70} height={28} rx={6} fill="white" />
              <path d="M-30,-262 Q0,-200 30,-262" fill="none" stroke="#FFD23F" strokeWidth={5} />
              <rect x={-12} y={-214} width={24} height={16} rx={6} fill="#C0C6D8" stroke={C.ink} strokeWidth={4} transform="translate(40,-10)" />
            </g>
          )}
          {swim && (
            <g>
              <path d="M-78,-150 L78,-150 L82,-96 Q40,-80 0,-96 Q-40,-80 -82,-96 Z" fill={shorts} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
              <path d="M-30,-215 Q-18,-205 -6,-215 M6,-215 Q18,-205 30,-215" fill="none" stroke={C.skinShade} strokeWidth={5} strokeLinecap="round" />
              <circle cx={0} cy={-170} r={4} fill={C.skinShade} />
            </g>
          )}
          <path d="M-26,-262 Q0,-240 26,-262" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          {(p.bumps ?? 0) > 0 &&
            [[-70, -170], [40, -150], [-30, -210]].slice(0, Math.ceil(p.bumps * 3)).map(([x, y], k) => (
              <circle key={k} cx={x} cy={y} r={14} fill="#FF6B6B" stroke={C.ink} strokeWidth={4} />
            ))}
          <Limb pts={R.pts} color={shirt} w={36} />
          <circle cx={L.hand[0]} cy={L.hand[1]} r={25} fill={skin} stroke={C.ink} strokeWidth={STROKE} />
          <circle cx={R.hand[0]} cy={R.hand[1]} r={25} fill={skin} stroke={C.ink} strokeWidth={STROKE} />
          {/* tête */}
          <g transform={`rotate(${p.tilt ?? 0} 0 -290) translate(0,${-breathe * 0.5})`}>
            <rect x={-26} y={-300} width={52} height={40} fill={skin} stroke={C.ink} strokeWidth={STROKE} />
            <ellipse cx={-126} cy={-392} rx={22} ry={28} fill={skin} stroke={C.ink} strokeWidth={STROKE} />
            <ellipse cx={126} cy={-392} rx={22} ry={28} fill={skin} stroke={C.ink} strokeWidth={STROKE} />
            <ellipse cx={0} cy={-400} rx={128} ry={124} fill={skin} stroke={C.ink} strokeWidth={STROKE} />
            <path d="M84,-492 C124,-440 126,-350 80,-296" fill="none" stroke={C.skinShade} strokeWidth={22} strokeLinecap="round" opacity={0.7} />
            {(p.red ?? 0) > 0 && <ellipse cx={0} cy={-360} rx={110} ry={60} fill="#FF4D5E" opacity={0.25 * p.red} />}
            {(p.beard ?? 0) > 0 && (
              <g>
                {/* barbe : du duvet (quelques poils) à la barbe fournie */}
                {(p.beard ?? 0) < 0.5 ? (
                  Array.from({length: Math.round(3 + (p.beard ?? 0) * 40)}).map((_, k) => {
                    const a = Math.PI * (0.12 + (k / Math.max(1, Math.round(3 + (p.beard ?? 0) * 40))) * 0.76);
                    return <line key={k} x1={Math.cos(a) * 104} y1={-400 + Math.sin(a) * 104} x2={Math.cos(a) * 116} y2={-400 + Math.sin(a) * 116} stroke={hair} strokeWidth={6} strokeLinecap="round" />;
                  })
                ) : (
                  <path d="M-124,-400 C-124,-300 -70,-262 0,-262 C70,-262 124,-300 124,-400 C110,-340 70,-330 40,-338 C20,-322 -20,-322 -40,-338 C-70,-330 -110,-340 -124,-400 Z" fill={hair} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" opacity={Math.min(1, (p.beard - 0.4) * 2)} />
                )}
              </g>
            )}
            {(p.foam ?? 0) > 0 && (
              <g opacity={Math.min(1, p.foam * 2)} fill="white" stroke={C.ink} strokeWidth={4}>
                {[[-90, -350, 34], [-60, -310, 30], [-20, -290, 28], [20, -290, 28], [60, -310, 30], [90, -350, 34], [-100, -385, 24], [100, -385, 24]].map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r * Math.min(1, p.foam)} />)}
              </g>
            )}
            {style === 'bald' ? (
              <g>
                <ellipse cx={-40} cy={-490} rx={40} ry={18} fill="white" opacity={0.6} transform="rotate(-20 -40 -490)" />
                <path d="M-128,-410 C-140,-420 -136,-446 -122,-452 M128,-410 C140,-420 136,-446 122,-452" fill="none" stroke={hair} strokeWidth={14} strokeLinecap="round" />
              </g>
            ) : style === 'spiky' ? (
              <path d="M-128,-400 L-140,-470 L-100,-462 L-104,-528 L-58,-500 L-40,-560 L-4,-512 L30,-562 L50,-506 L98,-530 L96,-470 L140,-472 L128,-400 C110,-440 70,-460 0,-462 C-70,-460 -110,-440 -128,-400 Z" fill={hair} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
            ) : style === 'curly' ? (
              <g fill={hair} stroke={C.ink} strokeWidth={STROKE}>
                {[[-100, -470], [-60, -510], [-10, -525], [40, -515], [90, -480], [118, -430], [-122, -425]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={44} />)}
              </g>
            ) : (
              <path d="M-130,-392 C-142,-500 -74,-540 0,-540 C84,-540 146,-494 130,-392 C116,-436 96,-452 64,-462 C42,-436 -2,-428 -34,-452 C-66,-436 -106,-428 -130,-392 Z" fill={hair} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
            )}
            <ellipse cx={-74} cy={-340} rx={22} ry={12} fill={C.blush} opacity={0.6} />
            <ellipse cx={74} cy={-340} rx={22} ry={12} fill={C.blush} opacity={0.6} />
            <Eye x={-50} y={-398} rx={32} ry={36} f={f} skin={skin} mirror />
            <Eye x={50} y={-398} rx={32} ry={36} f={f} skin={skin} />
            <Brow x={-52} y={-452} w={54} f={f} side={-1} />
            <Brow x={52} y={-452} w={54} f={f} side={1} />
            <ellipse cx={4} cy={-356} rx={20} ry={16} fill={C.skinShade} stroke={C.ink} strokeWidth={STROKE * 0.8} />
            <ellipse cx={-2} cy={-362} rx={6} ry={4} fill="white" opacity={0.7} />
            <MouthV2 x={0} y={-312} w={78} f={f} />
            {(p.viking ?? 0) > 0 && (
              <g transform={`translate(0,${(1 - p.viking) * -220})`} opacity={Math.min(1, p.viking * 3)}>
                <path d="M-134,-440 C-134,-560 134,-560 134,-440 Z" fill="#9AA6C9" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
                <rect x={-140} y={-456} width={280} height={34} rx={10} fill="#C79A4B" stroke={C.ink} strokeWidth={STROKE} />
                <path d="M-130,-480 C-200,-500 -220,-580 -190,-620 C-180,-560 -150,-530 -116,-520 Z M130,-480 C200,-500 220,-580 190,-620 C180,-560 150,-530 116,-520 Z" fill="#F4EBDD" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
              </g>
            )}
            {p.mask > 0.5 && (
              <g>
                <rect x={-130} y={-410} width={260} height={22} fill="#2B2E4A" />
                <rect x={-104} y={-440} width={208} height={86} rx={36} fill="rgba(140,220,255,0.55)" stroke={C.ink} strokeWidth={STROKE} />
                <path d="M-80,-428 L-50,-428" stroke="white" strokeWidth={8} strokeLinecap="round" />
                <path d="M128,-380 L150,-380 L150,-540 Q150,-560 170,-560" fill="none" stroke={C.ink} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M128,-380 L150,-380 L150,-540 Q150,-560 170,-560" fill="none" stroke="#FFB23F" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
            {p.shades > 0 && (
              <g opacity={Math.min(1, p.shades * 3)} transform={`translate(0,${(1 - p.shades) * -200})`}>
                <rect x={-100} y={-420} width={88} height={50} rx={16} fill={C.ink} />
                <rect x={12} y={-420} width={88} height={50} rx={16} fill={C.ink} />
                <rect x={-14} y={-408} width={28} height={10} fill={C.ink} />
              </g>
            )}
            {p.sweat > 0.5 && <Sweat x={128} y={-470} t={t} />}
          </g>
        </g>
      </g>
    </g>
  );
};
