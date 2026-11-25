// Format du storyboard : c'est ce que le « réalisateur » produit pour chaque vidéo.
// Les temps peuvent être donnés en secondes (nombre) ou en index de mot ({w: 12})
// pour que chaque apparition tombe pile sur le mot prononcé.

export type Word = {w: string; s: number; e: number};
export type T = number | {w: number; d?: number}; // d = décalage en secondes

export type Action = {at: T; type: string; [k: string]: any};

export type Element = {
  id?: string;
  type: string; // clé du registre (octopus, human, heart, pill, stamp...)
  x: number;
  y: number;
  scale?: number;
  rot?: number;
  enter?: T; // moment d'apparition (pop)
  exit?: T;
  enterFx?: 'pop' | 'drop' | 'slideL' | 'slideR' | 'none';
  actions?: Action[];
  z?: number;
  [k: string]: any;
};

export type Camera = {
  from?: {zoom?: number; x?: number; y?: number};
  to?: {zoom?: number; x?: number; y?: number};
  shakes?: T[];
};

export type Shot = {
  start: number; // secondes
  end: number;
  title?: {text: string; hl?: string[]; color?: string[]};
  bg: {type: string; mood?: string; [k: string]: any};
  camera?: Camera;
  elements: Element[];
};

export type Storyboard = {
  audio: string;
  words: Word[];
  duration: number;
  subtitleFix?: Record<string, string>;
  shots: Shot[];
};
