// Décors plats de nuit (vue de face) : maison, immeuble, ferme, fête foraine, usine, route, forêt.
import React from 'react';
import {C} from './theme';
import {rnd} from './lib';

const Win: React.FC<{x: number; y: number; w: number; h: number; on: boolean; t: number; i: number}> = ({x, y, w, h, on, t, i}) => {
  const fl = on ? 0.85 + 0.15 * Math.sin(t * 3 + i * 1.7) : 0;
  return <rect x={x} y={y} width={w} height={h} fill={on ? `rgba(240,190,90,${fl})` : '#141012'} stroke="#2a1f1f" strokeWidth={3} />;
};

export const Sky: React.FC<{moon?: boolean; tone?: string}> = ({moon = true, tone = '#1b1018'}) => (
  <g>
    <rect width={1080} height={1920} fill={tone} />
    <rect width={1080} height={1920} fill="url(#skyfade)" />
    {moon && <circle cx={820} cy={420} r={46} fill="#d8cfc4" opacity={0.75} />}
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 99) * 900} r={1.6} fill="#fff" opacity={0.25 + rnd(i + 5) * 0.4} />)}
  </g>
);

export const Ground: React.FC<{y?: number}> = ({y = 1380}) => <rect x={0} y={y} width={1080} height={1920 - y} fill="#0a0707" />;

