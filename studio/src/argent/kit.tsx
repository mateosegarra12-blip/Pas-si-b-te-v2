// =====================================================================
// Style « ARGENT & AIDES » — boîte à éléments (dessin plat, papier découpé)
// Toutes les vidéos de la série utilisent ces éléments : changer une couleur
// ou un dessin ici le change partout.
// Chaque élément reçoit lt = secondes écoulées depuis son apparition.
// =====================================================================
import React from 'react';

export const A = {
  paper: '#EDE6D6',
  cream: '#FBF7EE',
  navy: '#1C2B4B',
  navy2: '#2B3F66',
  green: '#2F9B5A',
  green2: '#3DB36B',
  greenLight: '#CFEBD9',
  red: '#D8402F',
  redLight: '#F6D3CC',
  yellow: '#F2C230',
  mustard: '#E0A526',
  grey: '#9AA3B2',
  line: '#D9D2C2',
  skin: '#F2C7A5',
  skin2: '#C98D62',
  shadow: 'rgba(40,30,10,0.16)',
};
export const FONT_A = "'Montserrat', 'Arial Black', sans-serif";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (p: number) => 1 - Math.pow(1 - clamp(p), 3);

// ombre « papier découpé » (forme décalée vers le bas)
export const cut = {filter: `drop-shadow(0px 7px 0px ${A.shadow})`};

// ----------------------------------------------------------- bandeau
export const Label: React.FC<{text: string; bg?: string; color?: string; size?: number; lt: number; sub?: string; outline?: boolean}> = ({
  text, bg = A.navy, color = '#fff', size = 64, lt, sub, outline,
}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', ...cut}}>
    <div
      style={{
        background: outline ? A.cream : bg, color: outline ? bg : color, border: outline ? `6px solid ${bg}` : 'none',
        fontFamily: FONT_A, fontWeight: 900, fontSize: size, letterSpacing: 1, padding: `${size * 0.14}px ${size * 0.38}px`,
        textTransform: 'uppercase', whiteSpace: 'nowrap', lineHeight: 1.05, borderRadius: 6,
      }}
    >
      {text}
    </div>
    {sub ? (
      <div style={{marginTop: 8, background: A.cream, color: A.navy, fontFamily: FONT_A, fontWeight: 800, fontSize: size * 0.42, padding: '4px 14px', borderRadius: 4}}>
        {sub}
      </div>
    ) : null}
  </div>
);

// ----------------------------------------------------------- pastille numérotée
export const Pastille: React.FC<{n: string | number; size?: number; bg?: string; lt: number}> = ({n, size = 150, bg = A.navy, lt}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={cut}>
    <circle cx="50" cy="50" r="46" fill={bg} />
    <circle cx="50" cy="50" r="40" fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={2} />
    <text x="50" y="68" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={52} fill="#fff">{n}</text>
  </svg>
);

// ----------------------------------------------------------- billet
export const Bill: React.FC<{w?: number; v?: string}> = ({w = 300, v = '100'}) => (
  <svg width={w} height={w * 0.5} viewBox="0 0 200 100" style={cut}>
    <rect x="2" y="2" width="196" height="96" rx="8" fill={A.green} />
    <rect x="10" y="10" width="180" height="80" rx="5" fill="none" stroke={A.greenLight} strokeOpacity={0.6} strokeWidth={3} />
    <circle cx="100" cy="50" r="24" fill={A.green2} stroke={A.greenLight} strokeWidth={3} />
    <text x="100" y="60" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={28} fill="#fff">€</text>
    <text x="30" y="34" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={18} fill="#fff">{v}</text>
    <text x="170" y="82" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={18} fill="#fff">{v}</text>
  </svg>
);

// ----------------------------------------------------------- pièce
export const Coin: React.FC<{size?: number; v?: string}> = ({size = 120, v = '1 €'}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={cut}>
    <circle cx="50" cy="50" r="46" fill={A.yellow} />
    <circle cx="50" cy="50" r="36" fill="none" stroke="#C99A16" strokeWidth={4} />
    <text x="50" y="62" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={30} fill={A.navy}>{v}</text>
  </svg>
);

// ----------------------------------------------------------- enveloppe (avec billets, numéro, ou mystère)
export const Envelope: React.FC<{w?: number; n?: number | string; bills?: boolean; mystery?: boolean; check?: boolean; lt: number; revealAt?: number; reveal?: string}> = ({
  w = 260, n, bills = true, mystery, check, lt, revealAt, reveal,
}) => {
  const rv = revealAt !== undefined ? easeOut((lt - revealAt) / 0.35) : 0;
  const flip = revealAt !== undefined ? Math.abs(Math.cos(Math.PI * clamp((lt - revealAt) / 0.4))) : 1;
  const showFront = revealAt === undefined || lt < revealAt + 0.2;
  return (
    <div style={{position: 'relative', width: w, height: w * 0.9, transform: `scaleX(${flip})`}}>
      <svg width={w} height={w * 0.9} viewBox="0 0 200 180" style={cut}>
        {bills && !mystery && showFront ? (
          <g>
            <g transform="translate(30,8) rotate(-8 70 40)"><rect width="140" height="70" rx="6" fill={A.green} /><circle cx="70" cy="35" r="16" fill={A.green2} stroke={A.greenLight} strokeWidth={3} /><text x="70" y="42" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={20} fill="#fff">€</text></g>
            <g transform="translate(36,20) rotate(6 70 40)"><rect width="140" height="70" rx="6" fill={A.green2} /><text x="20" y="22" fontFamily={FONT_A} fontWeight={900} fontSize={14} fill="#fff">100</text></g>
          </g>
        ) : null}
        <rect x="6" y="60" width="188" height="112" rx="8" fill={mystery && showFront ? A.navy : showFront ? A.cream : A.green} />
        {showFront ? <path d="M6 62 L100 128 L194 62" fill="none" stroke={mystery ? A.navy2 : A.line} strokeWidth={5} /> : null}
        {showFront && !mystery ? <circle cx="100" cy="120" r="9" fill={A.red} /> : null}
        {mystery && showFront ? (
          <text x="100" y="150" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={84} fill={A.yellow}>?</text>
        ) : null}
        {!showFront && reveal ? (
          <text x="100" y="132" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={34} fill="#fff">{reveal}</text>
        ) : null}
      </svg>
      {n !== undefined ? (
        <div style={{position: 'absolute', left: w / 2 - 26, top: w * 0.9 - 34, width: 52, height: 52, borderRadius: 26, background: A.navy, color: '#fff', fontFamily: FONT_A, fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid #fff'}}>
          {n}
        </div>
      ) : null}
      {check ? <div style={{position: 'absolute', right: -14, top: w * 0.22}}><Check size={80} lt={lt} /></div> : null}
    </div>
  );
};

// ----------------------------------------------------------- coche / croix
export const Check: React.FC<{size?: number; lt: number; color?: string}> = ({size = 110, lt, color = A.green}) => {
  const p = easeOut(lt / 0.3);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={cut}>
      <circle cx="50" cy="50" r="46" fill={color} />
      <path d="M28 52 L44 67 L73 35" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - p)} />
    </svg>
  );
};
export const Cross: React.FC<{size?: number; lt: number}> = ({size = 110, lt}) => {
  const p = easeOut(lt / 0.3);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={cut}>
      <circle cx="50" cy="50" r="46" fill={A.red} />
      <path d="M32 32 L68 68 M68 32 L32 68" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeDasharray={60} strokeDashoffset={60 * (1 - p)} />
    </svg>
  );
};

