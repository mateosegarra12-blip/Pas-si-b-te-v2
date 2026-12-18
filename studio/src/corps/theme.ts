// Charte « TON CORPS MENT » (style médical cartoon, une seule voix).
// Toute modification ici s'applique à toutes les vidéos du style.
import '@fontsource/lilita-one/400.css';
import '@fontsource/poppins/800.css';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const F = {
  cap: "'Lilita One', 'Arial Black', sans-serif",   // sous-titres + étiquettes + gros titres
  small: "'Poppins', 'Arial Black', sans-serif",
};

export const C = {
  ink: '#1b1b1b',          // contour noir épais
  skin: '#F6C9A8', skinD: '#E3A882', skinL: '#FBDCC4',
  pink: '#F5A3B5', pinkD: '#D9768F', flesh: '#F2B5A5', fleshD: '#D98A7A',
  blush: '#F0607F',
  teal: '#2BA6A0', tealD: '#1D7F7A',        // sweat de Sacha
  hair: '#5A3A28',
  red: '#E8433F', yellow: '#FFD23F', blue: '#7EC8F0', blueD: '#3E95C9', water: '#A9DDF5',
  tile: '#DDF0F8', tileL: '#EEF8FC', wall: '#F6D2C0', wallD: '#E9B9A3', wood: '#B5764A', woodD: '#8E5532',
  navy: '#0F1B33', neon: '#59C8FF',
  white: '#FFFFFF', grey: '#C9CDD3', greyD: '#8B929C',
};

// Fonds : une règle fixe pour que la vidéo reste cohérente
// monde réel (Sacha, la vie de tous les jours) = rayons jaunes ; dans le corps = pêche ;
// science / labo / idée reçue = bleu clair ; bascule « EN VRAI… » = rose ; fin = saumon.
export const BG = {
  world: ['#FFE7A8', '#FFF2CC'], inside: '#FFEDE6', science: '#E6F4FA',
  card: ['#C2457E', '#D9619A'], end: ['#F5B9AA', '#FAD3C8'],
};