export const SetSvg: React.FC<{set: string; t: number; windows?: number; police?: boolean; fire?: boolean; lt?: number; snow?: boolean; tracks?: number; smoke?: boolean; attic?: boolean; item?: boolean; ufo?: string; marks?: boolean; voice?: boolean; beam?: boolean; cable?: boolean}> = ({set, t, windows = 0.4, police, fire, lt = 0, snow, tracks, smoke, attic, item, ufo, marks, voice, beam, cable}) => {
  const siren = police ? (Math.sin(t * 14) > 0 ? 'rgba(60,110,255,0.32)' : 'rgba(230,40,40,0.32)') : null;
  let body: React.ReactNode = null;
  if (set === 'house' || set === 'farm') {
    const farm = set === 'farm';
    body = <g>
      <path d={farm ? 'M140 1380 L140 980 L540 760 L940 980 L940 1380Z' : 'M250 1380 L250 1000 L540 790 L830 1000 L830 1380Z'} fill="#2a1d1d" stroke="#4a2c2a" strokeWidth={4} />
      <path d={farm ? 'M100 1000 L540 730 L980 1000' : 'M220 1020 L540 770 L860 1020'} stroke="#5a2420" strokeWidth={30} fill="none" />
      {[0, 1, 2].map((i) => <Win key={i} x={(farm ? 230 : 320) + i * (farm ? 230 : 170)} y={1080} w={110} h={130} on={rnd(i + 3) < windows} t={t} i={i} />)}
      <rect x={490} y={1240} width={100} height={140} fill="#120c0c" />
      {farm && <path d="M940 1380 L940 1080 L1080 1080 L1080 1380Z" fill="#1d1414" />}
    </g>;
  } else if (set === 'flats') {
    body = <g>
      <rect x={160} y={560} width={760} height={820} fill="#221a1d" stroke="#3a2a2a" strokeWidth={4} />
      {Array.from({length: 24}).map((_, i) => <Win key={i} x={210 + (i % 4) * 175} y={620 + Math.floor(i / 4) * 125} w={100} h={84} on={rnd(i * 3.3) < windows} t={t} i={i} />)}
    </g>;
  } else if (set === 'fair') {
    const r = 330, cx = 620, cy = 900;
    body = <g stroke="#5a3a36" fill="none">
      <circle cx={cx} cy={cy} r={r} strokeWidth={10} />
      {Array.from({length: 12}).map((_, i) => { const a = i / 12 * Math.PI * 2 + t * 0.05; return <g key={i}><line x1={cx} y1={cy} x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r} strokeWidth={5} /><rect x={cx + Math.cos(a) * r - 26} y={cy + Math.sin(a) * r} width={52} height={44} fill="#2a1c1c" /><circle cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={9} fill={`rgba(255,200,110,${0.6 + 0.4 * Math.sin(t * 4 + i)})`} stroke="none" /></g>; })}
      <path d={`M${cx - 200} 1380 L${cx} ${cy} L${cx + 200} 1380`} strokeWidth={14} />
      <path d="M80 1380 L80 1200 L180 1120 L280 1200 L280 1380Z" fill="#1c1414" />
      <path d="M80 1200 L180 1120 L280 1200" stroke={C.redDeep} strokeWidth={10} />{Array.from({length: 7}).map((_, i) => <circle key={i} cx={90 + i * 30} cy={1200 - (i < 4 ? i : 6 - i) * 26} r={7} fill="#ffcf7a" opacity={0.6 + 0.4 * Math.sin(t * 5 + i)} stroke="none" />)}<circle cx={cx} cy={cy} r={r + 40} fill="url(#fairglow)" stroke="none" />
    </g>;
  } else if (set === 'factory') {
    body = <g>
      <path d="M90 1380 L90 980 L260 880 L260 980 L430 880 L430 980 L600 880 L600 980 L770 880 L770 980 L990 980 L990 1380Z" fill="#231b1d" stroke="#3a2a2a" strokeWidth={4} />
      <rect x={820} y={640} width={70} height={340} fill="#1c1517" />
      {Array.from({length: 5}).map((_, i) => <circle key={i} cx={855 + Math.sin(t + i) * 20} cy={600 - ((t * 40 + i * 60) % 300)} r={30 + i * 6} fill="rgba(120,100,100,0.18)" />)}
      {[0, 1, 2, 3].map((i) => <Win key={i} x={150 + i * 210} y={1060} w={130} h={90} on t={t} i={i} />)}
    </g>;
  } else if (set === 'road') {
    body = <g>
      <path d="M0 1380 L1080 1380 L1080 1920 L0 1920Z" fill="#1a1414" />
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={((i * 220 - t * 160) % 1320 + 1320) % 1320 - 120} y={1640} width={120} height={14} fill="#5a4a40" />)}
      <line x1={760} y1={760} x2={760} y2={1380} stroke="#2a2020" strokeWidth={12} />
      <path d="M760 760 Q760 730 700 730" stroke="#2a2020" strokeWidth={12} fill="none" />
      <path d="M690 735 L560 1380 L840 1380Z" fill="rgba(243,230,200,0.12)" />
    </g>;
  } else if (set === 'town') {
    // ruelle médiévale : maisons à colombages + porte de ville au fond
    body = <g>
      <path d="M400 1380 L400 900 L540 820 L680 900 L680 1380Z" fill="#2a1f22" stroke="#4a3434" strokeWidth={4} />
      <path d="M470 1380 L470 1150 Q540 1060 610 1150 L610 1380Z" fill="#0d0909" />
      {[[0, 640, 330], [760, 600, 320]].map(([x, top, w], j) => <g key={j}>
        <path d={`M${x} 1380 L${x} ${top + 160} L${x + w / 2} ${top} L${x + w} ${top + 160} L${x + w} 1380Z`} fill="#3a2a26" stroke="#1c1414" strokeWidth={6} />
        {[0, 1, 2].map((r) => <path key={r} d={`M${x} ${top + 260 + r * 200} H${x + w} M${x + w / 3} ${top + 160 + r * 200} V${top + 360 + r * 200} M${x + 2 * w / 3} ${top + 160 + r * 200} V${top + 360 + r * 200} M${x} ${top + 160 + r * 200} L${x + w / 3} ${top + 360 + r * 200}`} stroke="#1c1414" strokeWidth={10} />)}
        {[0, 1].map((r) => <Win key={r} x={x + w / 2 - 40} y={top + 200 + r * 220} w={80} h={90} on={rnd(j * 5 + r) < windows} t={t} i={r + j} />)}
      </g>)}
    </g>;
  } else if (set === 'bank') {
    // façade de banque moderne (années 80) + enseigne
    body = <g>
      <rect x={140} y={760} width={800} height={620} fill="#2a2224" stroke="#4a3434" strokeWidth={5} />
      <rect x={140} y={700} width={800} height={70} fill="#1c1517" />
      <text x={540} y={752} textAnchor="middle" fontFamily="Oswald" fontWeight={700} fontSize={52} letterSpacing={14} fill="#e9e2d2">BANK</text>
      {[0, 1, 2].map((i) => <Win key={i} x={190 + i * 260} y={860} w={180} h={200} on t={t} i={i} />)}
      <rect x={450} y={1130} width={180} height={250} fill="#0d0909" stroke="#4a3434" strokeWidth={5} />
    </g>;
  } else if (set === 'kaufhaus') {
    // grand magasin (façade large, vitrines éclairées, enseigne)
    body = <g>
      <rect x={60} y={560} width={960} height={820} fill="#2e2628" stroke="#4a3a3a" strokeWidth={5} />
      <rect x={60} y={500} width={960} height={80} fill="#1c1517" />
      <text x={540} y={560} textAnchor="middle" fontFamily="Oswald" fontWeight={700} fontSize={58} letterSpacing={16} fill="#e9e2d2">KAUFHAUS</text>
      {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => <Win key={`${r}${c}`} x={100 + c * 186} y={620 + r * 140} w={140} h={100} on={(r * 5 + c) % 3 !== 0} t={t} i={r * 5 + c} />))}
      {[0, 1, 2].map((i) => <rect key={i} x={110 + i * 310} y={1200} width={240} height={180} fill={`rgba(255,214,140,${0.55 + 0.1 * Math.sin(t * 2 + i)})`} stroke="#4a3a3a" strokeWidth={6} />)}
    </g>;
  } else if (set === 'rathaus') {
    // hôtel de ville en brique rouge avec tour d'horloge (type Rotes Rathaus)
    body = <g>
      <rect x={430} y={330} width={220} height={480} fill="#6a2e26" stroke="#3a1a16" strokeWidth={5} />
      <rect x={470} y={250} width={140} height={90} fill="#5a2620" /><path d="M460 255 L540 170 L620 255Z" fill="#3a3a3a" />
      <circle cx={540} cy={420} r={48} fill="#e9e2d2" stroke="#3a1a16" strokeWidth={6} /><line x1={540} y1={420} x2={540} y2={386} stroke="#111" strokeWidth={6} /><line x1={540} y1={420} x2={566} y2={430} stroke="#111" strokeWidth={5} />
      <rect x={70} y={760} width={940} height={620} fill="#7a3428" stroke="#3a1a16" strokeWidth={5} />
      {[0, 1].map((r) => Array.from({length: 7}).map((_, c) => <Win key={`${r}${c}`} x={110 + c * 128} y={820 + r * 200} w={80} h={140} on={(r * 7 + c) % 3 === 1} t={t} i={r * 7 + c} />))}
      <path d="M470 1380 L470 1240 Q540 1170 610 1240 L610 1380Z" fill="#1a0e0c" stroke="#3a1a16" strokeWidth={6} />
    </g>;
  } else if (set === 'highway') {
    // autobahn de nuit vue en perspective (au-dessus du sol), lignes qui défilent, voiture qui fuit
    body = <g>
      <path d="M500 900 L580 900 L1040 1380 L40 1380Z" fill="#2a2122" />
      <path d="M500 900 L40 1380 M580 900 L1040 1380" stroke="#6a5a4a" strokeWidth={6} />
      {Array.from({length: 8}).map((_, i) => { const k = ((i / 8 + t * 0.8) % 1); return <rect key={i} x={540 - 3 - k * 9} y={900 + k * k * 480} width={6 + k * 18} height={10 + k * 60} fill="#e9e2d2" opacity={0.85} />; })}
      <g transform={`translate(${540 + Math.sin(t * 3) * 12},${1180 + Math.sin(t * 9) * 3})`}>
        <path d="M-150 60 L-130 -10 Q-110 -60 -60 -64 L60 -64 Q110 -60 130 -10 L150 60Z" fill="#0b0808" />
        <rect x={-160} y={50} width={320} height={46} rx={12} fill="#0b0808" />
        <rect x={-140} y={58} width={50} height={18} fill={C.red} /><rect x={90} y={58} width={50} height={18} fill={C.red} />
      </g>
      <rect x={760} y={760} width={220} height={140} rx={10} fill="#1f4fa8" stroke="#e9e2d2" strokeWidth={6} />
      <text x={870} y={858} textAnchor="middle" fontFamily="Oswald" fontWeight={700} fontSize={84} fill="#fff">A3</text>
      <line x1={870} y1={900} x2={870} y2={1380} stroke="#2a2020" strokeWidth={14} />
    </g>;
  } else if (set === 'street') {
    // zone piétonne : façades, foule, flashs d'appareils photo
    body = <g>
      {[[0, 700, 300], [300, 620, 260], [560, 680, 240], [800, 640, 280]].map(([x, top, w], j) => <g key={j}>
        <rect x={x} y={top} width={w} height={1380 - top} fill={j % 2 ? '#2a2022' : '#30262a'} stroke="#1c1414" strokeWidth={5} />
        {[0, 1, 2].map((r) => <Win key={r} x={x + 40} y={top + 60 + r * 170} w={w - 80} h={100} on={rnd(j * 7 + r) < windows} t={t} i={r + j} />)}
      </g>)}
      {Array.from({length: 16}).map((_, i) => { const x = 30 + i * 66 + (rnd(i) - 0.5) * 30; const h = 150 + rnd(i + 3) * 70; return <g key={i}><circle cx={x} cy={1380 - h - 26} r={26} fill="#0b0808" /><rect x={x - 30} y={1380 - h} width={60} height={h} rx={20} fill="#0b0808" /></g>; })}
      {Array.from({length: 6}).map((_, i) => { const on = Math.sin(t * (7 + i) + i * 2) > 0.93; return on ? <circle key={i} cx={80 + i * 180} cy={1160 + (i % 2) * 40} r={70} fill="rgba(255,255,255,0.55)" /> : null; })}
    </g>;
  } else if (set === 'kloster') {
    // abbaye baroque : façade à deux tours, cour pavée
    body = <g>
      <path d="M260 1380 L260 820 Q540 700 820 820 L820 1380Z" fill="#2c2224" stroke="#4a3434" strokeWidth={5} />
      {[200, 760].map((x, j) => <g key={j}><rect x={x} y={560} width={120} height={820} fill="#261d1f" stroke="#4a3434" strokeWidth={5} /><path d={`M${x - 10} 560 Q${x + 60} 430 ${x + 130} 560Z`} fill="#3a4a40" /><line x1={x + 60} y1={470} x2={x + 60} y2={400} stroke="#8a7a6a" strokeWidth={6} /><Win x={x + 30} y={700} w={60} h={110} on={rnd(j + 9) < windows} t={t} i={j} /></g>)}
      <path d="M470 1380 L470 1180 Q540 1100 610 1180 L610 1380Z" fill="#0d0909" />
      <circle cx={540} cy={940} r={60} fill="none" stroke="#4a3434" strokeWidth={8} />
    </g>;
  } else if (set === 'bathroom') {
    // salle de bain : carrelage, baignoire, ampoule qui grésille
    const flick = Math.sin(t * 23) > 0.9 ? 0.35 : 1;
    body = <g>
      <rect x={0} y={0} width={1080} height={1380} fill="#1c2224" />
      {Array.from({length: 12}).map((_, r) => Array.from({length: 9}).map((__, c) => <rect key={r * 9 + c} x={c * 120 + 4} y={500 + r * 74} width={112} height={66} fill="#2a3234" stroke="#151a1b" strokeWidth={3} />))}
      <line x1={540} y1={0} x2={540} y2={420} stroke="#111" strokeWidth={6} />
      <circle cx={540} cy={440} r={34} fill={`rgba(255,236,190,${0.9 * flick})`} />
      <path d={`M540 450 L180 1380 L900 1380Z`} fill={`rgba(255,236,190,${0.07 * flick})`} />
      <path d="M120 1060 L960 1060 L920 1340 Q900 1380 860 1380 L220 1380 Q180 1380 160 1340Z" fill="#e8e4da" stroke="#8a857a" strokeWidth={6} />
      <rect x={100} y={1040} width={880} height={36} rx={14} fill="#f4f1ea" stroke="#8a857a" strokeWidth={5} />
      <path d="M880 1040 L880 960 Q880 930 910 930 L940 930" fill="none" stroke="#9a9a9a" strokeWidth={14} />
      {item && <g><path d="M300 1050 Q300 990 350 985 L730 985 Q780 990 780 1050Z" fill="#b5221b" stroke="#5a1210" strokeWidth={6} /><rect x={520} y={990} width={40} height={34} rx={5} fill="#c9a65a" /></g>}
    </g>;
  } else if (set === 'station') {
    // quai de gare : auvent, horloge, train qui part
    body = <g>
      <path d="M0 760 L1080 640 L1080 700 L0 830Z" fill="#2a2224" />
      {[120, 400, 680, 960].map((x, i) => <rect key={i} x={x} y={760 - x * 0.11} width={22} height={620} fill="#1d1617" />)}
      <circle cx={540} cy={930} r={70} fill="#e9e2d2" stroke="#1d1617" strokeWidth={10} />
      <line x1={540} y1={930} x2={540} y2={880} stroke="#111" strokeWidth={8} /><line x1={540} y1={930} x2={540 + 40 * Math.sin(t * 0.2)} y2={930 - 40 * Math.cos(t * 0.2)} stroke="#c4221c" strokeWidth={5} />
      <g transform={`translate(${-((t * 120) % 1600) + 1080},0)`}>
        <rect x={0} y={1120} width={900} height={230} rx={30} fill="#3a3a44" stroke="#1d1617" strokeWidth={6} />
        {Array.from({length: 6}).map((_, i) => <rect key={i} x={40 + i * 140} y={1160} width={100} height={70} rx={8} fill={`rgba(255,226,170,${0.5 + 0.3 * Math.sin(i + t)})`} />)}
        <rect x={0} y={1270} width={900} height={18} fill="#c4221c" />
      </g>
      <rect x={0} y={1350} width={1080} height={30} fill="#d8c94a" opacity={0.7} />
    </g>;
  } else if (set === 'cliff') {
    // falaise de grès rouge au-dessus d'une rivière, lumières de la ville au loin
    body = <g>
      {Array.from({length: 18}).map((_, i) => <circle key={i} cx={30 + i * 30} cy={1215 - (i % 3) * 14} r={4} fill={`rgba(240,190,90,${0.4 + 0.3 * Math.sin(t * 2 + i)})`} />)}
      <rect x={0} y={1240} width={1080} height={140} fill="#141c28" />
      {Array.from({length: 7}).map((_, i) => <rect key={i} x={((i * 150 + t * 40) % 1200) - 120} y={1270 + (i % 3) * 30} width={90} height={4} fill="#5a6a80" opacity={0.5} />)}
      <path d="M470 1380 L520 1120 L560 980 L610 860 L680 740 L760 650 L880 590 L1080 560 L1080 1380Z" fill="#6b2318" />
      <path d="M560 980 L1080 940 M610 860 L1080 820 M680 740 L1080 720 M520 1120 L1080 1090 M500 1250 L1080 1230" stroke="#4a160f" strokeWidth={8} />
      <path d="M640 1000 L700 900 M820 1150 L860 1040 M900 800 L940 700" stroke="#3a110c" strokeWidth={5} />
      {Array.from({length: 8}).map((_, i) => { const x = 790 + i * 40, y = 600 - (i % 2) * 8; return <path key={i} d={`M${x} ${y - 90} L${x + 26} ${y} L${x - 26} ${y}Z`} fill="#120e0f" />; })}
    </g>;
  } else if (set === 'lighthouse') {
    // côte la nuit : phare au loin dont le faisceau tourne
    const a = Math.sin(t * 1.6);
    body = <g>
      <rect x={0} y={1180} width={1080} height={200} fill="#141c28" />
      {Array.from({length: 7}).map((_, i) => <rect key={i} x={((i * 160 + t * 30) % 1200) - 120} y={1220 + (i % 3) * 40} width={100} height={4} fill="#5a6a80" opacity={0.5} />)}
      <path d={`M760 700 L${760 - 1400 * Math.cos(a * 0.6)} ${700 - 160 + a * 120} L${760 - 1400 * Math.cos(a * 0.6)} ${700 + 160 + a * 120}Z`} fill="rgba(255,240,200,0.10)" />
      <path d="M730 1180 L745 720 L775 720 L790 1180Z" fill="#2a1f22" />
      {[800, 900, 1000, 1100].map((y) => <rect key={y} x={737} y={y} width={46} height={30} fill="#6b2318" />)}
      <rect x={738} y={680} width={44} height={40} fill={`rgba(255,240,190,${0.7 + 0.3 * Math.abs(a)})`} />
      <circle cx={760} cy={700} r={70} fill="rgba(255,240,190,0.15)" />
      <path d="M730 680 L760 650 L790 680Z" fill="#2a1f22" />
    </g>;
  } else if (set === 'crevice') {
    // forêt + rochers calcaires avec une fente sombre au milieu
    body = <g>
      {Array.from({length: 10}).map((_, i) => { const x = rnd(i * 3.1) * 1080, h = 400 + rnd(i + 4) * 400; return <path key={i} d={`M${x} ${1100 - h} L${x + 80} 1100 L${x - 80} 1100Z`} fill="#120e0f" />; })}
      <path d="M80 1380 L120 1020 L260 900 L470 870 L500 1380Z" fill="#4a4448" />
      <path d="M580 1380 L560 880 L780 860 L960 960 L1010 1380Z" fill="#433d41" />
      <path d="M470 870 L500 1380 L580 1380 L560 880 L520 860Z" fill="#050304" />
      <path d="M150 1100 L460 1080 M120 1250 L480 1230 M600 1050 L980 1080 M610 1220 L1000 1240" stroke="#2e292c" strokeWidth={6} />
      <ellipse cx={530} cy={1300} rx={60} ry={14} fill={`rgba(255,240,200,${0.08 + 0.05 * Math.sin(t * 3)})`} />
    </g>;
  } else if (set === 'river') {
    // fleuve la nuit ; avec item : une grue sort une voiture de l'eau (elle monte pendant le plan)
    const up = item ? Math.min(1, lt / 2.2) : 0;
    const cy = 1250 - up * 330;
    body = <g>
      <path d="M0 1120 L1080 1090 L1080 1180 L0 1200Z" fill="#100c0d" />
      {Array.from({length: 6}).map((_, i) => { const x = 60 + i * 190, h = 160 + rnd(i * 7) * 160; return <path key={i} d={`M${x} ${1110 - h} L${x + 50} 1110 L${x - 50} 1110Z`} fill="#120e0f" />; })}
      <rect x={0} y={1180} width={1080} height={200} fill="#141c28" />
      {Array.from({length: 9}).map((_, i) => <rect key={i} x={((i * 140 + t * 50) % 1250) - 140} y={1210 + (i % 4) * 40} width={110} height={4} fill="#5a6a80" opacity={0.5} />)}
      {item && <g>
        <path d="M900 1380 L900 640 L940 640 L940 1380Z" fill="#2a2224" />
        <path d="M920 650 L470 600 L470 625 L920 680Z" fill="#3a2e30" />
        <line x1={540} y1={612} x2={540} y2={cy - 80} stroke="#8a7a70" strokeWidth={5} />
        <g transform={`translate(380,${cy - 150}) rotate(${-6 + Math.sin(t * 2) * 2} 160 150)`}>
          <path d="M20 240 L45 180 Q75 135 130 130 L230 130 Q280 135 305 180 L330 240Z" fill="#3a4048" stroke="#1c2024" strokeWidth={4} />
          <rect x={10} y={232} width={330} height={44} rx={14} fill="#2c3238" />
          <path d="M95 175 Q120 148 150 146 L170 146 L170 180Z" fill="#141a20" /><path d="M190 146 L225 146 Q255 150 275 180 L190 180Z" fill="#141a20" />
          <circle cx={90} cy={280} r={30} fill="#0c0c0c" /><circle cx={270} cy={280} r={30} fill="#0c0c0c" />
          {Array.from({length: 8}).map((_, i) => <circle key={i} cx={30 + i * 42} cy={290 + ((t * 300 + i * 50) % 140)} r={5} fill="#8fa6c0" opacity={0.7} />)}
        </g>
        {up < 1 && <rect x={0} y={Math.max(1180, cy + 60)} width={1080} height={200} fill="#141c28" opacity={0.85} />}
      </g>}
    </g>;
  } else if (set === 'airport') {
    // terminal vitré, avion qui décolle ; avec item : grillage au premier plan + champ
    const px = ((lt * 220) % 1500) - 300;
    body = <g>
      <path d={`M${px} ${700 - (px + 300) * 0.18} l120 -20 l40 -30 l20 0 l-20 40 l80 -5 l10 12 l-240 30Z`} fill="#2a2224" />
      {[0, 1, 2].map((i) => <circle key={i} cx={px + 40 + i * 70} cy={700 - (px + 300) * 0.18 - 10} r={4} fill={i === 1 ? '#ff4a3a' : '#fff'} opacity={0.5 + 0.5 * Math.sin(t * 6 + i)} />)}
      <rect x={60} y={900} width={960} height={480} fill="#1d1719" />
      <path d="M40 900 L540 820 L1040 900Z" fill="#2a2224" />
      {Array.from({length: 8}).map((_, i) => <rect key={i} x={90 + i * 118} y={960} width={96} height={300} fill={`rgba(240,200,120,${0.18 + 0.08 * Math.sin(t + i)})`} stroke="#2a1f1f" strokeWidth={4} />)}
      <rect x={430} y={1170} width={220} height={210} fill="#0d0a0b" stroke="#3a2e30" strokeWidth={5} />
      <text x={540} y={880} textAnchor="middle" fontFamily="Oswald, sans-serif" fontSize={54} fill="#c9bfb4" letterSpacing={8}>AIRPORT · VARNA</text>
      {item && <g>
        <rect x={0} y={1380} width={1080} height={540} fill="#1a1608" />
        {Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={1420 + rnd(i + 30) * 480} r={14} fill="#6b5a1a" opacity={0.7} />)}
        <g stroke="#7a7470" strokeWidth={3} opacity={0.8}>{Array.from({length: 28}).map((_, i) => <line key={i} x1={i * 40} y1={1150} x2={i * 40 + 160} y2={1420} />)}{Array.from({length: 28}).map((_, i) => <line key={'b' + i} x1={i * 40 + 160} y1={1150} x2={i * 40} y2={1420} />)}</g>
        <rect x={0} y={1140} width={1080} height={10} fill="#8a8480" />
      </g>}
    </g>;
  } else if (set === 'dentist') {
    // cabinet de dentiste carrelé : fauteuil, lampe scialytique, crachoir (d'où sort la « voix »)
    const flick = Math.sin(t * 19) > 0.93 ? 0.4 : 1;
    body = <g>
      <rect x={0} y={0} width={1080} height={1380} fill="#1d2526" />
      {Array.from({length: 13}).map((_, r) => Array.from({length: 9}).map((__, c) => <rect key={r * 9 + c} x={c * 120 + 4} y={420 + r * 74} width={112} height={66} fill="#27302f" stroke="#141a1a" strokeWidth={3} />))}
      <path d="M760 0 L760 520 L620 640" fill="none" stroke="#5c6466" strokeWidth={16} />
      <ellipse cx={600} cy={660} rx={90} ry={44} fill="#3c4446" stroke="#8a9194" strokeWidth={5} />
      <ellipse cx={600} cy={672} rx={66} ry={24} fill={`rgba(255,246,220,${0.95 * flick})`} />
      <path d="M540 690 L250 1380 L960 1380 L660 690Z" fill={`rgba(255,246,220,${0.06 * flick})`} />
      <path d="M260 1150 Q300 1060 420 1060 L760 1040 Q830 1030 860 960 L900 980 Q880 1110 770 1130 L430 1150 L430 1260 L300 1260Z" fill="#7a1f18" stroke="#3a0e0b" strokeWidth={6} />
      <rect x={330} y={1260} width={60} height={120} fill="#3a3f41" /><rect x={240} y={1360} width={240} height={24} rx={8} fill="#3a3f41" />
      <rect x={140} y={980} width={24} height={400} fill="#4a5153" />
      <ellipse cx={152} cy={975} rx={80} ry={30} fill="#d9dcd8" stroke="#8a908c" strokeWidth={5} />
      <ellipse cx={152} cy={972} rx={46} ry={14} fill="#1a2020" />
      <rect x={880} y={860} width={140} height={90} fill="#3a4143" stroke="#596062" strokeWidth={4} />
      {Array.from({length: 4}).map((_, i) => <line key={i} x1={895 + i * 34} y1={880} x2={895 + i * 34} y2={935} stroke="#9aa2a4" strokeWidth={5} />)}
    </g>;
  } else if (set === 'avenue') {
    // avenue au petit matin (gris-bleu, pas noir) : route en perspective, trottoir, arbres nus, réverbères
    body = <g>
      <rect width={1080} height={1380} fill="url(#dawn)" />
      <rect x={0} y={760} width={1080} height={300} fill="rgba(210,200,200,0.10)" />
      {Array.from({length: 9}).map((_, i) => { const x = 40 + i * 130 + (i % 2) * 20, h = 380 + rnd(i * 3) * 160; return <g key={i} stroke="#2c2a30" fill="none"><line x1={x} y1={1000} x2={x} y2={1000 - h} strokeWidth={14} />{[0.4, 0.6, 0.8].map((f, j) => <path key={j} d={`M${x} ${1000 - h * f} q${(j % 2 ? 1 : -1) * 60} -50 ${(j % 2 ? 1 : -1) * 90} -120`} strokeWidth={6} />)}</g>; })}
      <path d="M0 1000 L1080 1000 L1080 1920 L0 1920Z" fill="#4a4648" />
      <path d="M420 1000 L660 1000 L1080 1600 L1080 1920 L0 1920 L0 1600Z" fill="#3a383c" />
      {Array.from({length: 6}).map((_, i) => { const u = ((i / 6) + t * 0.15) % 1; const y = 1000 + u * u * 900, w = 6 + u * 30, h = 10 + u * 90; return <rect key={i} x={540 - w / 2} y={y} width={w} height={h} fill="#c9c2b4" opacity={0.75} />; })}
      <path d="M660 1000 L1080 1560 L1080 1600 L652 1000Z" fill="#8a8486" />
      <path d="M420 1000 L0 1560 L0 1600 L428 1000Z" fill="#8a8486" />
      {[260, 820].map((x, i) => <g key={i}><line x1={x} y1={1060} x2={x} y2={700} stroke="#2a282c" strokeWidth={10} /><circle cx={x + (i ? -30 : 30)} cy={700} r={14} fill="rgba(255,236,190,0.9)" /><circle cx={x + (i ? -30 : 30)} cy={700} r={60} fill="rgba(255,236,190,0.12)" /></g>)}
    </g>;
  } else if (set === 'beach') {
    // plage la nuit : mer, parasols, lumières d'hôtels
    body = <g>
      {Array.from({length: 14}).map((_, i) => <rect key={i} x={20 + i * 76} y={1020 - (i % 4) * 60} width={60} height={160 + (i % 4) * 60} fill="#1d1719" />)}
      {Array.from({length: 40}).map((_, i) => <rect key={'w' + i} x={30 + (i % 14) * 76 + (i % 2) * 22} y={1050 - ((i % 14) % 4) * 60 + Math.floor(i / 14) * 40} width={14} height={14} fill={`rgba(240,190,90,${rnd(i) > 0.4 ? 0.7 : 0.1})`} />)}
      <rect x={0} y={1180} width={1080} height={110} fill="#141c28" />
      {Array.from({length: 7}).map((_, i) => <rect key={i} x={((i * 160 + t * 40) % 1250) - 140} y={1200 + (i % 3) * 30} width={100} height={4} fill="#5a6a80" opacity={0.5} />)}
      <rect x={0} y={1290} width={1080} height={90} fill="#3a2e22" />
      {[200, 540, 880].map((x, i) => <g key={i}><line x1={x} y1={1380} x2={x} y2={1230} stroke="#2a2224" strokeWidth={8} /><path d={`M${x - 110} 1250 Q${x} 1170 ${x + 110} 1250Z`} fill={i === 1 ? '#7a1f18' : '#2a2224'} /></g>)}
    </g>;
  } else if (set === 'hill') {
    body = <g><path d="M-50 1400 Q300 900 620 980 Q900 1040 1130 1400Z" fill="#1c1517" /><path d="M520 1000 Q600 930 700 1010" stroke="#3a2a2a" strokeWidth={6} fill="none" /></g>;
  } else if (set === 'forest') {
    body = <g>{Array.from({length: 14}).map((_, i) => { const x = rnd(i * 2.2) * 1080, h = 500 + rnd(i) * 500; return <path key={i} d={`M${x} ${1380 - h} L${x + 90} 1380 L${x - 90} 1380Z`} fill={i % 2 ? '#120e0f' : '#1a1415'} />; })}</g>;
  }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b4252" /><stop offset=".7" stopColor="#6a5a5c" /><stop offset="1" stopColor="#8a6e66" /></linearGradient><linearGradient id="snowfield" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8f8794" /><stop offset=".6" stopColor="#625a68" /><stop offset="1" stopColor="#2a2430" /></linearGradient><radialGradient id="fairglow"><stop offset="0" stopColor="#ff9a50" stopOpacity={0.16} /><stop offset="1" stopColor="#ff9a50" stopOpacity={0} /></radialGradient><linearGradient id="skyfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.6} /><stop offset=".6" stopColor="#3a1414" stopOpacity={0.3} /><stop offset="1" stopColor="#000" stopOpacity={0.8} /></linearGradient></defs>
      {set !== 'avenue' && <Sky moon={set !== 'factory'} />}
      {body}
      {snow ? <g>
        <rect x={0} y={1380} width={1080} height={540} fill="url(#snowfield)" />
        <path d="M0 1380 Q300 1360 540 1384 T1080 1376 L1080 1400 L0 1400Z" fill="#8a8290" opacity={0.6} />
        {Array.from({length: 60}).map((_, i) => <circle key={i} cx={(rnd(i * 1.7) * 1080 + Math.sin(t + i) * 20) % 1080} cy={((rnd(i * 2.9) * 1920) + t * (60 + rnd(i) * 50)) % 1920} r={2 + rnd(i * 5) * 3} fill="#fff" opacity={0.55} />)}
      </g> : set === 'avenue' ? null : <Ground />}
      {tracks !== undefined && (() => {
        // traces de pas qui partent de la forêt (bas gauche) vers la porte, et aucune qui revient
        const n = 14, shown = Math.floor(n * tracks);
        return <g>{Array.from({length: shown}).map((_, i) => { const u = i / (n - 1); const x = 40 + u * 500 + (i % 2 ? 24 : -24); const y = 1890 - u * 500; return <ellipse key={i} cx={x} cy={y} rx={26 - u * 12} ry={42 - u * 20} fill="#1c1519" opacity={0.9} transform={`rotate(-45 ${x} ${y})`} />; })}</g>;
      })()}
      {ufo === 'fall' && [0, 1, 2].map((i) => { const y = 300 + ((lt * 260 + i * 120) % 820); return <g key={i}><circle cx={430 + i * 110} cy={y} r={70} fill="rgba(255,235,200,0.12)" /><circle cx={430 + i * 110} cy={y} r={14} fill={i === 1 ? '#ff4a3a' : '#fff3d8'} /></g>; })}
      {ufo === 'craft' && <g transform={`translate(540,${1060 + Math.sin(t * 2) * 12})`}>
        <circle r={330} fill="rgba(255,250,235,0.10)" /><circle r={190} fill="rgba(255,250,235,0.14)" />
        <path d="M0 -130 L150 110 L-150 110Z" fill="#8d8f96" stroke="#d9dbe2" strokeWidth={4} />
        <path d="M0 -130 L150 110 L60 110Z" fill="#6d6f76" />
        <circle cx={0} cy={-140} r={18 + 6 * Math.sin(t * 9)} fill="#ff3a2a" /><circle cx={0} cy={-140} r={60} fill={`rgba(255,60,40,${0.25 + 0.2 * Math.sin(t * 9)})`} />
        {[-100, -35, 35, 100].map((x) => <circle key={x} cx={x} cy={122} r={12} fill={`rgba(90,150,255,${0.6 + 0.4 * Math.sin(t * 6 + x)})`} />)}
      </g>}
      {(ufo === 'red' || ufo === 'split') && (() => { const sp = ufo === 'split' ? Math.max(0, lt - 0.3) : 0; return <g>
        {sp === 0 ? <g><circle cx={560} cy={1000} r={150} fill={`rgba(255,60,30,${0.18 + 0.1 * Math.sin(t * 7)})`} /><circle cx={560} cy={1000} r={60 + 8 * Math.sin(t * 7)} fill="#ff3d24" />
          {Array.from({length: 10}).map((_, i) => <circle key={i} cx={560 + Math.sin(i * 2.1) * 40} cy={1060 + ((lt * 200 + i * 37) % 260)} r={5} fill="#ffb08a" opacity={0.8} />)}</g>
          : Array.from({length: 5}).map((_, i) => { const ang = -Math.PI / 2 + (i - 2) * 0.55; const d = Math.min(1, sp) * 260; return <g key={i}><circle cx={560 + Math.cos(ang) * d} cy={1000 + Math.sin(ang) * d} r={50} fill="rgba(255,255,255,0.15)" /><circle cx={560 + Math.cos(ang) * d} cy={1000 + Math.sin(ang) * d} r={16} fill="#fff" /></g>; })}
      </g>; })()}
      {marks && (() => { const P = [[540, 1480], [360, 1720], [720, 1720]]; const g = 0.5 + 0.5 * Math.sin(t * 5); return <g>
        <path d={`M${P[0]} L${P[1]} L${P[2]}Z`} fill="none" stroke="#c4221c" strokeWidth={5} strokeDasharray="18 14" opacity={Math.min(1, lt)} />
        {P.map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={70} ry={34} fill={`rgba(120,255,120,${0.10 * g})`} /><ellipse cx={x} cy={y} rx={46} ry={22} fill="#030202" stroke="#2a2020" strokeWidth={4} /></g>)}
      </g>; })()}
      {voice && (() => { const [vx, vy] = set === 'dentist' ? [152, 960] : set === 'bathroom' ? [880, 940] : [540, 1100]; return <g>
        {[0, 1, 2, 3].map((i) => { const u = ((lt * 0.9 + i * 0.25) % 1); return <path key={i} d={`M${vx - 60 - u * 260} ${vy - 40 - u * 360} Q${vx} ${vy - 120 - u * 520} ${vx + 60 + u * 260} ${vy - 40 - u * 360}`} fill="none" stroke="#e0261e" strokeWidth={10 - u * 6} opacity={0.9 * (1 - u)} />; })}
        <circle cx={vx} cy={vy} r={70 + 12 * Math.sin(t * 11)} fill={`rgba(224,38,30,${0.22 + 0.12 * Math.sin(t * 11)})`} />
      </g>; })()}
      {beam && <g transform={set === 'avenue' ? 'translate(0,-330)' : undefined}>
        {/* lumière invisible (barrière lumineuse) en travers de la route, rendue visible en rouge */}
        <rect x={20} y={1520} width={34} height={80} fill="#2a2224" stroke="#5a4b46" strokeWidth={3} /><rect x={1026} y={1520} width={34} height={80} fill="#2a2224" stroke="#5a4b46" strokeWidth={3} />
        <line x1={54} y1={1556} x2={54 + 972 * Math.min(1, lt / 0.6)} y2={1556} stroke="rgba(255,40,30,0.35)" strokeWidth={22} />
        <line x1={54} y1={1556} x2={54 + 972 * Math.min(1, lt / 0.6)} y2={1556} stroke="#ff3a2a" strokeWidth={4 + 2 * Math.sin(t * 20)} />
      </g>}
      {cable && <g transform={set === 'avenue' ? 'translate(0,-470)' : undefined}>
        <rect x={0} y={1440} width={1080} height={480} fill="rgba(40,30,28,0.6)" />
        <path d={`M40 1700 L${40 + 1000 * Math.min(1, lt / 1.2)} 1700`} stroke="#d6261f" strokeWidth={10} strokeDasharray="30 14" style={{filter: 'drop-shadow(0 0 8px #d6261f)'}} />
      </g>}
      {snow && (set === 'farm' || set === 'house') && <path d={set === 'farm' ? 'M110 992 L540 728 L970 992 L940 1000 L540 752 L140 1000Z' : 'M230 1018 L540 776 L850 1018 L830 1026 L540 798 L250 1026Z'} fill="#cfc8d2" opacity={0.85} />}
      {smoke && Array.from({length: 6}).map((_, i) => <circle key={i} cx={760 + Math.sin(t * 0.8 + i) * 25} cy={820 - ((t * 45 + i * 55) % 330)} r={24 + ((t * 45 + i * 55) % 330) / 8} fill="rgba(200,190,190,0.16)" />)}
      {smoke && <rect x={735} y={800} width={50} height={110} fill="#1d1414" />}
      {attic && <g><rect x={505} y={880} width={70} height={60} fill={`rgba(240,190,90,${0.35 + 0.35 * Math.abs(Math.sin(t * 2.3))})`} stroke="#2a1f1f" strokeWidth={4} /></g>}
      {fire && <g>{Array.from({length: 9}).map((_, i) => { const x = 330 + i * 50, h = 160 + Math.abs(Math.sin(t * 7 + i * 1.3)) * 140; return <path key={i} d={`M${x - 40} 1240 Q${x} ${1240 - h} ${x + 40} 1240Z`} fill={i % 2 ? '#e8701e' : '#f2b23a'} opacity={0.9} />; })}<rect width={1080} height={1920} fill="rgba(230,110,30,0.10)" /></g>}
      {siren && <rect width={1080} height={1920} fill={siren} style={{mixBlendMode: 'screen'}} />}
    </svg>
  );
};