// ----------------------------------------------------------- tampon
export const Stamp: React.FC<{text: string; color?: string; size?: number; lt: number}> = ({text, color = A.red, size = 70}) => (
  <div
    style={{
      border: `8px solid ${color}`, color, fontFamily: FONT_A, fontWeight: 900, fontSize: size, padding: `4px ${size * 0.3}px`,
      borderRadius: 10, textTransform: 'uppercase', whiteSpace: 'nowrap', background: 'rgba(251,247,238,0.75)', letterSpacing: 2,
    }}
  >
    {text}
  </div>
);

// ----------------------------------------------------------- gros chiffre qui défile + entouré au feutre
export const BigNum: React.FC<{lt: number; to: number; from?: number; dur?: number; suffix?: string; prefix?: string; size?: number; color?: string; circleAt?: number; plain?: boolean}> = ({
  lt, to, from = 0, dur = 0.9, suffix = ' €', prefix = '', size = 190, color = A.green, circleAt, plain,
}) => {
  const p = easeOut(lt / dur);
  const v = Math.round(from + (to - from) * p);
  const txt = prefix + v.toLocaleString('fr-FR').replace(/ | /g, ' ') + suffix;
  const cp = circleAt !== undefined ? easeOut((lt - circleAt) / 0.45) : 0;
  return (
    <div style={{position: 'relative', display: 'inline-block'}}>
      <div style={{fontFamily: FONT_A, fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap', textShadow: plain ? 'none' : `0 8px 0 ${A.navy}`, lineHeight: 1, padding: '10px 30px', fontVariantNumeric: 'tabular-nums'}}>
        {txt}
      </div>
      {circleAt !== undefined ? (
        <svg style={{position: 'absolute', left: -30, top: -40, width: 'calc(100% + 60px)', height: 'calc(100% + 80px)', overflow: 'visible'}} viewBox="0 0 400 200" preserveAspectRatio="none">
          <path d="M60 40 C150 0, 330 10, 380 70 C410 140, 300 190, 180 185 C60 180, 0 140, 20 80 C30 55, 70 35, 120 30" fill="none" stroke={A.green2} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cp} opacity={cp > 0 ? 1 : 0} />
        </svg>
      ) : null}
    </div>
  );
};

// ----------------------------------------------------------- flèche dessinée (courbe) qui pointe
export const Arrow: React.FC<{lt: number; w?: number; color?: string; flip?: boolean; dur?: number}> = ({lt, w = 260, color = A.red, flip, dur = 0.35}) => {
  const p = easeOut(lt / dur);
  return (
    <svg width={w} height={w * 0.7} viewBox="0 0 200 140" style={{overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
      <path d="M190 130 C150 120, 80 110, 40 30" fill="none" stroke={color} strokeWidth={13} strokeLinecap="round" strokeDasharray={240} strokeDashoffset={240 * (1 - p)} />
      {p > 0.85 ? <path d="M14 46 L38 12 L66 40" fill="none" stroke={color} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /> : null}
    </svg>
  );
};

// ----------------------------------------------------------- rectangle de mise en avant (tracé)
export const RectHL: React.FC<{lt: number; w: number; h: number; color?: string}> = ({lt, w, h, color = A.red}) => {
  const per = 2 * (w + h);
  const p = easeOut(lt / 0.4);
  return (
    <svg width={w + 20} height={h + 20} viewBox={`-10 -10 ${w + 20} ${h + 20}`} style={{overflow: 'visible'}}>
      <rect x="0" y="0" width={w} height={h} rx="14" fill="none" stroke={color} strokeWidth={10} strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
    </svg>
  );
};

// ----------------------------------------------------------- calendrier
export const Calendar: React.FC<{w?: number; month: string; circle?: number; head?: string; lt: number; circleAt?: number; mark?: number[]; markColor?: string}> = ({
  w = 420, month, circle, head = A.navy, lt, circleAt = 0.3, mark = [], markColor = A.green,
}) => {
  const days = Array.from({length: 31}, (_, i) => i + 1);
  const cp = easeOut((lt - circleAt) / 0.4);
  return (
    <svg width={w} height={w * 1.02} viewBox="0 0 300 306" style={cut}>
      <rect x="4" y="18" width="292" height="284" rx="10" fill={A.cream} />
      <rect x="4" y="18" width="292" height="66" rx="10" fill={head} />
      <rect x="4" y="70" width="292" height="14" fill={head} />
      <rect x="70" y="4" width="14" height="34" rx="7" fill={A.navy} />
      <rect x="216" y="4" width="14" height="34" rx="7" fill={A.navy} />
      <text x="150" y="66" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={32} fill="#fff">{month}</text>
      {days.map((d, i) => {
        const cx = 30 + (i % 7) * 40, cy = 118 + Math.floor(i / 7) * 38;
        return (
          <g key={d}>
            {mark.includes(d) ? <rect x={cx - 16} y={cy - 22} width={32} height={30} rx={5} fill={markColor} /> : null}
            <text x={cx} y={cy} textAnchor="middle" fontFamily={FONT_A} fontWeight={800} fontSize={19} fill={mark.includes(d) ? '#fff' : A.navy}>{d}</text>
            {circle === d ? <circle cx={cx} cy={cy - 7} r={19} fill="none" stroke={A.red} strokeWidth={4.5} strokeDasharray={120} strokeDashoffset={120 * (1 - cp)} /> : null}
          </g>
        );
      })}
    </svg>
  );
};

// ----------------------------------------------------------- petit mois (pour la frise sept / oct / nov)
export const MonthCard: React.FC<{w?: number; month: string; head?: string; lt: number}> = ({w = 250, month, head = A.navy}) => (
  <svg width={w} height={w * 1.0} viewBox="0 0 200 200" style={cut}>
    <rect x="4" y="12" width="192" height="184" rx="10" fill={A.cream} />
    <rect x="4" y="12" width="192" height="56" rx="10" fill={head} />
    <rect x="4" y="56" width="192" height="12" fill={head} />
    <rect x="46" y="2" width="12" height="26" rx="6" fill={A.navy} />
    <rect x="142" y="2" width="12" height="26" rx="6" fill={A.navy} />
    <text x="100" y="52" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={30} fill="#fff">{month}</text>
    {Array.from({length: 20}, (_, i) => <rect key={i} x={22 + (i % 5) * 33} y={84 + Math.floor(i / 5) * 27} width={22} height={14} rx={3} fill={A.line} />)}
  </svg>
);

// ----------------------------------------------------------- écran d'ordinateur avec page web
export const Monitor: React.FC<{
  w?: number; url: string; lt: number; typeDur?: number; title?: string; theme?: string; lines?: number;
  button?: string; clickAt?: number; checkAt?: number; field?: string; brand?: string; typeAt?: number; fieldAt?: number; fieldDur?: number;
}> = ({w = 760, url, lt, typeDur = 0, title, theme = A.navy, lines = 3, button, clickAt, checkAt, field, brand, typeAt = 0, fieldAt, fieldDur = 0.6}) => {
  const fieldTxt = field && fieldAt !== undefined ? field.slice(0, Math.floor(field.length * clamp((lt - fieldAt) / fieldDur))) : field;
  const n = typeDur > 0 ? Math.floor(url.length * clamp((lt - typeAt) / typeDur)) : url.length;
  const caret = typeDur > 0 && lt < typeAt + typeDur + 0.3 && Math.floor(lt * 3) % 2 === 0;
  const clicked = clickAt !== undefined && lt > clickAt;
  const cursorP = clickAt !== undefined ? easeOut((lt - (clickAt - 0.55)) / 0.5) : 0;
  const checked = checkAt !== undefined && lt > checkAt;
  return (
    <div style={{position: 'relative', width: w, height: w * 0.86}}>
      <svg width={w} height={w * 0.86} viewBox="0 0 400 344" style={cut}>
        <rect x="186" y="262" width="28" height="52" fill={A.navy} />
        <rect x="130" y="306" width="140" height="18" rx="6" fill={A.navy} />
        <rect x="4" y="4" width="392" height="266" rx="14" fill={A.navy} />
        <rect x="16" y="16" width="368" height="242" rx="6" fill={A.cream} />
        <rect x="16" y="16" width="368" height="30" rx="6" fill="#E6DFCF" />
        <circle cx="32" cy="31" r="5" fill={A.red} /><circle cx="48" cy="31" r="5" fill={A.yellow} /><circle cx="64" cy="31" r="5" fill={A.green2} />
        <rect x="80" y="22" width="290" height="18" rx="9" fill="#fff" />
        <text x="92" y="36" fontFamily={FONT_A} fontWeight={700} fontSize={12.5} fill={A.navy}>{url.slice(0, n)}{caret ? '|' : ''}</text>
        <rect x="16" y="46" width="368" height="30" fill={theme} />
        <text x="30" y="66" fontFamily={FONT_A} fontWeight={800} fontSize={13} fill="#fff">{brand ?? ''}</text>
        {title ? <text x="200" y="104" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={19} fill={A.navy}>{title}</text> : null}
        {field ? (
          <g>
            <rect x="70" y="120" width="260" height="30" rx="6" fill="#fff" stroke={checked ? A.green : A.grey} strokeWidth={2.5} />
            <text x="82" y="140" fontFamily={FONT_A} fontWeight={700} fontSize={13} fill={A.navy}>{fieldTxt}</text>
          </g>
        ) : (
          Array.from({length: lines}, (_, i) => <rect key={i} x={70} y={122 + i * 20} width={i % 2 ? 200 : 260} height={10} rx={5} fill={A.line} />)
        )}
        {button ? (
          <g>
            <rect x="120" y="182" width="160" height="40" rx="20" fill={clicked ? A.green2 : theme} />
            <text x="200" y="207" textAnchor="middle" fontFamily={FONT_A} fontWeight={800} fontSize={14} fill="#fff">{button}</text>
          </g>
        ) : null}
      </svg>
      {checked ? <div style={{position: 'absolute', right: w * 0.06, top: w * 0.2}}><Check size={w * 0.2} lt={lt - (checkAt ?? 0)} /></div> : null}
      {clickAt !== undefined && lt > clickAt - 0.6 ? (
        <svg width={w * 0.09} height={w * 0.12} viewBox="0 0 30 40" style={{position: 'absolute', left: w * (0.75 - 0.2 * cursorP), top: w * (0.72 - 0.17 * cursorP), transform: `scale(${clicked && lt < clickAt + 0.15 ? 0.85 : 1})`}}>
          <path d="M2 2 L2 32 L10 25 L16 38 L22 35 L16 23 L27 23 Z" fill="#fff" stroke={A.navy} strokeWidth={2.5} strokeLinejoin="round" />
        </svg>
      ) : null}
    </div>
  );
};

// ----------------------------------------------------------- téléphone
export const Phone: React.FC<{w?: number; lt: number; screen?: 'video' | 'balance'; text?: string}> = ({w = 300, screen = 'video', text = ''}) => (
  <svg width={w} height={w * 1.9} viewBox="0 0 160 304" style={cut}>
    <rect x="2" y="2" width="156" height="300" rx="24" fill={A.navy} />
    <rect x="12" y="16" width="136" height="272" rx="14" fill={A.cream} />
    <rect x="62" y="22" width="36" height="8" rx="4" fill={A.navy} />
    {screen === 'video' ? (
      <g>
        <rect x="22" y="44" width="116" height="160" rx="8" fill={A.paper} />
        <rect x="34" y="58" width="92" height="26" rx="4" fill={A.green} />
        <text x="80" y="76" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={13} fill="#fff">4 AIDES</text>
        <circle cx="80" cy="138" r="26" fill={A.navy} /><path d="M72 124 L72 152 L94 138 Z" fill="#fff" />
        <rect x="22" y="216" width="116" height="10" rx="5" fill={A.line} /><rect x="22" y="234" width="80" height="10" rx="5" fill={A.line} />
      </g>
    ) : (
      <g>
        <text x="80" y="70" textAnchor="middle" fontFamily={FONT_A} fontWeight={700} fontSize={12} fill={A.grey}>Mon compte</text>
        <text x="80" y="110" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={26} fill={A.navy}>{text}</text>
      </g>
    )}
  </svg>
);

// ----------------------------------------------------------- document (bail / contrat) avec signature qui s'écrit
export const Doc: React.FC<{w?: number; title?: string; lt: number; signAt?: number; stamp?: string; stampAt?: number; stampColor?: string}> = ({
  w = 340, title = 'BAIL', lt, signAt, stamp, stampAt = 0, stampColor = A.green,
}) => {
  const sp = signAt !== undefined ? easeOut((lt - signAt) / 0.6) : 0;
  const st = stamp ? clamp((lt - stampAt) / 0.18) : 0;
  return (
    <div style={{position: 'relative', width: w, height: w * 1.3}}>
      <svg width={w} height={w * 1.3} viewBox="0 0 200 260" style={cut}>
        <rect x="4" y="4" width="192" height="252" rx="6" fill="#fff" />
        <rect x="4" y="4" width="192" height="40" rx="6" fill={A.navy} />
        <rect x="4" y="30" width="192" height="14" fill={A.navy} />
        <text x="100" y="32" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={20} fill="#fff">{title}</text>
        {Array.from({length: 7}, (_, i) => <rect key={i} x={22} y={62 + i * 18} width={i % 3 === 2 ? 110 : 156} height={8} rx={4} fill={A.line} />)}
        <rect x="110" y="200" width="70" height="2" fill={A.grey} />
        {signAt !== undefined ? (
          <path d="M112 196 C120 170, 128 210, 136 186 C142 170, 146 204, 154 190 C160 182, 168 196, 178 188" fill="none" stroke={A.navy} strokeWidth={3.5} strokeLinecap="round" strokeDasharray={140} strokeDashoffset={140 * (1 - sp)} />
        ) : null}
      </svg>
      {stamp && lt > stampAt ? (
        <div style={{position: 'absolute', left: '50%', top: '52%', transform: `translate(-50%,-50%) rotate(-12deg) scale(${1.8 - 0.8 * st})`, opacity: st}}>
          <Stamp text={stamp} color={stampColor} size={w * 0.13} lt={lt - stampAt} />
        </div>
      ) : null}
    </div>
  );
};

// ----------------------------------------------------------- bâtiments
export const Building: React.FC<{w?: number; label?: string; sign?: string; color?: string}> = ({w = 360, label, sign, color = A.navy2}) => (
  <div style={{position: 'relative', width: w, height: w * 1.25}}>
    <svg width={w} height={w * 1.25} viewBox="0 0 200 250" style={cut}>
      <rect x="20" y="20" width="160" height="230" fill={color} />
      <rect x="12" y="12" width="176" height="16" fill={A.navy} />
      {Array.from({length: 12}, (_, i) => <rect key={i} x={40 + (i % 3) * 46} y={44 + Math.floor(i / 3) * 44} width={28} height={30} rx={3} fill={i === 4 ? A.yellow : '#BFD3E6'} />)}
      <rect x="84" y="206" width="32" height="44" fill={A.navy} />
    </svg>
    {label ? <div style={{position: 'absolute', left: '50%', top: -40, transform: 'translateX(-50%)'}}><Label text={label} size={34} lt={1} /></div> : null}
    {sign ? (
      <div style={{position: 'absolute', right: -w * 0.18, bottom: w * 0.1, transform: 'rotate(6deg)'}}>
        <Label text={sign} bg={A.red} size={30} lt={1} />
      </div>
    ) : null}
  </div>
);

export const Studio: React.FC<{w?: number}> = ({w = 360}) => (
  <svg width={w} height={w * 0.95} viewBox="0 0 200 190" style={cut}>
    <path d="M10 80 L100 16 L190 80 Z" fill={A.navy} />
    <rect x="26" y="78" width="148" height="110" fill={A.cream} />
    <rect x="44" y="100" width="40" height="36" rx="3" fill="#BFD3E6" stroke={A.navy} strokeWidth={4} />
    <rect x="114" y="112" width="40" height="76" rx="3" fill={A.green} />
    <circle cx="146" cy="152" r="3.5" fill={A.yellow} />
  </svg>
);

export const Crous: React.FC<{w?: number}> = ({w = 420}) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 300 210" style={cut}>
    <rect x="20" y="50" width="260" height="160" fill={A.cream} />
    <rect x="10" y="36" width="280" height="24" fill={A.navy} />
    <text x="150" y="54" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={18} fill="#fff">CROUS</text>
    {Array.from({length: 8}, (_, i) => <rect key={i} x={42 + (i % 4) * 60} y={76 + Math.floor(i / 4) * 52} width={36} height={36} rx={3} fill="#BFD3E6" stroke={A.navy} strokeWidth={3} />)}
    <rect x="128" y="168" width="44" height="42" fill={A.navy} />
  </svg>
);

// ----------------------------------------------------------- plateau repas
export const Tray: React.FC<{w?: number}> = ({w = 380}) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 250 150" style={cut}>
    <rect x="6" y="40" width="238" height="104" rx="14" fill={A.grey} />
    <rect x="16" y="50" width="218" height="84" rx="10" fill="#B9C0CC" />
    <circle cx="90" cy="92" r="36" fill="#fff" /><circle cx="90" cy="92" r="24" fill={A.mustard} />
    <circle cx="80" cy="86" r="6" fill={A.green} /><circle cx="98" cy="98" r="7" fill={A.red} />
    <rect x="148" y="64" width="44" height="54" rx="8" fill="#fff" /><rect x="152" y="70" width="36" height="20" rx="4" fill={A.red} />
    <rect x="204" y="60" width="8" height="64" rx="4" fill="#fff" />
  </svg>
);

// ----------------------------------------------------------- portefeuille vide
export const Wallet: React.FC<{w?: number; lt: number}> = ({w = 260, lt}) => (
  <div style={{position: 'relative', width: w, height: w * 0.8}}>
    <svg width={w} height={w * 0.8} viewBox="0 0 200 160" style={cut}>
      <rect x="8" y="30" width="184" height="122" rx="14" fill="#8A5A3B" />
      <rect x="8" y="30" width="184" height="40" rx="14" fill="#6F4630" />
      <rect x="150" y="76" width="42" height="36" rx="8" fill="#6F4630" /><circle cx="168" cy="94" r="6" fill={A.yellow} />
    </svg>
    {[0, 1].map((i) => {
      const k = (lt * 0.9 + i * 0.5) % 1.4;
      return (
        <svg key={i} width={w * 0.2} height={w * 0.14} viewBox="0 0 40 28" style={{position: 'absolute', left: w * (0.3 + i * 0.25) + Math.sin(lt * 7 + i) * 10, top: -k * w * 0.35, opacity: 1 - k / 1.4}}>
          <ellipse cx="12" cy="14" rx="11" ry="8" fill="#D9D2C2" /><ellipse cx="28" cy="14" rx="11" ry="8" fill="#CFC6B2" /><rect x="18" y="8" width="4" height="14" rx="2" fill="#6F6656" />
        </svg>
      );
    })}
  </div>
);

// ----------------------------------------------------------- sablier
export const Hourglass: React.FC<{w?: number; lt: number}> = ({w = 140, lt}) => (
  <svg width={w} height={w * 1.4} viewBox="0 0 100 140" style={{...cut, transform: `rotate(${Math.sin(lt * 3) * 8}deg)`}}>
    <rect x="10" y="4" width="80" height="12" rx="4" fill={A.navy} /><rect x="10" y="124" width="80" height="12" rx="4" fill={A.navy} />
    <path d="M20 16 L80 16 L54 70 L80 124 L20 124 L46 70 Z" fill={A.cream} stroke={A.navy} strokeWidth={5} />
    <path d={`M${30 + lt * 4} 26 L${70 - lt * 4} 26 L52 64 L48 64 Z`} fill={A.yellow} />
    <path d="M30 118 L70 118 L50 96 Z" fill={A.yellow} />
  </svg>
);

// ----------------------------------------------------------- carte de France (simplifiée) + trajet
export const FranceMap: React.FC<{w?: number; lt: number; travelAt?: number}> = ({w = 620, lt, travelAt = 0.4}) => {
  const p = easeOut((lt - travelAt) / 1.1);
  const path = 'M210 330 C 260 250, 330 200, 400 160';
  const L = 300;
  // position du petit point voyageur le long de la courbe (approx. Bézier)
  const t = p;
  const bx = (1 - t) ** 3 * 210 + 3 * (1 - t) ** 2 * t * 260 + 3 * (1 - t) * t * t * 330 + t ** 3 * 400;
  const by = (1 - t) ** 3 * 330 + 3 * (1 - t) ** 2 * t * 250 + 3 * (1 - t) * t * t * 200 + t ** 3 * 160;
  return (
    <svg width={w} height={w} viewBox="0 0 520 520" style={cut}>
      <path d="M250 30 L300 60 L380 70 L440 120 L470 180 L440 230 L460 300 L440 380 L470 430 L420 470 L340 460 L270 490 L200 470 L130 480 L110 420 L130 360 L90 300 L60 260 L30 200 L90 180 L140 150 L170 90 L210 70 Z" fill={A.green} />
      <path d="M250 30 L300 60 L380 70 L440 120 L470 180 L440 230 L460 300 L440 380 L470 430 L420 470 L340 460 L270 490 L200 470 L130 480 L110 420 L130 360 L90 300 L60 260 L30 200 L90 180 L140 150 L170 90 L210 70 Z" fill="none" stroke={A.cream} strokeWidth={6} strokeDasharray="2 14" strokeLinecap="round" opacity={0.5} />
      <path d={path} fill="none" stroke={A.cream} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" strokeDashoffset={0} opacity={0.9} style={{clipPath: 'none'}} strokeOpacity={p > 0 ? 1 : 0} />
      <circle cx="210" cy="330" r="16" fill={A.navy} stroke="#fff" strokeWidth={5} />
      <circle cx="400" cy="160" r="16" fill={p > 0.98 ? A.yellow : A.navy} stroke="#fff" strokeWidth={5} />
      {p > 0 ? <g transform={`translate(${bx},${by})`}><circle r="22" fill={A.mustard} stroke="#fff" strokeWidth={5} /><rect x={-9} y={-6} width={18} height={14} rx={3} fill={A.navy} /><rect x={-5} y={-11} width={10} height={6} rx={2} fill="none" stroke={A.navy} strokeWidth={3} /></g> : null}
      <text x="0" y="0" opacity={0}>{L}</text>
    </svg>
  );
};

// ----------------------------------------------------------- flèche de partage
export const ShareIcon: React.FC<{size?: number}> = ({size = 160}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={cut}>
    <circle cx="50" cy="50" r="46" fill={A.navy} />
    <path d="M30 66 C32 46, 46 38, 60 38 L60 28 L78 46 L60 64 L60 54 C48 54, 38 58, 30 66 Z" fill="#fff" />
  </svg>
);

// ----------------------------------------------------------- panneau tenu (ABONNE-TOI)
export const Sign: React.FC<{text: string; w?: number; bg?: string}> = ({text, w = 420, bg = A.yellow}) => (
  <div style={{...cut, background: bg, color: A.navy, fontFamily: FONT_A, fontWeight: 900, fontSize: w * 0.13, padding: '18px 26px', borderRadius: 10, border: `6px solid ${A.navy}`, whiteSpace: 'nowrap'}}>
    {text}
  </div>
);

// ----------------------------------------------------------- tirelire (qui dort) avec étiquette
export const Piggy: React.FC<{w?: number; lt: number; tag?: string; sleep?: boolean}> = ({w = 420, lt, tag, sleep = true}) => (
  <div style={{position: 'relative', width: w, height: w * 0.8}}>
    <svg width={w} height={w * 0.8} viewBox="0 0 250 200" style={cut}>
      <ellipse cx="125" cy="112" rx="98" ry="72" fill="#F0A6B4" />
      <ellipse cx="216" cy="108" rx="22" ry="20" fill="#E58C9D" />
      <circle cx="210" cy="104" r="4" fill="#B5586A" /><circle cx="222" cy="104" r="4" fill="#B5586A" />
      <path d="M78 52 L96 22 L110 54 Z" fill="#E58C9D" />
      <rect x="62" y="170" width="24" height="26" rx="6" fill="#E58C9D" /><rect x="160" y="170" width="24" height="26" rx="6" fill="#E58C9D" />
      <rect x="100" y="42" width="60" height="9" rx="4.5" fill="#B5586A" />
      {sleep ? <path d="M168 86 Q176 92 184 86" fill="none" stroke={A.navy} strokeWidth={4} strokeLinecap="round" /> : <circle cx="176" cy="86" r="6" fill={A.navy} />}
      <path d="M28 104 Q8 98 14 120" fill="none" stroke="#E58C9D" strokeWidth={6} strokeLinecap="round" />
      <rect x="112" y="22" width="34" height="24" rx="3" fill={A.green} transform={`translate(0 ${Math.sin(lt * 3) * 3})`} />
    </svg>
    {tag ? <div style={{position: 'absolute', left: w * 0.18, top: w * 0.42, transform: 'rotate(-6deg)'}}><Label text={tag} size={w * 0.085} lt={lt} bg={A.navy} outline /></div> : null}
    {sleep ? <Zzz lt={lt} style={{position: 'absolute', right: -w * 0.05, top: -w * 0.18}} size={w * 0.32} /> : null}
  </div>
);

// ----------------------------------------------------------- Zzz qui montent
export const Zzz: React.FC<{lt: number; size?: number; style?: React.CSSProperties}> = ({lt, size = 130, style}) => (
  <div style={{width: size, height: size * 1.2, ...style}}>
    {[0, 1, 2].map((i) => {
      const k = ((lt * 0.8 + i / 3) % 1);
      return <div key={i} style={{position: 'absolute', left: size * (0.2 + k * 0.5), top: size * (1 - k), fontFamily: FONT_A, fontWeight: 900, fontSize: size * (0.25 + 0.2 * (1 - k)), color: A.navy, opacity: Math.sin(Math.PI * k)}}>Z</div>;
    })}
  </div>
);

// ----------------------------------------------------------- livret d'épargne
export const Livret: React.FC<{w?: number; title?: string; year?: string}> = ({w = 220, title = 'LIVRET', year}) => (
  <svg width={w} height={w * 1.3} viewBox="0 0 150 196" style={cut}>
    <rect x="6" y="4" width="138" height="188" rx="10" fill={A.navy} />
    <rect x="6" y="4" width="18" height="188" rx="6" fill={A.navy2} />
    <rect x="36" y="30" width="96" height="30" rx="4" fill={A.yellow} />
    <text x="84" y="52" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={18} fill={A.navy}>{title}</text>
    <circle cx="84" cy="112" r="30" fill="none" stroke={A.yellow} strokeWidth={5} />
    <text x="84" y="124" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={32} fill={A.yellow}>€</text>
    {year ? <text x="84" y="174" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={22} fill="#fff">{year}</text> : null}
  </svg>
);

// ----------------------------------------------------------- carton de déménagement
export const Box: React.FC<{w?: number}> = ({w = 240}) => (
  <svg width={w} height={w * 0.85} viewBox="0 0 200 170" style={cut}>
    <path d="M20 50 L100 20 L180 50 L180 160 L20 160 Z" fill="#C9965E" />
    <path d="M20 50 L100 80 L180 50" fill="none" stroke="#A8783F" strokeWidth={5} />
    <path d="M100 80 L100 160" stroke="#A8783F" strokeWidth={5} />
    <rect x="34" y="96" width="50" height="30" rx="3" fill={A.cream} />
    <path d="M40 106 L78 106 M40 116 L66 116" stroke={A.grey} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

// ----------------------------------------------------------- loupe
export const Magnifier: React.FC<{w?: number}> = ({w = 180}) => (
  <svg width={w} height={w} viewBox="0 0 100 100" style={cut}>
    <circle cx="40" cy="40" r="28" fill="rgba(191,211,230,0.6)" stroke={A.navy} strokeWidth={9} />
    <rect x="60" y="58" width="14" height="38" rx="6" fill={A.navy} transform="rotate(-45 67 77)" />
  </svg>
);

// ----------------------------------------------------------- discussion de groupe (téléphone)
export const Chat: React.FC<{w?: number; lt: number; title?: string; msgs?: string[]; every?: number}> = ({w = 320, lt, title = 'Famille', msgs = [], every = 0.35}) => (
  <div style={{position: 'relative', width: w, height: w * 1.9, ...cut}}>
    <svg width={w} height={w * 1.9} viewBox="0 0 160 304" style={{position: 'absolute', inset: 0}}>
      <rect x="2" y="2" width="156" height="300" rx="24" fill={A.navy} />
      <rect x="12" y="16" width="136" height="272" rx="14" fill={A.cream} />
      <rect x="12" y="16" width="136" height="36" rx="14" fill={A.green} />
      <rect x="12" y="38" width="136" height="14" fill={A.green} />
      <text x="80" y="40" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={14} fill="#fff">{title}</text>
    </svg>
    {msgs.map((m, i) => (lt > i * every ? (
      <div key={i} style={{position: 'absolute', left: i % 2 ? w * 0.12 : w * 0.3, top: w * (0.4 + i * 0.28), maxWidth: w * 0.58, background: i % 2 ? '#fff' : A.greenLight, color: A.navy, fontFamily: FONT_A, fontWeight: 800, fontSize: w * 0.065, padding: '6px 10px', borderRadius: 12, transform: `scale(${Math.min(1, (lt - i * every) / 0.15)})`}}>{m}</div>
    ) : null))}
  </div>
);

// ----------------------------------------------------------- Noël : guirlande de fanions, sapin, cadeau
export const Garland: React.FC<{w?: number; lt: number}> = ({w = 1080, lt}) => {
  const n = 14, cols = [A.red, A.green, A.yellow];
  return (
    <svg width={w} height={110} viewBox={`0 0 ${w} 110`} style={{overflow: 'visible'}}>
      <path d={`M0 20 Q${w / 2} 70 ${w} 20`} fill="none" stroke={A.navy} strokeWidth={3} />
      {Array.from({length: n}, (_, i) => {
        const x = (i + 0.5) * (w / n), y = 20 + 50 * (1 - Math.pow((x - w / 2) / (w / 2), 2)) * 0.98;
        const sw = Math.sin(lt * 3 + i) * 5;
        return <path key={i} d={`M${x - 26} ${y} L${x + 26} ${y} L${x} ${y + 52} Z`} fill={cols[i % 3]} transform={`rotate(${sw} ${x} ${y})`} />;
      })}
    </svg>
  );
};
export const Tree: React.FC<{w?: number; lt: number}> = ({w = 260, lt}) => (
  <svg width={w} height={w * 1.35} viewBox="0 0 200 270" style={cut}>
    <rect x="88" y="220" width="24" height="40" fill="#7A4E2D" />
    <path d="M100 20 L170 120 L135 120 L185 200 L15 200 L65 120 L30 120 Z" fill={A.green} />
    <path d="M100 20 L170 120 L135 120 L185 200 L100 200 Z" fill="#24794A" opacity={0.5} />
    {[[80, 100], [120, 140], [70, 170], [140, 180], [105, 80]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={i % 2 ? A.red : A.yellow} opacity={0.6 + 0.4 * Math.abs(Math.sin(lt * 3 + i))} />)}
    <path d="M100 0 L106 14 L121 14 L109 23 L113 37 L100 28 L87 37 L91 23 L79 14 L94 14 Z" fill={A.yellow} />
  </svg>
);
export const Gift: React.FC<{w?: number; color?: string}> = ({w = 140, color = A.red}) => (
  <svg width={w} height={w} viewBox="0 0 100 100" style={cut}>
    <rect x="10" y="38" width="80" height="58" rx="4" fill={color} />
    <rect x="4" y="26" width="92" height="18" rx="3" fill={color} />
    <rect x="44" y="26" width="12" height="70" fill={A.yellow} />
    <path d="M50 26 C30 4, 18 22, 48 26 C82 4, 70 22, 52 26" fill="none" stroke={A.yellow} strokeWidth={7} strokeLinecap="round" />
  </svg>
);
// ----------------------------------------------------------- mairie (bâtiment avec drapeau)
export const Mairie: React.FC<{w?: number; lt: number; glow?: boolean}> = ({w = 420, lt, glow}) => (
  <div style={{position: 'relative', width: w, height: w * 0.82}}>
    {glow ? <div style={{position: 'absolute', inset: -w * 0.12, borderRadius: '50%', background: `radial-gradient(circle, rgba(242,194,48,${0.45 + 0.15 * Math.sin(lt * 4)}) 0%, rgba(242,194,48,0) 70%)`}} /> : null}
    <svg width={w} height={w * 0.82} viewBox="0 0 250 205" style={{...cut, position: 'relative'}}>
      <rect x="123" y="4" width="4" height="46" fill={A.navy} />
      <g transform={`skewY(${Math.sin(lt * 4) * 4})`}><rect x="127" y="6" width="12" height="20" fill="#2B4FB0" /><rect x="139" y="6" width="12" height="20" fill="#fff" /><rect x="151" y="6" width="12" height="20" fill={A.red} /></g>
      <path d="M20 80 L125 46 L230 80 Z" fill={A.navy} />
      <rect x="28" y="80" width="194" height="120" fill={A.cream} />
      <rect x="85" y="88" width="80" height="20" rx="3" fill={A.navy} />
      <text x="125" y="103" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={13} fill="#fff">MAIRIE</text>
      {[44, 76, 156, 188].map((x) => <rect key={x} x={x} y={118} width={22} height={34} rx={11} fill="#BFD3E6" stroke={A.navy} strokeWidth={3} />)}
      <rect x="106" y="140" width="38" height="60" rx="19" fill={A.navy} />
      <rect x="20" y="196" width="210" height="9" fill={A.navy} />
    </svg>
  </div>
);

// ----------------------------------------------------------- bulletin de salaire (ligne prévoyance surlignée à hlAt)
export const Payslip: React.FC<{w?: number; lt: number; hlAt?: number; name?: string; brut?: string}> = ({w = 420, lt, hlAt, name = 'PAPA', brut = '1 950,00'}) => {
  const hp = hlAt !== undefined ? easeOut((lt - hlAt) / 0.45) : 0;
  const rows: [string, string][] = [['SALAIRE DE BASE', brut], ['SANTÉ — MUTUELLE', '-38,20'], ['', ''], ['RETRAITE', '-142,35'], ['CSG / CRDS', '-189,15']];
  return (
    <svg width={w} height={w * 1.32} viewBox="0 0 250 330" style={cut}>
      <rect x="4" y="4" width="242" height="322" rx="6" fill="#fff" />
      <rect x="4" y="4" width="242" height="44" rx="6" fill={A.navy} /><rect x="4" y="34" width="242" height="14" fill={A.navy} />
      <text x="125" y="32" textAnchor="middle" fontFamily={FONT_A} fontWeight={900} fontSize={17} fill="#fff">BULLETIN DE SALAIRE</text>
      <text x="18" y="68" fontFamily={FONT_A} fontWeight={800} fontSize={10} fill={A.grey}>SALARIÉ : {name}</text>
      <text x="232" y="68" textAnchor="end" fontFamily={FONT_A} fontWeight={800} fontSize={10} fill={A.grey}>NOVEMBRE</text>
      <rect x="14" y="76" width="222" height="2" fill={A.line} />
      {rows.map(([l, v], i) => i === 2 ? (
        <g key={i}>
          <rect x="12" y={86 + i * 34} width={226 * hp} height="40" rx="4" fill={A.yellow} />
          <text x="18" y={102 + i * 34} fontFamily={FONT_A} fontWeight={900} fontSize={10.5} fill={A.navy}>PRÉVOYANCE</text>
          <text x="18" y={118 + i * 34} fontFamily={FONT_A} fontWeight={800} fontSize={9.2} fill={A.navy}>INCAPACITÉ · INVALIDITÉ · DÉCÈS</text>
          <text x="232" y={110 + i * 34} textAnchor="end" fontFamily={FONT_A} fontWeight={800} fontSize={10.5} fill={A.navy}>-21,45</text>
        </g>
      ) : (
        <g key={i}>
          <text x="18" y={106 + i * 34 + (i > 2 ? 6 : 0)} fontFamily={FONT_A} fontWeight={800} fontSize={10.5} fill={A.navy}>{l}</text>
          <text x="232" y={106 + i * 34 + (i > 2 ? 6 : 0)} textAnchor="end" fontFamily={FONT_A} fontWeight={800} fontSize={10.5} fill={A.navy}>{v}</text>
        </g>
      ))}
      <rect x="14" y="262" width="222" height="2" fill={A.line} />
      <rect x="12" y="274" width="226" height="40" rx="6" fill={A.greenLight} />
      <text x="22" y="299" fontFamily={FONT_A} fontWeight={900} fontSize={12} fill={A.navy}>NET À PAYER</text>
      <text x="228" y="299" textAnchor="end" fontFamily={FONT_A} fontWeight={900} fontSize={13} fill={A.green}>1 520,40 €</text>
    </svg>
  );
};

// ----------------------------------------------------------- poubelle (couvercle qui s'ouvre à openAt)
export const Trash: React.FC<{w?: number; lt: number; openAt?: number}> = ({w = 220, lt, openAt}) => {
  const o = openAt !== undefined ? Math.sin(Math.PI * clamp((lt - openAt) / 0.9)) : 0;
  return (
    <svg width={w} height={w * 1.2} viewBox="0 0 200 240" style={cut}>
      <path d="M30 70 L170 70 L156 232 L44 232 Z" fill={A.grey} />
      {[70, 100, 130].map((x) => <rect key={x} x={x - 4} y={96} width={8} height={116} rx={4} fill="#7C8798" />)}
      <g transform={`rotate(${-38 * o} 24 62)`}>
        <rect x="18" y="48" width="164" height="22" rx="8" fill="#7C8798" />
        <rect x="80" y="36" width="40" height="14" rx="6" fill="#7C8798" />
      </g>
    </svg>
  );
};

// ----------------------------------------------------------- lit avec quelqu'un qui dort (couette qui respire)
export const Bed: React.FC<{w?: number; lt: number; skin?: string; hair?: string; cover?: string}> = ({w = 520, lt, skin = '#D9A177', hair = '#2B1D14', cover = A.green}) => {
  const br = Math.sin(lt * 3) * 3;
  return (
    <svg width={w} height={w * 0.62} viewBox="0 0 400 248" style={cut}>
      <rect x="10" y="40" width="26" height="200" rx="8" fill="#A8783F" />
      <rect x="364" y="110" width="26" height="130" rx="8" fill="#A8783F" />
      <rect x="20" y="150" width="360" height="60" rx="10" fill="#C9965E" />
      <rect x="40" y="110" width="110" height="46" rx="20" fill="#fff" />
      <circle cx="98" cy="112" r="34" fill={skin} />
      <path d="M64 108 C64 70, 132 70, 132 106 C120 92, 80 92, 64 108 Z" fill={hair} />
      <path d="M84 116 Q90 120 96 116 M104 116 Q110 120 116 116" stroke={A.navy} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d={`M120 ${150 - br} C150 ${112 - br}, 330 ${112 - br}, 372 ${140 - br} L372 170 L120 170 Z`} fill={cover} />
      <path d={`M150 ${136 - br} L340 ${136 - br}`} stroke="rgba(255,255,255,0.35)" strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};
