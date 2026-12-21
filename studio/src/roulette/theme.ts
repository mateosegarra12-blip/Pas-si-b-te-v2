// Charte « 24h-Roulette » — DA des vidéos de référence, avec notre patte (prune + menthe).
import '@fontsource/poppins/800.css';
export const FONT = "'Poppins', sans-serif";
export const INK = '#2A1546'; // contours + pastilles (réf : bleu nuit)
export const HI = '#4DF2C2'; // mot actif (réf : jaune)
export const TAG: Record<string, {bg: string; fg: string}> = {
  red: {bg: '#F0364F', fg: '#fff'}, mint: {bg: HI, fg: INK}, white: {bg: '#fff', fg: INK}, orange: {bg: '#FF8B3D', fg: '#fff'},
  violet: {bg: '#8B5CF0', fg: '#fff'}, blue: {bg: '#3E8BF5', fg: '#fff'}, green: {bg: '#22B36B', fg: '#fff'}, yellow: {bg: '#FFD43B', fg: INK},
};
// fonds : [haut, bas]
export const BG: Record<string, [string, string]> = {
  magenta: ['#FF7DB8', '#D93B8C'], lila: ['#E3D3FF', '#BFA3F7'], pfirsich: ['#FFD6B8', '#FFAE8C'], mint: ['#B9F5DD', '#7FDDBB'],
  himmel: ['#BFE6FF', '#84C4F2'], sonne: ['#FFF0A8', '#FFD267'], rosa: ['#FFD2E4', '#F9A3CB'], limette: ['#D6F7B4', '#A5E08B'],
  blau: ['#86B4FF', '#5580EE'], koralle: ['#FF9D8A', '#F06062'], tuerkis: ['#3CD3D8', '#138FBF'], nacht: ['#33307A', '#1C1650'],
};
