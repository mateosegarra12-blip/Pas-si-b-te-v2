// DE 02 — Unterhalt : l'enfant adulte (25+) qui vit encore à la maison
import React from 'react';
import type {Scene} from '../Jaune';
import {easeOut, lerp, prog, pop} from '../anim';
import {
  BigNum, Building, Button, Calendar, Card, Envelope, Exclaim, FI, GREEN, GROUND, HookMark,
  K, Mailbox, Person, Phone, Pill, Pop, RED, Stamp, BLUE,
} from '../Kit';
import {Bars, Bed, Bulb, Fridge, GradCap, HealthCard, Piggy, Plate, Receipt, Roof} from '../KitHome';
import {Max, MaxAvatar} from '../Max';

export const de02: Scene[] = [
  // 1 — HOOK : le fils de 26 ans dort dans sa chambre → jusqu'à 12.096 €
  {
    start: 0, bg: 'wall', ground: 'wood', pose: (t) => (t < 5.9 ? 'point' : t < 8.3 ? 'cheer' : 'point'),
    pops: [0.1, 0.58, 3.46, 4.34, 5.9, 7.23],
    draw: (t) => (
      <>
        <Bed x={760} t={t} />
        <Pop t={t} t0={-0.2} x={640} y={280}><BigNum text="12.096 €" box size={120} /></Pop>
        <HookMark t={t} t0={0.1} x={640} y={250} w={580} h={200} />
        <Pop t={t} t0={0.58} x={880} y={560} t1={5.8}><Pill text="26 Jahre" bg={RED} size={44} /></Pop>
        <Pop t={t} t0={2.1} x={560} y={560} t1={5.8}><Pill text="sucht noch Job" size={34} /></Pop>
        <Pop t={t} t0={3.46} x={720} y={660} t1={5.8}><Pill text="Kinderzimmer" size={34} /></Pop>
        <Pop t={t} t0={4.34} x={640} y={420} t1={5.8}><Pill text="für das Finanzamt:" bg={BLUE} size={38} /></Pop>
        <Pop t={t} t0={5.9} x={640} y={420}><Pill text="bis zu" bg={BLUE} size={40} /></Pop>
        <Pop t={t} t0={7.23} x={640} y={530}><Pill text="pro Jahr absetzbar" bg={GREEN} size={40} /></Pop>
      </>
    ),
  },
  // 2 — tu lui donnes à manger, électricité, toit… et rien dans ta déclaration
  {
    start: 8.66, bg: 'wall', ground: 'tiles', pose: (t) => (t < 12.4 ? 'point' : 'shock'),
    pops: [9.06, 9.76, 10.26, 11.3, 12.4],
    draw: (t) => (
      <>
        <Fridge x={850} open={easeOut(prog(t, 9.0, 0.3))} />
        <Pop t={t} t0={9.06} x={420} y={250} t1={11.2}><Plate /></Pop>
        <Pop t={t} t0={9.06} x={420} y={340} t1={11.2}><Pill text="Essen" size={34} /></Pop>
        <Pop t={t} t0={9.76} x={610} y={240} t1={11.2}><Bulb t={t} /></Pop>
        <Pop t={t} t0={9.76} x={610} y={340} t1={11.2}><Pill text="Strom" size={34} /></Pop>
        <Pop t={t} t0={10.26} x={800} y={230} t1={11.2}><Roof /></Pop>
        <Pop t={t} t0={10.26} x={800} y={340} t1={11.2}><Pill text="Dach" size={34} /></Pop>
        <Pop t={t} t0={11.3} x={600} y={220}>
          <Card t={t} title="STEUERERKLÄRUNG" w={680} rows={[
            {label: 'Unterhalt', value: '0 €', valueColor: RED, t0: 11.5},
          ]} />
        </Pop>
        <Pop t={t} t0={12.4} x={600} y={500}><Stamp text="NICHTS" size={62} /></Pop>
      </>
    ),
  },
  // 3 — erreur : dès 25 ans plus de Kindergeld → tout devient Unterhalt
  {
    start: 13.36, bg: 'out', seed: 1, pose: (t) => (t < 16.46 ? 'loupe' : 'point'),
    pops: [13.36, 13.76, 15.66, 18.18, 18.92, 20.22],
    draw: (t) => (
      <>
        <Building x={800} />
        <Pop t={t} t0={13.36} x={560} y={200} t1={16.4}><Stamp text="FEHLER" size={64} /></Pop>
        <Pop t={t} t0={13.76} x={560} y={330} t1={16.4}><BigNum text="AB 25" size={120} /></Pop>
        <Pop t={t} t0={15.66} x={560} y={470} t1={16.4}><Pill text="kein Kindergeld ✗" bg={RED} size={40} /></Pop>
        <Pop t={t} t0={16.46} x={600} y={250}>
          <Card t={t} title="ALLES, WAS DU ZAHLST" w={720} rows={[
            {label: '= Unterhalt', t0: 18.18, valueColor: GREEN},
            {label: 'vom Einkommen abziehen', t0: 20.22, check: 20.4},
          ]} />
        </Pop>
      </>
    ),
  },
  // 4 — il vit chez toi : aucune quitture, le fisc part du maximum
  {
    start: 20.86, bg: 'wall', ground: 'wood', pose: (t) => (t < 23.16 ? 'point' : 'cheer'),
    pops: [20.9, 21.54, 22.26, 23.16, 23.96],
    draw: (t) => {
      const rp = easeOut(prog(t, 22.3, 0.5));
      return (
        <>
          <Bed x={800} t={t} hair="#3b2516" blanket="#1fa463" />
          <Pop t={t} t0={20.9} x={800} y={560} t1={23.1}><Pill text="wohnt bei dir" size={36} /></Pop>
          <Pop t={t} t0={21.54} x={500} y={300} t1={23.1}><Receipt rot={-8} /></Pop>
          {t > 22.26 && t < 23.1 && (
            <g transform={`translate(500 300) scale(${1 + rp * 0.1})`} opacity={rp}>
              <path d="M-90 -110 L90 110 M90 -110 L-90 110" stroke={RED} strokeWidth={22} strokeLinecap="round" />
            </g>
          )}
          <Pop t={t} t0={22.26} x={500} y={460} t1={23.1}><Pill text="keine Quittung" bg={RED} size={40} /></Pop>
          <Pop t={t} t0={23.16} x={600} y={250}><Pill text="Finanzamt rechnet mit" bg={BLUE} size={40} /></Pop>
          <Pop t={t} t0={23.96} x={600} y={380}><BigNum text="HÖCHSTBETRAG" box size={74} /></Pop>
        </>
      );
    },
  },
  // 5 — le plafond monte chaque année : 2022 → 2025
  {
    start: 25.08, bg: 'out', seed: 2, pose: () => 'point',
    pops: [25.1, 26.66, 30.06, 33.04, 36.42],
    draw: (t) => (
      <>
        <Pop t={t} t0={25.1} x={620} y={200}><Pill text="Höchstbetrag steigt ↑" bg={GREEN} size={42} /></Pop>
        <g transform="translate(640 820)">
          <Bars t={t} hot={t >= 36.42 ? 3 : undefined} data={[
            {label: '2022', value: '10.347 €', h: 300, t0: 26.66},
            {label: '2023', value: '10.908 €', h: 360, t0: 30.06},
            {label: '2024', value: '11.784 €', h: 430, t0: 33.04},
            {label: '2025', value: '12.096 €', h: 480, t0: 36.42},
          ]} />
        </g>
      </>
    ),
  },
  // 6 — 2022 : le temps presse → jusqu'au 31 décembre
  {
    start: 39.42, bg: 'wall', ground: 'tiles', pose: (t) => (t < 41.86 ? 'shock' : 'point'),
    pops: [39.5, 40.9, 41.86, 44.08, 45.1],
    draw: (t) => (
      <>
        <Pop t={t} t0={39.5} x={560} y={240}><BigNum text="2022" size={150} color={RED} /></Pop>
        <Pop t={t} t0={40.9} x={560} y={380} t1={44.0}><Pill text="die Zeit läuft ⏳" bg={RED} size={42} /></Pop>
        <Pop t={t} t0={41.86} x={560} y={480} t1={44.0}><Pill text="noch keine Erklärung?" size={38} /></Pop>
        <Pop t={t} t0={44.08} x={780} y={560}><Calendar day="31" month="DEZEMBER" s={1} /></Pop>
        <Pop t={t} t0={45.1} x={430} y={500}><Exclaim /></Pop>
      </>
    ),
  },
  // 7 — exemple : Lena, 26 ans, diplômée, chez sa mère
  {
    start: 45.52, bg: 'out', seed: 3, maxX: 180, pose: () => 'point',
    pops: [45.6, 46.22, 47.46, 48.78, 50.04],
    draw: (t) => (
      <>
        <Pop t={t} t0={45.56} x={620} y={200}><Stamp text="BEISPIEL" color={BLUE} size={56} /></Pop>
        {t >= 46.22 && (
          <g transform={`translate(560 ${GROUND}) scale(${pop(t, 46.22, 0.3)}) translate(-560 ${-GROUND})`}>
            <Person x={560} s={0.9} shirt="#9b59b6" hair="#c47a2c" long arms={t > 47.94 && t < 48.7 ? 'up' : 'down'} />
          </g>
        )}
        <Pop t={t} t0={46.3} x={560} y={700}><Pill text="Lena, 26" bg={RED} size={40} /></Pop>
        <Pop t={t} t0={47.46} x={560} y={560} t1={48.7}><GradCap /></Pop>
        <Pop t={t} t0={47.94} x={560} y={330} t1={48.7}><Pill text="Studium fertig 🎓" size={32} /></Pop>
        <Pop t={t} t0={48.78} x={560} y={330}><Pill text="Einkommen: 0 €" size={32} /></Pop>
        {t >= 50.04 && (
          <g transform={`translate(840 ${GROUND}) scale(${pop(t, 50.04, 0.3)}) translate(-840 ${-GROUND})`}>
            <Person x={840} s={1} shirt="#2a9d8f" hair="#6b4423" long />
          </g>
        )}
        <Pop t={t} t0={50.1} x={840} y={520}><Pill text="Mutter" size={34} /></Pop>
      </>
    ),
  },
  // 8 — la mère paie 30 % d'impôt → ≈ 3.600 € de retour
  {
    start: 50.64, bg: 'wall', ground: 'wood', pose: (t) => (t < 54.3 ? 'point' : 'cheer'),
    pops: [50.7, 51.4, 52.62, 53.42, 54.3, 55.74],
    draw: (t) => (
      <>
        <Pop t={t} t0={50.7} x={620} y={230}>
          <Card t={t} title="LENAS MUTTER" w={720} rows={[
            {label: 'Steuersatz', value: '30 %', valueColor: RED, t0: 51.4},
            {label: '1 Jahr Unterhalt', value: 'eingetragen', t0: 52.62, check: 53.42},
          ]} />
        </Pop>
        <Pop t={t} t0={54.3} x={620} y={560}><BigNum text="≈ 3.600 €" box size={120} color="#fff" /></Pop>
        <Pop t={t} t0={55.74} x={620} y={700}><Pill text="ZURÜCK ✓" bg={GREEN} size={46} /></Pop>
      </>
    ),
  },
  // 9 — trois conditions
  {
    start: 56.04, bg: 'out', seed: 4, pose: (t) => (t < 57.02 ? 'loupe' : 'point'),
    pops: [56.1, 57.02, 59.04, 61.76],
    draw: (t) => (
      <>
        <Pop t={t} t0={56.08} x={600} y={210}>
          <Card t={t} title="3 BEDINGUNGEN" w={800} rowH={92} rows={[
            {label: 'kein Kindergeld mehr', t0: 57.02, check: 58.1},
            {label: 'max. 15.500 € Erspartes', t0: 59.04, check: 59.72},
            {label: 'verdient kaum etwas', t0: 61.76, check: 62.56},
          ]} />
        </Pop>
        <Pop t={t} t0={59.72} x={820} y={680} t1={61.7}><Piggy label="15.500" /></Pop>
      </>
    ),
  },
  // 10 — chaque euro au-dessus de 624 € est retiré
  {
    start: 63.24, bg: 'wall', ground: 'tiles', pose: (t) => (t < 65.48 ? 'point' : 'think'),
    pops: [63.3, 64.02, 65.48],
    draw: (t) => (
      <>
        <Pop t={t} t0={63.3} x={620} y={240}><Pill text="jeder Euro über" size={40} /></Pop>
        <Pop t={t} t0={64.02} x={620} y={380}><BigNum text="624 €" box size={130} /></Pop>
        <Pop t={t} t0={64.4} x={620} y={500}><Pill text="im Jahr" size={36} /></Pop>
        <Pop t={t} t0={65.48} x={620} y={620}><Pill text="wird abgezogen −" bg={RED} size={42} /></Pop>
      </>
    ),
  },
  // 11 — + l'assurance maladie en plus
  {
    start: 66.52, bg: 'peach', ground: 'wood', pose: (t) => (t < 68.46 ? 'point' : 'cheer'),
    pops: [66.6, 66.98, 68.46],
    draw: (t) => (
      <>
        <Pop t={t} t0={66.6} x={640} y={400}><HealthCard /></Pop>
        <Pop t={t} t0={66.98} x={640} y={600}><Pill text="du zahlst sie?" size={36} /></Pop>
        <Pop t={t} t0={68.46} x={640} y={160}><Stamp text="+ OBENDRAUF" color={GREEN} size={60} /></Pop>
      </>
    ),
  },
  // 12 — sur ELSTER : Anlage Unterhalt
  {
    start: 69.04, bg: 'peach', ground: 'wood', pose: () => 'phone',
    pops: [69.1, 69.54, 71.0, 71.88, 72.6, 73.56, 74.64],
    draw: (t) => {
      const ps = 0.6 + 0.4 * easeOut(prog(t, 69.04, 0.35));
      const row = (y: number, txt: string, t0: number, chk: boolean) =>
        t >= t0 ? (
          <g transform={`translate(0 ${y})`} opacity={easeOut(prog(t, t0, 0.2))}>
            <rect x={-180} y={-36} width={360} height={72} rx={14} fill="#eef4ff" stroke={K} strokeWidth={4} />
            <rect x={-162} y={-20} width={40} height={40} rx={8} fill="#fff" stroke={K} strokeWidth={4} />
            {chk && <path d="M-154 0 L-144 12 L-128 -12" stroke={GREEN} strokeWidth={8} fill="none" strokeLinecap="round" />}
            <text x={-106} y={11} fontFamily={FI} fontWeight={800} fontSize={28} fill={K}>{txt}</text>
          </g>
        ) : null;
      return (
        <g>
          <g transform={`translate(690 600) scale(${ps})`}>
            <Phone w={460} h={860}>
              <rect x={-208} y={-388} width={416} height={90} fill={BLUE} />
              <text x={0} y={-330} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={34} fill="#fff">Mein ELSTER</text>
              {t >= 69.54 && (
                <g transform={`translate(0 -220) scale(${pop(t, 69.54, 0.3)})`}>
                  <rect x={-180} y={-50} width={360} height={100} rx={16} fill="#fff6c9" stroke={K} strokeWidth={5} />
                  <text x={0} y={14} textAnchor="middle" fontFamily={FI} fontWeight={900} fontSize={38} fill={K}>Anlage Unterhalt</text>
                </g>
              )}
              {row(-90, '1 Anlage pro Kind', 71.88, t >= 72.2)}
              {row(0, 'wohnt bei mir', 72.6, t >= 73.56)}
              {row(90, 'Einkommen', 73.98, t >= 74.64)}
              {row(180, 'Vermögen', 74.3, t >= 75.2)}
            </Phone>
          </g>
          <Pop t={t} t0={71.88} x={380} y={260}><Pill text="pro Kind 1×" bg={RED} size={34} /></Pop>
        </g>
      );
    },
  },
  // 13 — et l'enfant ? il ne paie pas d'impôt dessus
  {
    start: 75.96, bg: 'out', seed: 5, maxX: 180, pose: (t) => (t < 76.56 ? 'think' : 'point'),
    pops: [76.0, 76.56, 77.18],
    draw: (t) => (
      <>
        {t >= 75.96 && (
          <g transform={`translate(800 ${GROUND}) scale(${pop(t, 75.96, 0.3)}) translate(-800 ${-GROUND})`}>
            <Person x={800} s={0.95} shirt="#4a90d9" hair="#3b2516" arms={t > 77.18 ? 'up' : 'down'} />
          </g>
        )}
        <Pop t={t} t0={76.0} x={800} y={540}><Pill text="dein Kind" size={34} /></Pop>
        <Pop t={t} t0={76.56} x={560} y={260}><BigNum text="0 € Steuer" box size={110} /></Pop>
        <Pop t={t} t0={77.18} x={560} y={400}><Pill text="muss nichts versteuern ✓" bg={GREEN} size={36} /></Pop>
      </>
    ),
  },
  // 14 — deux poids, deux mesures
  {
    start: 77.94, bg: 'wall', ground: 'tiles', pose: (t) => (t >= 79.52 && t < 80.6 ? 'shock' : t >= 81.88 ? 'shrug' : 'point'),
    pops: [78.0, 79.52, 81.12, 81.88],
    draw: (t) => {
      const ep = easeOut(prog(t, 79.52, 0.4));
      return (
        <>
          <Mailbox x={850} label="DEIN BRIEF" />
          <Pop t={t} t0={77.98} x={560} y={240}>
            <Card t={t} title="ZWEIERLEI MASS" w={800} rows={[
              {label: 'Du schuldest Geld', value: 'Brief sofort', valueColor: RED, t0: 78.32},
              {label: 'Finanzamt schuldet dir', value: 'nichts', valueColor: '#7d8086', t0: 81.12},
            ]} />
          </Pop>
          {t >= 79.52 && t < 80.6 && (
            <g transform={`translate(${lerp(1150, 380, ep)} ${lerp(420, 640, ep)}) rotate(${(1 - ep) * -40})`}><Envelope s={0.8} /></g>
          )}
          {t >= 81.88 && <Pop t={t} t0={81.88} x={850} y={560}><Pill text="leer…" bg="#7d8086" size={36} /></Pop>}
        </>
      );
    },
  },
  // 15 — fin : « Schick das weiter »
  {
    start: 82.3, bg: 'navy', hideMax: true, pops: [82.4, 82.9, 84.4],
    draw: (t) => (
      <>
        <Pop t={t} t0={82.35} x={540} y={420}><MaxAvatar x={0} y={0} r={130} t={t} /></Pop>
        <Max x={lerp(-120, 300, easeOut(prog(t, 82.3, 0.6)))} y={GROUND} s={0.82} pose={t < 82.9 ? 'idle' : 'point'} walk={t < 82.9 ? t * 2.6 : 0} t={t} />
        <Pop t={t} t0={82.9} x={720} y={800}><g transform={`scale(${1 + 0.07 * Math.sin(t * 9)})`}><Button text="Schick das weiter →" bg={RED} /></g></Pop>
        <Pop t={t} t0={84.4} x={720} y={940}><Pill text="+ folgen für mehr Tipps" bg={GREEN} size={34} /></Pop>
        {t > 83.3 && <g transform={`translate(${880 + Math.sin(t * 9) * 14} ${900 + Math.cos(t * 9) * 10})`}><path d="M0 0 L0 70 L18 52 L32 82 L44 76 L30 46 L54 46 Z" fill="#fff" stroke="#141414" strokeWidth={5} strokeLinejoin="round" /></g>}
      </>
    ),
  },
];
