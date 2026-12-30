// Éléments graphiques du style : silhouettes, papiers, tampons, polaroids, journaux, objets.
import {T} from './locale';
import React from 'react';
import {Img} from 'remotion';
import {C, F} from './theme';
import {clamp, eOut, rnd, spring} from './lib';

// ---------- Silhouette humaine (origine = pieds, hauteur ~ 520 * s) ----------
export type SilKind = 'man' | 'woman' | 'child' | 'cop' | 'hood' | 'old' | 'piper';
export const Silhouette: React.FC<{x: number; y: number; s?: number; kind?: SilKind; rim?: number; walk?: number; label?: string; labelA?: number; flip?: boolean; fill?: string}> = ({x, y, s = 1, kind = 'man', rim = 0.6, walk, label, labelA = 1, flip, fill = C.sil}) => {
  const k = kind === 'child' ? 0.62 : 1;
  const sw = walk !== undefined ? Math.sin(walk * Math.PI * 2) : 0;
  const bob = walk !== undefined ? Math.abs(sw) * 6 : 0;
  const rimC = `rgba(160,70,60,${rim})`;
  return (
    <g transform={`translate(${x},${y}) scale(${s * k * (flip ? -1 : 1)},${s * k})`}>
      <ellipse cx={0} cy={4} rx={90} ry={14} fill="rgba(0,0,0,0.5)" />
      <g transform={`translate(0,${-bob})`}>
        {/* jambes */}
        <path d={`M-38 -250 L${-34 + sw * 22} -6 L${-6 + sw * 22} -6 L-2 -240 Z`} fill={fill} />
        <path d={`M2 -240 L${6 - sw * 22} -6 L${34 - sw * 22} -6 L38 -250 Z`} fill={fill} />
        {/* corps */}
        {kind === 'woman'
          ? <path d="M-64 -400 Q-70 -330 -58 -250 L-80 -150 Q0 -130 80 -150 L58 -250 Q70 -330 64 -400 Q0 -432 -64 -400Z" fill={fill} stroke={rimC} strokeWidth={3} />
          : <path d="M-74 -400 Q-84 -320 -66 -230 Q0 -214 66 -230 Q84 -320 74 -400 Q0 -436 -74 -400Z" fill={fill} stroke={rimC} strokeWidth={3} />}
        {/* bras */}
        <path d={`M-70 -392 Q-96 -320 ${-84 - sw * 10} -226`} stroke={fill} strokeWidth={30} strokeLinecap="round" fill="none" />
        <path d={`M70 -392 Q96 -320 ${84 + sw * 10} -226`} stroke={fill} strokeWidth={30} strokeLinecap="round" fill="none" />
        {/* cou + tête */}
        <rect x={-16} y={-446} width={32} height={40} fill={fill} />
        <ellipse cx={0} cy={-478} rx={kind === 'child' ? 46 : 40} ry={kind === 'child' ? 50 : 48} fill={fill} stroke={rimC} strokeWidth={3} />
        {kind === 'woman' && <path d="M-44 -490 Q-56 -420 -40 -392 L40 -392 Q56 -420 44 -490 Q0 -540 -44 -490Z" fill={fill} />}
        {kind === 'cop' && <path d="M-50 -508 L50 -508 L44 -540 Q0 -556 -44 -540Z M-58 -506 L58 -506 L58 -496 L-58 -496Z" fill={fill} stroke={rimC} strokeWidth={2} />}
        {kind === 'hood' && <path d="M-56 -470 Q-60 -540 0 -544 Q60 -540 56 -470 L64 -400 L-64 -400Z" fill={fill} stroke={rimC} strokeWidth={3} />}
        {kind === 'piper' && <g><path d="M-62 -500 Q0 -560 62 -500 L80 -494 L-80 -494Z" fill={fill} stroke={rimC} strokeWidth={2} /><path d="M30 -540 Q90 -620 120 -560" stroke={C.red} strokeWidth={8} fill="none" /><line x1={20} y1={-462} x2={150} y2={-400} stroke="#c9a65a" strokeWidth={9} strokeLinecap="round" /></g>}
        {kind === 'old' && <path d="M-50 -500 Q0 -540 50 -500 L60 -496 L-60 -496Z" fill={fill} />}
      </g>
      {label && <text y={46} textAnchor="middle" transform={flip ? 'scale(-1,1)' : ''} fontFamily={F.title} fontWeight={500} fontSize={30} letterSpacing={2} fill={C.amber} opacity={labelA}>{label.toUpperCase()}</text>}
    </g>
  );
};

// ---------- Tampon rouge incliné ----------
export const StampMark: React.FC<{text: string; p: number; x: number; y: number; rot?: number; size?: number; color?: string}> = ({text, p, x, y, rot = -8, size = 64, color = C.red}) => {
  if (p <= 0) return null;
  const s = 1.9 - 0.9 * spring(p * 1.4, 12);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: clamp(p * 6), border: `${size * 0.09}px solid ${color}`, padding: `${size * 0.06}px ${size * 0.28}px`, borderRadius: 8, color, fontFamily: F.title, fontWeight: 600, fontSize: size, letterSpacing: size * 0.06, whiteSpace: 'nowrap', textTransform: 'uppercase', mixBlendMode: 'normal', filter: 'drop-shadow(0 0 2px rgba(0,0,0,.4))', maskImage: 'radial-gradient(circle at 30% 40%, #000 60%, rgba(0,0,0,.75) 100%)'}}>
      {text}
    </div>
  );
};

// ---------- Feuille de papier ----------
export const Paper: React.FC<{w: number; h: number; children?: React.ReactNode; tone?: string; style?: React.CSSProperties}> = ({w, h, children, tone = C.paper, style}) => (
  <div style={{position: 'relative', width: w, height: h, background: `linear-gradient(160deg, ${tone} 0%, ${C.paperDark} 100%)`, boxShadow: '0 30px 60px rgba(0,0,0,.7), 0 0 0 1px rgba(0,0,0,.2)', overflow: 'hidden', ...style}}>
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 70% 90%, rgba(120,80,30,.18), rgba(0,0,0,0) 60%)'}} />
    {children}
  </div>
);

