export type Word = {w: string; s: number; e: number};
export type Shot = {
  at?: string;        // phrase de la voix qui déclenche le plan
  scene: string;      // type de scène (voir scenes.tsx)
  label?: string;     // étiquette blanche en haut
  label2?: {text: string; at: string};  // l'étiquette change sur ce mot
  zoom?: number;      // poussée lente de la caméra (défaut 1.07)
  [k: string]: any;
  start?: number; end?: number;
};
export type Story = {name: string; audio: string; voiceDur: number; words: Word[]; shots: Shot[]; duration?: number};
