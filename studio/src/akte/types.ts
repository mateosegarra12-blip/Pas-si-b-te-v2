export type Word = {w: string; s: number; e: number};

export type Stamp = {text: string; at?: string; t?: number; color?: 'red' | 'green' | 'white'; x?: number; y?: number; rot?: number; size?: number};

export type Shot = {
  at?: string;          // phrase de la voix qui déclenche le plan
  t?: number;           // ou instant absolu (s, dans la voix)
  scene: string;        // type de scène (voir scenes.tsx)
  title?: string;       // titre gris en haut
  sub?: string;         // 2e ligne rouge
  subAt?: string;       // la 2e ligne apparaît sur ce mot
  stamp?: Stamp | Stamp[];
  arrow?: {x: number; y: number; at?: string; dir?: 'left' | 'right' | 'down' | 'up'};
  box?: {x: number; y: number; w: number; h: number; at?: string};
  zoom?: number;        // zoom lent du plan (défaut 1.07)
  [k: string]: any;     // paramètres propres à la scène
  // calculés
  start?: number; end?: number;
};

export type Story = {
  name: string;
  audio: string;        // chemin relatif à public/
  voiceDur: number;
  words: Word[];
  kreis: {name: string; type?: 'Kreis' | 'Stadt'; plate: string; label: string; city?: string};
  shots: Shot[];
  sfx?: {t: number; f: string; v: number}[];
  duration?: number;
};