// lignes de texte grisées (faux texte), qui apparaissent une à une
export const Lines: React.FC<{n: number; p: number; w: number; top?: number; gap?: number; seed?: number}> = ({n, p, w, top = 0, gap = 30, seed = 1}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const a = clamp(p * n - i);
      const lw = (0.55 + 0.45 * rnd(i + seed)) * w;
      return <div key={i} style={{position: 'absolute', left: 0, top: top + i * gap, height: 12, width: lw * a, background: 'rgba(40,35,30,.45)', borderRadius: 3}} />;
    })}
  </>
);

// texte machine à écrire (frappe progressive) avec mots surlignés
export const Typed: React.FC<{text: string; p: number; size?: number; hl?: string[]; color?: string; style?: React.CSSProperties}> = ({text, p, size = 30, hl = [], color = C.ink, style}) => {
  const n = Math.floor(text.length * clamp(p));
  const shown = text.slice(0, n);
  const parts = shown.split(/(\s+)/);
  return (
    <div style={{fontFamily: F.type, fontSize: size, color, lineHeight: 1.45, whiteSpace: 'pre-wrap', ...style}}>
      {parts.map((w, i) => {
        const on = hl.some((h) => w.toLowerCase().includes(h.toLowerCase()) && h.length > 1);
        return <span key={i} style={on ? {background: 'rgba(242,194,48,.85)'} : undefined}>{w}</span>;
      })}
      {p < 1 && <span style={{opacity: 0.8}}>▍</span>}
    </div>
  );
};

// ---------- Polaroid punaisé ----------
export type Face = 'sil' | 'phantom' | 'blank' | 'q' | 'woman';
export const Portrait: React.FC<{kind: Face; w: number; h: number}> = ({kind, w, h}) => (
  <svg width={w} height={h} viewBox="0 0 300 330" preserveAspectRatio="xMidYMid slice">
    <rect width={300} height={330} fill={kind === 'phantom' ? '#e9e3d8' : '#3a3330'} />
    {kind === 'sil' || kind === 'woman' ? (
      <g fill="#161212">
        <ellipse cx={150} cy={140} rx={62} ry={74} />
        {kind === 'woman' && <path d="M84 130 Q80 260 100 300 L200 300 Q220 260 216 130 Q150 40 84 130Z" />}
        <path d="M40 330 Q50 240 150 230 Q250 240 260 330Z" />
      </g>
    ) : kind === 'phantom' ? (
      <g fill="none" stroke="#3a3632" strokeWidth={3} strokeLinecap="round">
        <ellipse cx={150} cy={160} rx={78} ry={100} />
        <path d="M110 150 q15 -8 30 0 M160 150 q15 -8 30 0 M150 165 l-8 38 h16 M125 230 q25 10 50 0" />
        <path d="M75 120 Q150 40 225 120" />
      </g>
    ) : kind === 'q' ? (
      <text x={150} y={210} textAnchor="middle" fontFamily={F.title} fontSize={170} fill="#6a5e58">?</text>
    ) : <rect x={20} y={20} width={260} height={290} fill="#cfc7bb" />}
  </svg>
);

export const Polaroid: React.FC<{kind: Face; caption?: string; w?: number; rot?: number; p?: number; sepia?: boolean; src?: string}> = ({kind, caption, w = 360, rot = 0, p = 1, sepia = true, src}) => {
  const s = 0.6 + 0.4 * spring(p, 10);
  return (
    <div style={{position: 'relative', width: w, padding: w * 0.05, paddingBottom: w * 0.15, background: '#efe9dd', boxShadow: '0 24px 50px rgba(0,0,0,.75)', transform: `rotate(${rot}deg) scale(${s})`, opacity: clamp(p * 4), filter: sepia ? 'sepia(.35)' : undefined}}>
      <div style={{position: 'absolute', top: -10, left: '50%', width: 22, height: 22, marginLeft: -11, borderRadius: '50%', background: C.red, boxShadow: '0 3px 4px rgba(0,0,0,.5)'}} />
      {src ? <Img src={src} style={{width: w * 0.9, height: w * 0.95, objectFit: 'cover', display: 'block', filter: 'grayscale(.35) contrast(1.05)'}} /> : <Portrait kind={kind} w={w * 0.9} h={w * 0.95} />}
      {caption && <div style={{position: 'absolute', bottom: w * 0.035, left: 0, right: 0, textAlign: 'center', fontFamily: F.type, fontSize: w * 0.05, color: '#3a342e', letterSpacing: 1}}>{caption.toUpperCase()}</div>}
    </div>
  );
};

