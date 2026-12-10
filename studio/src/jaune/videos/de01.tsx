// DE 01 — Steuererklärung 2022 : dernière chance le 31 décembre
import React from 'react';
import type {Scene} from '../Jaune';
import {easeOut, lerp, prog, pop} from '../anim';
import {
  BigNum, Bubble, Building, Button, Cabinet, Calendar, Car, Card, Desk, Envelope, Exclaim, FI, GREEN, GROUND, HookMark,
  K, Mailbox, People10, Person, Phone, Pill, Pop, RED, Shredder, Stamp, BLUE,
} from '../Kit';
import {Max, MaxAvatar} from '../Max';

const walkers = (t: number, t0: number) =>
  [0, 1, 2].map((i) => {
    const x = 1200 + i * 170 - (t - t0) * 520;
    return t >= t0 && x > -150 ? <Person key={i} grey x={x} s={0.9} walk={t * 1.6 + i * 0.3} long={i === 1} /> : null;
  });

export const de01: Scene[] = [
  // 1 — HOOK : +1.240 € devant le Finanzamt, date limite
  {
    start: 0, bg: 'out', seed: 0, pose: () => 'point',
    pops: [0.3, 0.6, 5.1, 7.32, 8.9],
    draw: (t) => (
      <>
        <Building x={760} flash={t > 2.44 && t < 3.3 && Math.floor(t * 8) % 2 === 0} />
        <Pop t={t} t0={-0.2} x={660} y={330}><BigNum text="+1.240 €" box size={120} /></Pop>
        <HookMark t={t} t0={0.3} x={660} y={300} w={560} h={200} />
        <Pop t={t} t0={0.6} x={660} y={470} t1={7.2}><Pill text="im Schnitt zurück" /></Pop>
        <Pop t={t} t0={5.1} x={660} y={560} t1={8.6}><Pill text="Steuerjahr 2022" bg={RED} /></Pop>
        <Pop t={t} t0={7.32} x={240} y={300}><Calendar day="31" month="DEZEMBER" s={0.9} /></Pop>
        <Pop t={t} t0={8.9} x={700} y={610}><Stamp text="NIEMAND" /></Pop>
      </>
    ),
    front: (t) => <>{walkers(t, 8.66)}</>,
  },
  // 2 — la vie : salaire, impôt prélevé, « pas obligé » → on laisse tomber → « Warte »
  {
    start: 9.94, bg: 'wall', ground: 'wood',
    pose: (t) => (t < 13.24 ? 'phone' : t < 15.24 ? 'think' : t < 15.92 ? 'shrug' : 'loupe'),
    pops: [10.68, 11.6, 12.34, 13.66, 15.92],
    draw: (t) => (
      <>
        <Desk x={770} />
        <Pop t={t} t0={10.0} x={640} y={190} t1={15.24}>
          <Card t={t} title="MEIN KONTO" w={640} rows={[
            {label: 'Gehalt', value: '+2.300 €', t0: 10.68},
            {label: 'Lohnsteuer', value: '−312 €', valueColor: RED, t0: 11.6},
            {label: 'automatisch abgezogen', t0: 12.34},
          ]} />
        </Pop>
        <Pop t={t} t0={13.66} x={600} y={690} t1={15.2}><Bubble text="Steuererklärung? Nö." /></Pop>
        <Pop t={t} t0={15.92} x={420} y={470}><Exclaim /></Pop>
      </>
    ),
  },
  // 3 — pas obligé, mais permis : 4 ans en arrière
  {
    start: 16.4, bg: 'wall', ground: 'tiles', pose: (t) => (t < 18.32 ? 'point' : 'loupe'),
    pops: [16.4, 17.14, 18.32, 19.04],
    draw: (t) => (
      <>
        <Cabinet x={770} t={t} labels={['2022', '2023', '2024', '2025']} openAt={[18.9, 18.75, 18.6, 18.45]} hot={0} hotAt={19.04} />
        <Pop t={t} t0={16.4} x={360} y={250}><Pill text="Pflicht? NEIN" bg={RED} size={40} /></Pop>
        <Pop t={t} t0={17.14} x={360} y={360}><Pill text="Erlaubt ✓" bg={GREEN} size={40} /></Pop>
        <Pop t={t} t0={18.32} x={770} y={330}><BigNum text="4 JAHRE" size={110} /></Pop>
        <Pop t={t} t0={18.6} x={770} y={440}><Pill text="rückwirkend" /></Pop>
      </>
    ),
  },
  // 4 — 87 % récupèrent, 1 240 € en moyenne
  {
    start: 19.9, bg: 'out', seed: 1, pose: (t) => (t < 21.84 ? 'point' : 'cheer'),
    pops: [19.9, 20.4, 21.84],
    draw: (t) => (
      <>
        <Building x={790} />
        <g transform="translate(560 330)"><People10 t={t} t0={19.9} green={9} /></g>
        <Pop t={t} t0={20.4} x={560} y={520} t1={21.75}><BigNum text="87 %" size={130} color={GREEN} /></Pop>
        <Pop t={t} t0={21.84} x={600} y={520}><BigNum text="Ø 1.240 €" box size={110} /></Pop>
      </>
    ),
  },
  // 5 — exemple : 30 km × 220 jours = 2 156 €
  {
    start: 24.16, bg: 'out', seed: 2, pose: () => 'point',
    pops: [24.68, 26.22, 27.32, 28.08],
    draw: (t) => {
      const p = easeOut(prog(t, 24.16, 0.9));
      return (
        <>
          <Car x={lerp(1450, 740, p)} t={Math.min(t, 25.06)} />
          <Pop t={t} t0={24.68} x={420} y={300} t1={27.25}><Pill text="30 km" size={46} /></Pop>
          <Pop t={t} t0={26.22} x={760} y={300} t1={27.25}><Pill text="220 Tage" size={46} /></Pop>
          <Pop t={t} t0={27.32} x={580} y={280}>
            <Card t={t} title="FAHRTKOSTEN 2022" w={700} rows={[
              {label: '30 km × 220 Tage', t0: 27.32},
              {label: 'Pendlerpauschale', value: '2.156 €', t0: 28.08},
            ]} />
          </Pop>
        </>
      );
    },
  },
  // 6 — + télétravail, ordi, syndicat
  {
    start: 30.62, bg: 'wall', ground: 'wood', pose: () => 'point',
    pops: [30.7, 31.74, 32.4],
    draw: (t) => (
      <>
        <Desk x={770} />
        <Pop t={t} t0={30.7} x={640} y={300}><Pill text="+ Homeoffice-Tage" bg={GREEN} size={44} /></Pop>
        <Pop t={t} t0={31.74} x={640} y={420}><Pill text="+ Laptop" bg={GREEN} size={44} /></Pop>
        <Pop t={t} t0={32.4} x={640} y={540}><Pill text="+ Gewerkschaft" bg={GREEN} size={44} /></Pop>
      </>
    ),
  },
  // 7 — qui est concerné
  {
    start: 33.16, bg: 'out', seed: 3, pose: () => 'point',
    pops: [33.2, 33.82, 34.52, 35.04, 35.7, 36.6],
    draw: (t) => {
      const ppl = [
        {x: 420, t0: 33.2, lb: 'Azubi', shirt: '#f08a1c', hair: '#1c1c1c'},
        {x: 555, t0: 33.82, lb: 'Teilzeit', shirt: '#9b59b6', hair: '#c47a2c', long: true},
        {x: 690, t0: 34.52, lb: 'Pendler', shirt: '#2f6fbd', hair: '#3b2516'},
        {x: 825, t0: 35.04, lb: 'Jobwechsel', shirt: '#1fa463', hair: '#6b4423', long: true},
        {x: 960, t0: 35.7, lb: 'Studi', shirt: '#e2463c', hair: '#e8c547'},
      ];
      return (
        <>
          {ppl.map((q, i) => {
            if (t < q.t0) return null;
            const s = pop(t, q.t0, 0.3);
            return (
              <g key={i}>
                <g transform={`translate(${q.x} ${GROUND}) scale(${s}) translate(${-q.x} ${-GROUND})`}>
                  <Person x={q.x} s={0.82} shirt={q.shirt} hair={q.hair} long={q.long} arms={t > 37.26 ? 'up' : 'down'} />
                </g>
                <Pop t={t} t0={q.t0 + 0.05} x={q.x} y={i % 2 ? 690 : 610}><Pill text={q.lb} size={28} /></Pop>
              </g>
            );
          })}
          <Pop t={t} t0={36.6} x={640} y={330}><Stamp text="DICH AUCH ✓" color={GREEN} size={62} /></Pop>
        </>
      );
    },
  },
  // 8 — 2 conditions
  {
    start: 37.58, bg: 'out', seed: 4, pose: (t) => (t < 38.78 ? 'loupe' : 'point'),
    pops: [37.6, 38.78, 41.68, 42.72, 44.6],
    draw: (t) => (
      <>
        <Building x={790} />
        <Pop t={t} t0={37.6} x={620} y={200}><Stamp text="ACHTUNG" size={50} /></Pop>
        <Pop t={t} t0={38.0} x={600} y={290}>
          <Card t={t} title="2 BEDINGUNGEN" w={800} rowH={92} rows={[
            {label: '2022 angestellt, keine Pflicht', t0: 38.78, check: 41.68},
            {label: 'bis 31.12. beim Finanzamt', t0: 42.72, check: 44.6},
          ]} />
        </Pop>
      </>
    ),
  },
  // 9 — le piège : le 1er janvier, 2022 est perdu
  {
    start: 45.56, bg: 'wall', ground: 'tiles', pose: (t) => (t < 46.84 ? 'point' : 'shock'),
    pops: [45.6, 46.22, 49.08],
    draw: (t) => (
      <>
        <Shredder x={770} t={t} feedAt={47.4} />
        <Pop t={t} t0={45.6} x={430} y={280}><Stamp text="DER HAKEN" size={58} /></Pop>
        <Pop t={t} t0={46.22} x={860} y={330}><Calendar day="1" month="JANUAR" s={0.85} /></Pop>
        <Pop t={t} t0={49.08} x={480} y={470}><Pill text="FÜR IMMER" bg={RED} size={44} /></Pop>
      </>
    ),
  },
  // 10 — si on doit payer : on retire la demande
  {
    start: 49.64, bg: 'wall', ground: 'wood', pose: (t) => (t < 51.08 ? 'think' : 'point'),
    pops: [49.98, 51.08],
    draw: (t) => (
      <>
        <Desk x={770} />
        <Pop t={t} t0={49.7} x={620} y={260}>
          <Card t={t} title="NACHZAHLUNG?" headColor={RED} w={620} rows={[{label: 'Steuer 2022', value: '+80 €', valueColor: RED, t0: 49.98}]} />
        </Pop>
        <Pop t={t} t0={51.08} x={620} y={600}><Button text="Antrag zurückziehen ✓" /></Pop>
      </>
    ),
  },
  // 11 — les 3 étapes sur le téléphone
  {
    start: 52.74, bg: 'peach', ground: 'wood', pose: () => 'phone',
    pops: [53.72, 57.12, 58.76, 60.04, 61.3, 62.22, 62.8, 63.62, 64.74],
    draw: (t) => {
      const step = t < 53.72 ? 0 : t < 57.12 ? 1 : t < 61.3 ? 2 : 3;
      const st = [52.74, 53.72, 57.12, 61.3][step];
      const sp = pop(t, st, 0.3);
      const ps = 0.6 + 0.4 * easeOut(prog(t, 52.74, 0.35));
      const row = (y: number, txt: string, t0: number, chk: boolean) =>
        t >= t0 ? (
          <g transform={`translate(0 ${y})`} opacity={easeOut(prog(t, t0, 0.2))}>
            <rect x={-170} y={-36} width={340} height={72} rx={14} fill="#eef4ff" stroke={K} strokeWidth={4} />
            <rect x={-152} y={-20} width={40} height={40} rx={8} fill="#fff" stroke={K} strokeWidth={4} />
            {chk && <path d="M-144 0 L-134 12 L-118 -12" stroke={GREEN} strokeWidth={8} fill="none" strokeLinecap="round" />}
            <text x={-96} y={12} fontFamily={FI} fontWeight={800} fontSize={30} fill={K}>{txt}</text>
          </g>
        ) : null;
      return (
        <g>
          <g transform={`translate(690 600) scale(${ps})`}>
            <Phone w={460} h={860}>
              <rect x={-208} y={-388} width={416} height={90} fill={BLUE} />
              <text x={0} y={-330} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={34} fill="#fff">
                {step === 2 ? 'Mein ELSTER' : step === 3 ? 'Steuererklärung 2022' : 'Steuer 2022'}
              </text>
              {step === 0 && <text x={0} y={20} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={64} fill={K}>3 Schritte</text>}
              {step === 1 && (
                <g transform={`scale(${sp})`}>
                  <rect x={-130} y={-200} width={260} height={330} rx={10} fill="#fff" stroke={K} strokeWidth={6} />
                  <text x={0} y={-140} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={26} fill={K}>Lohnsteuer-</text>
                  <text x={0} y={-108} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={26} fill={K}>bescheinigung</text>
                  <text x={0} y={-40} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={64} fill={RED}>2022</text>
                  {[10, 40, 70, 100].map((y) => <rect key={y} x={-90} y={y} width={y === 100 ? 110 : 180} height={12} fill="#ddd" />)}
                </g>
              )}
              {step === 2 && (
                <g>
                  <Pop t={t} t0={58.76} x={0} y={-200}><Pill text="kostenlos" bg={GREEN} size={36} /></Pop>
                  {t >= 60.04 && (
                    <g transform={`translate(0 ${-40}) scale(${pop(t, 60.04, 0.3)})`}>
                      <rect x={-180} y={-70} width={360} height={150} rx={16} fill="#fff6c9" stroke={K} strokeWidth={5} />
                      <text x={0} y={-18} textAnchor="middle" fontFamily={FI} fontWeight={800} fontSize={30} fill={K}>Einkommensteuer-</text>
                      <text x={0} y={18} textAnchor="middle" fontFamily={FI} fontWeight={800} fontSize={30} fill={K}>erklärung</text>
                      <text x={0} y={62} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={40} fill={RED}>2022</text>
                    </g>
                  )}
                  {t >= 60.3 && <path d="M80 120 L110 70 L120 100 L150 90 Z" fill="#fff" stroke={K} strokeWidth={5} transform="translate(40 -60)" />}
                </g>
              )}
              {step === 3 && (
                <g>
                  {row(-200, 'Fahrtkosten', 61.5, t >= 62.22)}
                  {row(-110, 'Homeoffice', 61.7, t >= 62.8)}
                  {row(-20, 'Arbeitsmittel', 61.9, t >= 63.62)}
                  {t >= 64.6 && (
                    <g transform={`translate(0 140) scale(${t >= 64.74 ? 0.94 + 0.06 * easeOut(prog(t, 64.9, 0.15)) : 1})`}>
                      <rect x={-150} y={-44} width={300} height={88} rx={44} fill={t >= 64.74 ? GREEN : BLUE} stroke={K} strokeWidth={5} />
                      <text x={0} y={14} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={40} fill="#fff">{t >= 64.9 ? 'Gesendet ✓' : 'Absenden'}</text>
                    </g>
                  )}
                </g>
              )}
            </Phone>
          </g>
          {step > 0 && (
            <g transform={`translate(420 230) scale(${sp})`}>
              <circle r={52} fill="#fff" stroke={K} strokeWidth={7} />
              <text y={24} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={66} fill={K}>{step}</text>
            </g>
          )}
        </g>
      );
    },
  },
  // 12 — sans ELSTER : formulaire papier dans la boîte aux lettres
  {
    start: 65.22, bg: 'out', seed: 5, pose: (t) => (t < 66.34 ? 'think' : 'point'),
    pops: [65.3, 66.34, 67.9],
    draw: (t) => {
      const fp = easeOut(prog(t, 67.3, 0.6));
      return (
        <>
          <Mailbox x={780} />
          <Pop t={t} t0={65.3} x={600} y={290}><Pill text="Kein ELSTER-Zugang?" bg={RED} size={40} /></Pop>
          <Pop t={t} t0={66.34} x={600} y={400}><Pill text="→ Papierformular" size={40} /></Pop>
          {t >= 66.34 && fp < 1 && (
            <g transform={`translate(${lerp(400, 780, fp)} ${lerp(760, GROUND - 420, fp) - Math.sin(fp * Math.PI) * 120}) scale(${(1 - fp * 0.7) * pop(t, 66.34, 0.25)}) rotate(${fp * 20})`}>
              <Envelope s={0.9} />
            </g>
          )}
          {t >= 67.9 && <Pop t={t} t0={67.9} x={780} y={560}><Pill text="✓ eingeworfen" bg={GREEN} size={34} /></Pop>}
        </>
      );
    },
  },
  // 13 — deux poids, deux mesures
  {
    start: 68.42, bg: 'wall', ground: 'tiles', pose: (t) => (t >= 69.94 && t < 70.84 ? 'shock' : t >= 72.5 ? 'shrug' : 'point'),
    pops: [68.5, 69.94, 70.9, 72.5],
    draw: (t) => {
      const ep = easeOut(prog(t, 69.94, 0.4));
      return (
        <>
          <Mailbox x={850} label="DEIN BRIEF" />
          <Pop t={t} t0={68.45} x={560} y={240}>
            <Card t={t} title="ZWEIERLEI MASS" w={800} rows={[
              {label: 'Du schuldest Geld', value: 'Brief sofort', valueColor: RED, t0: 68.5},
              {label: 'Finanzamt schuldet dir', value: 'nichts', valueColor: '#7d8086', t0: 70.9},
            ]} />
          </Pop>
          {t >= 69.94 && t < 70.84 && (
            <g transform={`translate(${lerp(1150, 380, ep)} ${lerp(420, 640, ep)}) rotate(${(1 - ep) * -40})`}><Envelope s={0.8} /></g>
          )}
          {t >= 72.5 && <Pop t={t} t0={72.5} x={850} y={560}><Pill text="leer…" bg="#7d8086" size={36} /></Pop>}
        </>
      );
    },
  },
  // 14 — fin : « Schick das weiter »
  {
    start: 73.06, bg: 'navy', hideMax: true, pops: [73.2, 73.6],
    draw: (t) => (
      <>
        <Pop t={t} t0={73.1} x={540} y={420}><MaxAvatar x={0} y={0} r={130} t={t} /></Pop>
        <Max x={lerp(-120, 300, easeOut(prog(t, 73.06, 0.6)))} y={GROUND} s={0.82} pose={t < 73.66 ? 'idle' : 'point'} walk={t < 73.66 ? t * 2.6 : 0} t={t} />
        <Pop t={t} t0={73.6} x={720} y={800}><g transform={`scale(${1 + 0.07 * Math.sin(t * 9)})`}><Button text="Schick das weiter →" bg={RED} /></g></Pop>
        {t > 74 && <g transform={`translate(${880 + Math.sin(t * 9) * 14} ${900 + Math.cos(t * 9) * 10})`}><path d="M0 0 L0 70 L18 52 L32 82 L44 76 L30 46 L54 46 Z" fill="#fff" stroke="#141414" strokeWidth={5} strokeLinejoin="round" /></g>}
      </>
    ),
  },
];
