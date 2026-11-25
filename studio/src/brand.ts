// Charte graphique PAS SI BÊTE — toute modification ici s'applique à toutes les vidéos.
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const FONT = "'Baloo 2', 'Arial Rounded MT Bold', sans-serif";

export const C = {
  ink: '#1E1B3A', // contour signature (bleu nuit)
  pink: '#FF4FA3', // couleur de marque
  yellow: '#FFD23F',
  white: '#FFFFFF',
  red: '#FF4D5E',
  green: '#3DD68C',
  blue: '#3D7BFF',
  blush: '#FF8FB8',
  skin: '#FFD1AE',
  skinShade: '#F2B48C',
};

export const STROKE = 7; // épaisseur de contour à l'échelle 1
export const STROKE_THIN = 4;

// Palettes des fonds « concept » : [haut, bas, sol]
export const MOODS: Record<string, {top: string; bottom: string; floor: string; dots: string}> = {
  pink: {top: '#FF8CC6', bottom: '#FF4FA3', floor: '#E8358C', dots: '#FFD0E8'},
  violet: {top: '#A88BFF', bottom: '#7A5CF0', floor: '#6446D8', dots: '#D9CCFF'},
  sky: {top: '#8FDCFF', bottom: '#4FB4F5', floor: '#3A98DE', dots: '#D4F2FF'},
  mint: {top: '#8FF0D6', bottom: '#2FCCA6', floor: '#1FB08E', dots: '#D2FFF2'},
  sun: {top: '#FFE07A', bottom: '#FFB23F', floor: '#F59A28', dots: '#FFF3C4'},
  coral: {top: '#FFA48F', bottom: '#FF6B5E', floor: '#E8524A', dots: '#FFE0D8'},
};

// Mots-clés des titres : couleurs alternées
export const HIGHLIGHT = [C.yellow, C.pink];