// ---------- Objets (icônes plates) ----------
export const Prop: React.FC<{name: string; size?: number; glow?: number; t?: number}> = ({name, size = 420, glow = 0, t = 0}) => {
  const v = (body: React.ReactNode) => <svg width={size} height={size} viewBox="0 0 400 400" style={{overflow: 'visible'}}>{body}</svg>;
  const [base, arg] = name.split(':');
  switch (base) {
    case 'swab': return v(<g>
      <rect x={80} y={120} width={240} height={180} rx={14} fill="#e9e2d2" stroke="#9e9586" strokeWidth={4} />
      <rect x={80} y={120} width={240} height={48} rx={10} fill={C.redDeep} />
      <text x={200} y={153} textAnchor="middle" fontFamily={F.title} fontSize={28} fill="#fff" letterSpacing={2}>{T.swabs}</text>
      {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${120 + i * 40},${195 + (i % 2) * 8}) rotate(${-8 + i * 4})`}><rect x={-4} y={0} width={8} height={90} fill="#f4efe6" /><ellipse cx={0} cy={0} rx={12} ry={16} fill="#fff" /></g>)}
    </g>);
    case 'gun': return v(<g fill="#1d1b1b" stroke="#5a4b46" strokeWidth={3}><path d="M70 170 L320 170 L330 200 L180 200 L170 220 L150 300 L100 300 L120 210 L70 205Z" /><rect x={300} y={160} width={30} height={14} /></g>);
    case 'phone': return v(<g><ellipse cx={200} cy={300} rx={160} ry={30} fill="rgba(0,0,0,.4)" /><path d="M70 290 Q80 170 200 165 Q320 170 330 290Z" fill={C.amber} /><circle cx={200} cy={240} r={48} fill="#f3e6c8" /><circle cx={200} cy={240} r={16} fill={C.amber} /><path d="M60 150 Q200 70 340 150 L320 175 Q200 125 80 175Z" fill="#d17f24" transform={`translate(0,${-Math.abs(Math.sin(t * 40)) * 10})`} /></g>);
    case 'letter': return v(<g><rect x={60} y={110} width={280} height={190} fill={C.paper} stroke="#a89f8c" strokeWidth={3} /><path d="M60 110 L200 210 L340 110" fill="none" stroke="#a89f8c" strokeWidth={3} /><rect x={280} y={125} width={40} height={46} fill={C.red} /></g>);
    case 'rat': return v(<g fill="#1d1b1b" stroke="#5a4b46" strokeWidth={3}><ellipse cx={200} cy={250} rx={110} ry={60} /><ellipse cx={305} cy={225} rx={50} ry={38} /><circle cx={300} cy={190} r={18} /><circle cx={322} cy={218} r={6} fill={C.red} stroke="none" /><path d="M90 260 Q20 300 40 340" fill="none" strokeWidth={8} stroke="#1d1b1b" /></g>);
    case 'window': return v(<g><path d="M110 380 L110 120 Q200 10 290 120 L290 380Z" fill="#1a1414" stroke="#6a5a4a" strokeWidth={10} />{[['#9e1712', 'M120 375 L120 200 L200 200 L200 375Z'], ['#2b4a8a', 'M200 375 L200 200 L280 200 L280 375Z'], ['#c9a65a', 'M122 195 Q200 30 278 195Z']].map(([c, d], i) => <path key={i} d={d} fill={c} opacity={0.75 + 0.2 * Math.sin(t * 2 + i)} stroke="#111" strokeWidth={5} />)}<circle cx={200} cy={290} r={26} fill="#111" /></g>);
    case 'mobile': return v(<g transform={`rotate(${Math.sin(t * 40) * (Math.floor(t * 1.5) % 2 ? 3 : 0)} 200 200)`}>
      <rect x={110} y={20} width={180} height={360} rx={26} fill="#151313" stroke="#4a3a36" strokeWidth={6} />
      <rect x={124} y={50} width={152} height={290} rx={8} fill="#1d2a24" />
      <text x={200} y={120} textAnchor="middle" fontFamily={F.cap} fontSize={22} fill="#cfe9dc">Anruf</text>
      <text x={200} y={160} textAnchor="middle" fontFamily={F.cap} fontWeight={800} fontSize={30} fill="#fff">{(arg ?? T.unknown).toUpperCase()}</text>
      <circle cx={200} cy={210} r={6 + (t * 2 % 1) * 30} fill="none" stroke="#39d98a" strokeWidth={3} opacity={1 - (t * 2 % 1)} />
      <circle cx={160} cy={300} r={22} fill="#e0322b" /><circle cx={240} cy={300} r={22} fill="#39d98a" />
    </g>);
    case 'bus': return v(<g transform={`translate(${Math.sin(t * 20) * 2},0)`}>
      <rect x={20} y={120} width={360} height={170} rx={18} fill="#e8d9a8" stroke="#3a2a26" strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={40 + i * 82} y={145} width={66} height={60} rx={6} fill="#2b3640" />)}
      <rect x={20} y={230} width={360} height={14} fill={C.red} />
      <text x={330} y={140} textAnchor="middle" fontFamily={F.title} fontSize={22} fill="#3a2a26">53</text>
      <circle cx={95} cy={292} r={30} fill="#111" /><circle cx={305} cy={292} r={30} fill="#111" />
    </g>);
    case 'camera': return v(<g>
      <rect x={70} y={150} width={220} height={140} rx={14} fill="#1d1b1b" stroke="#5a4b46" strokeWidth={4} />
      <path d="M290 190 L360 160 L360 280 L290 250Z" fill="#1d1b1b" stroke="#5a4b46" strokeWidth={4} />
      <circle cx={140} cy={120} r={40} fill="#1d1b1b" stroke="#5a4b46" strokeWidth={4} /><circle cx={230} cy={120} r={40} fill="#1d1b1b" stroke="#5a4b46" strokeWidth={4} />
      <circle cx={100} cy={180} r={12} fill={Math.sin(t * 6) > 0 ? C.red : '#400'} />
      <text x={180} y={240} textAnchor="middle" fontFamily={F.title} fontSize={34} fill="#fff">LIVE</text>
    </g>);
    case 'horse': return v(<g transform={`rotate(${Math.sin(t * 2.2) * 6} 200 330)`}>
      {/* vieux cheval à bascule en tôle, rouillé */}
      <path d="M60 330 Q200 380 340 330" stroke="#6a5446" strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d="M110 250 L100 330 M150 255 L150 335 M250 255 L250 335 M290 250 L300 330" stroke="#8a7a6a" strokeWidth={14} strokeLinecap="round" />
      <path d="M100 200 Q100 160 150 160 L260 160 Q290 160 300 130 L320 80 Q330 60 350 70 L360 100 Q370 120 350 130 L320 150 Q310 200 290 250 L120 255 Q95 245 100 200Z" fill="#9a8f80" stroke="#4a3f36" strokeWidth={5} />
      <path d="M300 75 Q280 90 270 130 M315 70 Q300 100 290 140" stroke="#5a4b40" strokeWidth={8} fill="none" />
      <path d="M100 200 Q60 210 50 260" stroke="#5a4b40" strokeWidth={12} fill="none" />
      <circle cx={335} cy={95} r={6} fill="#1d1b1b" />
      {[[140, 190], [220, 210], [180, 230], [260, 175]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={12 + i * 3} fill="#8a4a2a" opacity={0.55} />)}
    </g>);
    case 'campfire': return v(<g>
      <ellipse cx={200} cy={330} rx={150} ry={26} fill="rgba(255,140,40,0.25)" />
      <path d="M90 330 L310 290 M90 290 L310 330" stroke="#3a2418" strokeWidth={26} strokeLinecap="round" />
      {Array.from({length: 6}).map((_, i) => { const x = 130 + i * 28, h = 90 + Math.abs(Math.sin(t * 8 + i * 1.7)) * 110; return <path key={i} d={`M${x - 30} 300 Q${x} ${300 - h} ${x + 30} 300Z`} fill={i % 2 ? '#e8701e' : '#f2b23a'} opacity={0.9} />; })}
    </g>);
    case 'flag': return v(<g>
      <line x1={90} y1={60} x2={90} y2={380} stroke="#8a7a6a" strokeWidth={12} strokeLinecap="round" />
      {['#111', '#d0201a', '#f2c21a'].map((c, i) => <path key={i} d={`M96 ${80 + i * 50} Q190 ${80 + i * 50 + Math.sin(t * 5) * 14} 300 ${80 + i * 50} L300 ${130 + i * 50} Q190 ${130 + i * 50 + Math.sin(t * 5) * 14} 96 ${130 + i * 50}Z`} fill={c} />)}
    </g>);
    case 'tv': return v(<g>
      <rect x={40} y={90} width={320} height={230} rx={22} fill="#2a2523" stroke="#5a4b46" strokeWidth={6} />
      <rect x={66} y={112} width={268} height={186} rx={10} fill="#16202a" />
      <rect x={66} y={112} width={268} height={186} rx={10} fill={`rgba(160,200,255,${0.08 + 0.06 * Math.sin(t * 13)})`} />
      <text x={200} y={225} textAnchor="middle" fontFamily={F.title} fontWeight={700} fontSize={92} fill="#e9e2d2">XY</text>
      <rect x={160} y={320} width={80} height={30} fill="#2a2523" /><rect x={110} y={348} width={180} height={12} rx={6} fill="#2a2523" />
    </g>);
    case 'holdall': return v(<g>
      {/* sac de sport rouge, fermé et cadenassé */}
      <path d="M50 170 Q50 130 90 130 L310 130 Q350 130 350 170 L350 300 Q350 320 330 320 L70 320 Q50 320 50 300Z" fill="#b5221b" stroke="#5a1210" strokeWidth={6} />
      <path d="M140 130 Q200 60 260 130" fill="none" stroke="#2a1a18" strokeWidth={16} />
      <line x1={70} y1={150} x2={330} y2={150} stroke="#2a1a18" strokeWidth={5} strokeDasharray="10 6" />
      <g transform={`translate(200,${168 + Math.sin(t * 3) * 3})`}><path d="M-16 0 V-18 Q0 -36 16 -18 V0" fill="none" stroke="#c9c2b0" strokeWidth={7} /><rect x={-24} y={-2} width={48} height={40} rx={6} fill="#c9a65a" stroke="#6a5426" strokeWidth={4} /><circle cx={0} cy={16} r={5} fill="#3a2a10" /></g>
      <rect x={250} y={240} width={70} height={30} fill="#2a1a18" /><text x={285} y={262} textAnchor="middle" fontFamily={F.title} fontSize={18} fill="#fff">SPORT</text>
    </g>);
    case 'ticket': { const [kind, from, to, day] = (arg ?? 'SINGLE').split('|'); return v(<g transform="rotate(-6 200 200)">
      {/* billet de train « aller simple » */}
      <rect x={30} y={120} width={340} height={170} rx={10} fill="#f1ead8" stroke="#a89f8c" strokeWidth={4} />
      <rect x={30} y={120} width={340} height={40} rx={10} fill="#c4221c" />
      <text x={200} y={150} textAnchor="middle" fontFamily={F.title} fontSize={26} fill="#fff" letterSpacing={3}>{kind.toUpperCase()}</text>
      {from && <text x={60} y={205} fontFamily={F.type} fontSize={24} fill="#2a2420">FROM  {from.toUpperCase()}</text>}
      {to && <text x={60} y={245} fontFamily={F.type} fontSize={24} fill="#2a2420">TO    {to.toUpperCase()}</text>}
      {day && <text x={330} y={275} textAnchor="end" fontFamily={F.type} fontSize={18} fill="#6a6056">{day}</text>}
    </g>); }
    case 'geiger': { const n = -50 + 70 * Math.abs(Math.sin(t * 3.1)) + 30 * Math.abs(Math.sin(t * 11)); return v(<g>
      <rect x={70} y={120} width={260} height={200} rx={16} fill="#c9a65a" stroke="#5a4b2a" strokeWidth={5} />
      <rect x={105} y={150} width={190} height={100} rx={8} fill="#efe6cf" stroke="#5a4b2a" strokeWidth={3} />
      {[-50, -25, 0, 25, 50].map((a) => <line key={a} x1={200 + Math.sin(a * Math.PI / 180) * 70} y1={245 - Math.cos(a * Math.PI / 180) * 70} x2={200 + Math.sin(a * Math.PI / 180) * 82} y2={245 - Math.cos(a * Math.PI / 180) * 82} stroke={a > 20 ? C.red : '#333'} strokeWidth={4} />)}
      <line x1={200} y1={245} x2={200 + Math.sin(n * Math.PI / 180) * 80} y2={245 - Math.cos(n * Math.PI / 180) * 80} stroke={C.red} strokeWidth={5} />
      <text x={200} y={290} textAnchor="middle" fontFamily={F.title} fontSize={24} fill="#3a2a10">mR/h</text>
      <path d="M330 220 Q390 230 380 300" fill="none" stroke="#222" strokeWidth={10} /><rect x={350} y={290} width={60} height={30} rx={8} fill="#333" />
    </g>); }
    case 'blanket': return v(<g>
      <ellipse cx={200} cy={320} rx={170} ry={26} fill="rgba(0,0,0,.4)" />
      <path d="M40 140 Q200 100 360 140 L370 300 Q200 330 30 300Z" fill="#26407a" stroke="#14244a" strokeWidth={5} />
      <path d="M40 140 Q200 100 360 140 L355 170 Q200 135 45 170Z" fill="#30519a" />
      {[[110, 200], [200, 230], [290, 200], [150, 270], [250, 275]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><circle r={20} fill="none" stroke="#d9c27a" strokeWidth={4} /><circle r={6} fill="#d9c27a" /></g>)}
      <path d="M30 300 Q200 330 370 300" stroke="#0f1c3a" strokeWidth={6} fill="none" />
    </g>);
    case 'bone': return v(<g transform="rotate(-20 200 200)">
      <rect x={90} y={185} width={220} height={34} rx={16} fill="#d8cfbf" />
      {[[80, 182], [80, 222], [320, 182], [320, 222]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={30} fill="#d8cfbf" />)}
      <rect x={110} y={192} width={180} height={8} rx={4} fill="#b8ad99" />
    </g>);
    case 'dog': return v(<g transform={`translate(0,${Math.abs(Math.sin(t * 6)) * -4})`}>
      <path d="M60 300 L80 210 Q100 170 170 170 L270 175 L300 120 L320 100 L340 125 L370 140 L360 170 L320 185 L320 300 L295 300 L290 230 L180 235 L150 300 L125 300 L130 240 L95 250 L85 300Z" fill="#141111" stroke="#3b2323" strokeWidth={3} />
      <path d="M80 215 Q40 190 50 150" stroke="#141111" strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={338} cy={135} r={6} fill={C.red} /><circle cx={338} cy={135} r={16} fill={`rgba(196,34,28,${0.25 + 0.2 * Math.sin(t * 5)})`} />
    </g>);
    case 'gavel': return v(<g>
      <rect x={60} y={290} width={280} height={30} rx={6} fill="#5a3a22" />
      <g transform={`rotate(${-25 + 25 * Math.abs(Math.sin(t * 2.5))} 300 250)`}>
        <rect x={110} y={140} width={130} height={70} rx={14} fill="#7a4a26" stroke="#3a2414" strokeWidth={4} />
        <rect x={230} y={165} width={140} height={20} rx={8} fill="#7a4a26" />
      </g>
    </g>);
    case 'sms': { const lines = (arg ?? '').split('|'); return v(<g>
      <rect x={110} y={20} width={180} height={360} rx={26} fill="#151313" stroke="#4a3a36" strokeWidth={6} />
      <rect x={124} y={50} width={152} height={290} rx={8} fill="#1d2024" />
      {lines.map((l, i) => { const a = Math.min(1, Math.max(0, t * 1.5 - i * 0.9)); return <g key={i} opacity={a} transform={`translate(0,${(1 - a) * 12})`}>
        <rect x={134} y={70 + i * 70} width={132} height={56} rx={12} fill={i % 2 ? '#3a3f46' : '#2f7d55'} />
        <text x={200} y={105 + i * 70} textAnchor="middle" fontFamily={F.cap} fontWeight={700} fontSize={19} fill="#fff">{l}</text></g>; })}
    </g>); }
    case 'bin': return v(<g>
      {/* corbeille grillagée (Papierkorb) ; la mèche rougeoie */}
      <ellipse cx={200} cy={340} rx={120} ry={18} fill="rgba(0,0,0,.45)" />
      <path d="M100 110 L300 110 L270 335 L130 335Z" fill="#26201f" stroke="#7a6e68" strokeWidth={8} />
      {Array.from({length: 7}).map((_, i) => <line key={i} x1={115 + i * 28} y1={112} x2={138 + i * 21} y2={333} stroke="#7a6e68" strokeWidth={4} />)}
      {[170, 240, 300].map((y) => <line key={y} x1={100 + (y - 110) * 0.13} y1={y} x2={300 - (y - 110) * 0.13} y2={y} stroke="#7a6e68" strokeWidth={4} />)}
      <ellipse cx={200} cy={110} rx={100} ry={18} fill="#1a1414" stroke="#9a8e88" strokeWidth={8} />
      <circle cx={230} cy={100} r={10 + 4 * Math.sin(t * 13)} fill="#ff4a2a" /><circle cx={230} cy={100} r={34} fill={`rgba(255,80,40,${0.25 + 0.15 * Math.sin(t * 13)})`} />
    </g>);
    case 'hand': return v(<g transform="rotate(-12 200 200)">
      {/* main stylisée (contour gris, sans gore), avec étiquette d'asservat */}
      <path d="M150 330 L150 220 L120 160 Q112 140 128 136 Q142 134 150 150 L170 190 L170 80 Q170 62 186 62 Q202 62 202 80 L202 170 L206 66 Q206 48 222 48 Q238 48 238 66 L236 172 L246 86 Q248 70 263 71 Q278 73 276 90 L268 190 L282 120 Q286 105 300 108 Q313 112 309 128 L290 240 Q282 300 250 330Z" fill="#3a3432" stroke="#b5aaa2" strokeWidth={6} strokeLinejoin="round" />
      <line x1={250} y1={330} x2={300} y2={380} stroke="#c9a65a" strokeWidth={4} /><rect x={290} y={370} width={90} height={46} rx={6} fill={C.paper} transform="rotate(12 335 393)" /><text x={335} y={402} textAnchor="middle" fontFamily={F.type} fontSize={26} fill="#111" transform="rotate(12 335 393)">?</text>
    </g>);
    case 'coin': { const sp = Math.cos(t * 2.2); return v(<g>
      {/* pièce qui tourne lentement (ex. coin:1 DM) */}
      <ellipse cx={200} cy={340} rx={110} ry={16} fill="rgba(0,0,0,.45)" />
      <g transform={`translate(200,200) scale(${Math.max(0.12, Math.abs(sp))},1)`}>
        <circle r={130} fill="#c8c4b8" stroke="#7d786c" strokeWidth={10} />
        <circle r={104} fill="none" stroke="#9a958a" strokeWidth={4} />
        {sp > 0 && <text y={30} textAnchor="middle" fontFamily={F.title} fontSize={110} fill="#5d594f">{(arg ?? '1 DM').split(' ')[0]}</text>}
        {sp > 0 && <text y={86} textAnchor="middle" fontFamily={F.title} fontSize={40} fill="#5d594f">{(arg ?? '1 DM').split(' ').slice(1).join(' ')}</text>}
      </g>
    </g>); }
    case 'limo': return v(<g>
      {/* berline blindée sombre mais lisible (reflets, phares allumés) */}
      <ellipse cx={200} cy={300} rx={190} ry={20} fill="rgba(0,0,0,.5)" />
      <path d="M20 250 L40 200 Q70 190 110 186 L150 140 Q170 125 200 125 L270 125 Q295 125 310 145 L340 186 Q375 192 385 215 L388 250Z" fill="#3c3f46" stroke="#9aa0aa" strokeWidth={4} />
      <path d="M160 145 L195 140 L195 185 L130 185Z M210 140 L268 140 Q285 142 295 160 L315 185 L210 185Z" fill="#8fa2b8" opacity={0.75} />
      <line x1={30} y1={222} x2={385} y2={222} stroke="#c9ced6" strokeWidth={3} />
      <rect x={14} y={240} width={380} height={26} rx={10} fill="#2a2c31" />
      <circle cx={100} cy={270} r={34} fill="#111" stroke="#555" strokeWidth={6} /><circle cx={310} cy={270} r={34} fill="#111" stroke="#555" strokeWidth={6} />
      <rect x={372} y={205} width={18} height={14} rx={4} fill="#fff6d8" /><path d="M390 212 L470 190 L470 236Z" fill="rgba(255,246,216,0.25)" />
      <circle cx={210} cy={118} r={8} fill="#c9ced6" />
    </g>);
    case 'chair': return v(<g>
      {/* chaise de jardin en plastique blanc */}
      <ellipse cx={200} cy={350} rx={130} ry={18} fill="rgba(0,0,0,.45)" />
      <path d="M120 90 Q200 60 280 90 L290 220 L110 220Z" fill="#e8e6e0" stroke="#9a968c" strokeWidth={6} />
      {[150, 200, 250].map((x) => <line key={x} x1={x} y1={110} x2={x} y2={200} stroke="#b8b4aa" strokeWidth={8} />)}
      <path d="M95 220 L305 220 L315 250 L85 250Z" fill="#f2f0ea" stroke="#9a968c" strokeWidth={6} />
      <path d="M100 250 L80 350 M300 250 L320 350 M140 250 L135 340 M260 250 L265 340" stroke="#d8d5cc" strokeWidth={14} strokeLinecap="round" />
      <path d="M95 160 L70 170 L80 230 M305 160 L330 170 L320 230" stroke="#d8d5cc" strokeWidth={12} fill="none" strokeLinecap="round" />
    </g>);
    case 'towel': return v(<g transform="rotate(-8 200 200)">
      <path d="M70 120 Q200 100 330 125 L320 300 Q200 320 80 295Z" fill="#2f5aa0" stroke="#1c3866" strokeWidth={5} />
      {[150, 170, 260, 280].map((y) => <path key={y} d={`M75 ${y} Q200 ${y - 14} 326 ${y + 4}`} stroke="#5b82c4" strokeWidth={6} fill="none" />)}
      <path d="M210 200 q30 -20 60 6 q20 20 50 -4" stroke="#1a1410" strokeWidth={2.5} fill="none" />
    </g>);
    case 'book': return v(<g>
      {/* livre avec un trou de balle */}
      <ellipse cx={200} cy={330} rx={150} ry={18} fill="rgba(0,0,0,.45)" />
      <path d="M80 110 L310 90 L320 300 L90 320Z" fill="#6a2a20" stroke="#3a1410" strokeWidth={6} />
      <path d="M90 320 L320 300 L326 314 L96 334Z" fill="#e8e1d0" />
      <rect x={140} y={150} width={130} height={14} fill="#c9a65a" transform="rotate(-5 200 157)" />
      <circle cx={225} cy={230} r={20} fill="#0a0606" /><circle cx={225} cy={230} r={30} fill="none" stroke="#2a1410" strokeWidth={6} strokeDasharray="6 5" />
    </g>);
    case 'box': { const mode = arg ?? 'closed'; return v(<g>
      {/* caisse en bois enterrée (coupe du sol) ; box:open = intérieur visible, box:pipes = tuyaux d'aération vers la surface */}
      <rect x={-60} y={40} width={520} height={360} fill="#3a2a1e" />
      {[90, 160, 240, 320].map((y, i) => <path key={i} d={`M-60 ${y} Q100 ${y - 10} 200 ${y + 6} T460 ${y}`} stroke="#4a3626" strokeWidth={6} fill="none" />)}
      <rect x={-60} y={30} width={520} height={16} fill="#2a4a22" />
      {mode === 'pipes' && [130, 270].map((x) => <g key={x}><rect x={x - 10} y={20} width={20} height={110} fill="#8a8a86" stroke="#4a4a46" strokeWidth={3} /><path d={`M${x - 14} 22 L${x + 14} 22`} stroke="#4a4a46" strokeWidth={6} /></g>)}
      <rect x={60} y={130} width={280} height={190} fill={mode === 'open' ? '#1a120c' : '#8a6a42'} stroke="#4a3420" strokeWidth={8} />
      {mode !== 'open' && [175, 225, 275].map((y) => <line key={y} x1={64} y1={y} x2={336} y2={y} stroke="#5a4428" strokeWidth={5} />)}
      {mode === 'open' && <g>
        <circle cx={200} cy={165} r={14} fill={`rgba(255,236,170,${0.8 + 0.2 * Math.sin(t * 5)})`} /><circle cx={200} cy={165} r={60} fill="rgba(255,236,170,0.18)" />
        <rect x={90} y={250} width={70} height={50} fill="#d6261f" transform="rotate(-8 125 275)" /><rect x={98} y={258} width={54} height={8} fill="#f2d24a" transform="rotate(-8 125 275)" />
        <rect x={180} y={262} width={60} height={42} fill="#2f6fb5" transform="rotate(6 210 283)" />
        {[0, 1, 2].map((i) => <circle key={i} cx={275 + i * 18} cy={292 - (i % 2) * 10} r={9} fill={['#e8a33a', '#d6261f', '#5fa86a'][i]} />)}
      </g>}
    </g>); }
    case 'tape': return v(<g>
      {/* magnétophone à bandes (bobines qui tournent) */}
      <ellipse cx={200} cy={330} rx={170} ry={18} fill="rgba(0,0,0,.45)" />
      <rect x={40} y={110} width={320} height={210} rx={14} fill="#3a3532" stroke="#7a706a" strokeWidth={5} />
      {[120, 280].map((x, i) => <g key={x} transform={`rotate(${t * 90 * (i ? 1 : 1.2)} ${x} 185)`}><circle cx={x} cy={185} r={58} fill="#1a1716" stroke="#9a908a" strokeWidth={4} /><circle cx={x} cy={185} r={14} fill="#9a908a" />{[0, 120, 240].map((a) => <rect key={a} x={x - 4} y={135} width={8} height={36} fill="#5a524c" transform={`rotate(${a} ${x} 185)`} />)}</g>)}
      <path d="M120 243 L200 262 L280 243" stroke="#4a3a2a" strokeWidth={4} fill="none" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={110 + i * 50} y={280} width={34} height={22} rx={4} fill={i === 1 ? C.red : '#cfc8bc'} />)}
    </g>);
    case 'lore': { const x = ((t * 60) % 260) - 40; return v(<g>
      {/* petit wagonnet sur des rails désaffectés, qui roule (l'argent dedans) */}
      <path d="M-80 330 L480 330 M-80 352 L480 352" stroke="#7a6a60" strokeWidth={8} />
      {Array.from({length: 12}).map((_, i) => <rect key={i} x={-70 + i * 48} y={324} width={14} height={36} fill="#4a3a2e" />)}
      <g transform={`translate(${x},0)`}>
        <path d="M40 220 L200 220 L185 310 L55 310Z" fill="#5a5450" stroke="#2a2422" strokeWidth={6} />
        {[0, 1, 2].map((i) => <rect key={i} x={70 + i * 36} y={196 - i * 6} width={48} height={30} rx={4} fill="#5f8f6a" stroke="#2c4a33" strokeWidth={3} transform={`rotate(${-8 + i * 7} ${94 + i * 36} 211)`} />)}
        <circle cx={80} cy={318} r={18} fill="#1a1716" stroke="#9a908a" strokeWidth={4} /><circle cx={160} cy={318} r={18} fill="#1a1716" stroke="#9a908a" strokeWidth={4} />
      </g>
    </g>); }
    case 'sandbox': { const open = arg === 'open'; const drop = open ? Math.min(1, (t % 3) / 1.5) : 0; return v(<g>
      {/* bac à sable de voirie au double fond posé sur une bouche d'égout ; sandbox:open = l'argent tombe par en dessous */}
      <rect x={-80} y={300} width={560} height={120} fill="#1e1a19" />
      <ellipse cx={200} cy={330} rx={110} ry={18} fill="#3a3533" stroke="#6a625e" strokeWidth={4} />
      {open && <rect x={110} y={330} width={180} height={90} fill="#0a0808" />}
      <path d="M70 120 L330 120 L310 305 L90 305Z" fill="#d9a63a" stroke="#8a6420" strokeWidth={6} />
      <path d="M60 110 L340 110 L330 135 L70 135Z" fill="#c4922c" stroke="#8a6420" strokeWidth={5} />
      <text x={200} y={230} textAnchor="middle" fontFamily="Oswald" fontWeight={700} fontSize={40} fill="#5a3e10">STREUSAND</text>
      {open && [0, 1].map((i) => <rect key={i} x={150 + i * 50} y={300 + drop * 80 + i * 10} width={60} height={30} rx={4} fill="#5f8f6a" stroke="#2c4a33" strokeWidth={3} />)}
    </g>); }
    case 'booth': return v(<g>
      {/* cabine téléphonique jaune, combiné qui bouge */}
      <ellipse cx={200} cy={380} rx={130} ry={16} fill="rgba(0,0,0,.45)" />
      <rect x={100} y={20} width={200} height={360} rx={8} fill="#e8b830" stroke="#8a6a10" strokeWidth={6} />
      <rect x={100} y={20} width={200} height={40} fill="#c49a20" />
      <text x={200} y={50} textAnchor="middle" fontFamily="Oswald" fontWeight={700} fontSize={26} fill="#3a2a08">TELEFON</text>
      <rect x={125} y={75} width={150} height={280} fill="rgba(180,210,230,.35)" stroke="#8a6a10" strokeWidth={4} />
      <rect x={175} y={150} width={50} height={70} fill="#3a3532" />
      <path d="M170 140 q30 -20 60 0" stroke="#1a1716" strokeWidth={12} fill="none" transform={`rotate(${Math.sin(t * 6) * 8} 200 140)`} />
    </g>);
    case 'grave': return v(<g>
      {/* petit monticule de terre et de pierres en forêt (tombe introuvable) */}
      <ellipse cx={200} cy={330} rx={180} ry={30} fill="rgba(0,0,0,.45)" />
      <path d="M40 320 Q200 200 360 320Z" fill="#4a3a2a" stroke="#2a2018" strokeWidth={5} />
      {[[110, 290, 26], [170, 262, 32], [240, 268, 28], [300, 296, 22], [205, 300, 20]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#7a746c" stroke="#3a3632" strokeWidth={4} />)}
      {[[70, 315], [330, 312], [150, 318]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l-10 -26 M${x} ${y} l8 -22`} stroke="#3a5a2a" strokeWidth={5} />)}
      <text x={200} y={130} textAnchor="middle" fontFamily="Oswald" fontWeight={700} fontSize={110} fill={C.red} opacity={0.6 + 0.4 * Math.sin(t * 3)}>?</text>
    </g>);
    case 'tent': return v(<g>
      {/* petite tente dans les bois, feu éteint */}
      <ellipse cx={200} cy={330} rx={190} ry={26} fill="rgba(0,0,0,.45)" />
      <path d="M40 325 L200 110 L360 325Z" fill="#4f5a3a" stroke="#2a3020" strokeWidth={6} />
      <path d="M200 110 L170 325 L230 325Z" fill="#1a1c14" />
      <path d="M200 110 L200 80" stroke="#6a5a40" strokeWidth={6} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${330 + i * 6} 330 q${10 - i * 6} ${-40 - Math.sin(t * 2 + i) * 10} ${-4} ${-80}`} stroke="rgba(200,200,200,.35)" strokeWidth={4} fill="none" />)}
    </g>);
    case 'suitcase': return v(<g>
      <ellipse cx={200} cy={330} rx={150} ry={22} fill="rgba(0,0,0,.4)" />
      <rect x={160} y={90} width={80} height={40} rx={12} fill="none" stroke="#2a2224" strokeWidth={12} />
      <rect x={80} y={120} width={240} height={200} rx={20} fill="#5a2a22" stroke="#2a1410" strokeWidth={5} />
      <line x1={140} y1={125} x2={140} y2={315} stroke="#3a1a14" strokeWidth={8} /><line x1={260} y1={125} x2={260} y2={315} stroke="#3a1a14" strokeWidth={8} />
    </g>);
    case 'key': return v(<g fill="none" stroke="#c9a65a" strokeWidth={26} strokeLinecap="round"><circle cx={110} cy={200} r={70} /><circle cx={110} cy={200} r={22} strokeWidth={12} /><path d="M180 200 H370 M320 200 v60 M360 200 v45" /></g>);
    case 'money': return v(<g>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 14},${-i * 14})`}><rect x={70} y={150} width={260} height={130} rx={8} fill="#5f8f6a" stroke="#2c4a33" strokeWidth={4} /><circle cx={200} cy={215} r={34} fill="none" stroke="#2c4a33" strokeWidth={4} /></g>)}</g>);
    case 'car': return v(<g><path d="M40 260 L60 200 Q90 150 150 145 L260 145 Q310 150 340 200 L365 260 Z" fill="#141111" stroke="#3b2323" strokeWidth={3} /><rect x={30} y={250} width={340} height={40} rx={14} fill="#141111" /><circle cx={110} cy={292} r={30} fill="#050404" /><circle cx={290} cy={292} r={30} fill="#050404" /></g>);
    case 'police': return v(<g><path d="M40 260 L70 200 Q100 160 160 156 L250 156 Q300 160 330 200 L360 260 Z" fill="#e9e6e0" /><rect x={30} y={250} width={340} height={40} rx={14} fill="#2f5d3a" /><rect x={160} y={140} width={80} height={18} rx={6} fill={Math.sin(t * 18) > 0 ? '#3a7bff' : '#123'} /><circle cx={110} cy={292} r={30} fill="#111" /><circle cx={290} cy={292} r={30} fill="#111" /><text x={200} y={278} textAnchor="middle" fontFamily={F.title} fontSize={26} fill="#fff">{T.police}</text></g>);
    case 'camper': return v(<g><rect x={40} y={130} width={320} height={150} rx={20} fill="#d9d2c4" /><rect x={290} y={170} width={60} height={60} fill="#5b6a77" /><rect x={70} y={160} width={80} height={50} fill="#5b6a77" /><circle cx={110} cy={290} r={28} fill="#111" /><circle cx={300} cy={290} r={28} fill="#111" /></g>);
    case 'dna': return v(<g>{Array.from({length: 14}).map((_, i) => { const y = 40 + i * 24; const a = Math.sin(i * 0.6 + t * 2) * 90; return <g key={i}><line x1={200 - a} y1={y} x2={200 + a} y2={y} stroke={i % 3 ? '#7fb6ff' : '#ff6a6a'} strokeWidth={4} /><circle cx={200 - a} cy={y} r={8} fill="#cfe2ff" /><circle cx={200 + a} cy={y} r={8} fill="#cfe2ff" /></g>; })}</g>);
    case 'bike': return v(<g fill="none" stroke="#8a7e78" strokeWidth={14}><circle cx={110} cy={260} r={70} /><circle cx={290} cy={260} r={70} /><path d="M110 260 L180 160 L290 260 M180 160 H260 L290 260 M160 140 H200" /></g>);
    case 'cassette': return v(<g><rect x={60} y={130} width={280} height={170} rx={14} fill="#2a2523" stroke="#5a4b46" strokeWidth={4} /><rect x={100} y={160} width={200} height={70} rx={8} fill="#e9e2d2" /><circle cx={150} cy={195} r={22} fill="#2a2523" /><circle cx={250} cy={195} r={22} fill="#2a2523" /></g>);
    case 'radio': return v(<g><rect x={50} y={130} width={300} height={190} rx={20} fill="#7a4a26" /><rect x={80} y={160} width={140} height={120} fill="#3a2414" />{Array.from({length: 8}).map((_, i) => <rect key={i} x={92 + i * 16} y={220 - Math.abs(Math.sin(t * 9 + i)) * 50} width={8} height={Math.abs(Math.sin(t * 9 + i)) * 50 + 6} fill={C.amber} />)}<circle cx={290} cy={250} r={30} fill="#2a1a10" /></g>);
    default: return v(<text x={200} y={230} textAnchor="middle" fontFamily={F.title} fontSize={120} fill="#7a6a64">?</text>);
  }
};
