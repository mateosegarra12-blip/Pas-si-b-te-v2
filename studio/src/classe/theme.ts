// =====================================================================
// Style « DANS QUELLE CLASSE SOCIALE ES-TU ? » — charte unique.
// Toute modification ici s'applique à toutes les vidéos de ce style.
// =====================================================================
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';

export const W = 1080;
export const H = 1920;
export const FPS = 30;
// Sous-titres : jamais dans le bas de l'écran (TikTok y affiche la description, le pseudo, la musique).
// Zone sûre = au-dessus de CAPTION_MAX ; toute valeur plus basse dans une fiche est remontée ici.
// 1540 : sous le visage des personnages (comme dans les vidéos source), au-dessus de la description TikTok.
export const CAPTION_Y = 1540;
export const CAPTION_MAX = 1560;
export const FONT = "'Montserrat', 'Arial Black', sans-serif";

export const K = {
  ink: '#1d1b1b', // contours
  lw: 5, // épaisseur des contours
  yellow: '#FFD12E',
  white: '#FFFFFF',
  red: '#E0332F',
  green: '#3E9B4F',
  // bandeaux (rubans)
  ribbon: {
    navy: '#2E3C66',
    blue: '#2F6DB5',
    green: '#2F8A4C',
    red: '#C8302C',
    orange: '#C9612C',
    purple: '#6A4FA3',
  } as Record<string, string>,
  skin: ['#8B5A3C', '#6E4429', '#A8714A', '#C98E62', '#5A3620', '#F1C9A5'],
  shirt: {
    orange: '#F39A2B', teal: '#2E9C95', green: '#4CA35A', blue: '#3D7FD1', purple: '#8A62C9',
    red: '#E0563F', yellow: '#F3C531', white: '#F4F4F4', navy: '#2E3C66', grey: '#9AA0A8', pink: '#EE8A8A',
  } as Record<string, string>,
  pants: '#2C3562',
  shoes: '#3B2A22',
  cheek: '#E46A7E',
};

// Mots « outils » : affichés en BLANC. Tous les autres (noms, verbes, chiffres) en JAUNE.
const STOP = new Set(
  (
    "le la les l' un une des du de d' au aux à a et ou mais donc or ni car que qu' qui quoi dont où " +
    "ce cet cette ces c' ça cela ceci il ils elle elles on je j' tu nous vous me m' te t' se s' lui leur leurs " +
    "son sa ses mon ma mes ton ta tes notre nos votre vos y en ne n' pas plus moins très trop tout tous toute toutes " +
    "est sont été être a ont avait avaient sera fait faire peut " +
    "par pour avec sans sous sur dans entre vers chez comme si quand alors aussi même encore déjà " +
    "soit environ beaucoup parfois souvent toujours bien peu parce puis ensuite là ici"
  ).split(/\s+/),
);

export const isKeyword = (raw: string): boolean => {
  const w = raw.toLowerCase().replace(/[.,!?;:«»"…]/g, '').trim();
  if (!w) return false;
  if (/\d/.test(w)) return true;
  if (STOP.has(w)) return false;
  // formes élidées : « n'est », « c'est », « qu'il » → outils
  if (/^(n|c|qu|j|m|t|s)'/.test(w) && w.length <= 6) return false;
  return true;
};
