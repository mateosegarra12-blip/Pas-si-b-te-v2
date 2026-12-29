export type Word = {w: string; s: number; e: number};
export type Line = {who: 'M' | 'J' | 'V'; start: number; end: number; words: Word[]};
export type Extra = {typ: string; zeile: number; wort: string; n?: number; bis: number; bleibt?: boolean; text?: string; x?: number; y?: number; s?: number};
export type Story = {
  titel: [string, string]; sets: string[]; pulli: string; app?: string; sprache?: 'de' | 'fr'; trennung?: Record<string, string>; stelle: string; wichtig: string;
  rot: string[]; stimmung?: Record<string, Mood>; extras?: Extra[]; wechsel?: number[]; muetze?: boolean; schnee?: string[]; datum?: string; musik?: number; pause?: Record<string, number>; bip?: number;
};
export type Mood = 'normal' | 'traurig' | 'verlegen' | 'froh' | 'staunen';
export type Ep = {name: string; duration: number; lines: Line[]; amp: number[]; story: Story; pieces: Record<string, string[]>};
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v); };
export const out = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
export const back = (v: number, k = 1.7) => { v = clamp(v) - 1; return 1 + (k + 1) * v * v * v + k * v * v; };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
