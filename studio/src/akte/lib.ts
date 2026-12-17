export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const eOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const eIn = (t: number) => Math.pow(clamp(t), 3);
export const eInOut = (t: number) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
// ressort amorti (0 -> 1 avec léger dépassement)
export const spring = (t: number, k = 9) => (t <= 0 ? 0 : 1 - Math.exp(-k * t) * Math.cos(k * 1.15 * t));
// progression entre deux instants
export const prog = (t: number, a: number, d: number) => clamp((t - a) / d);
export const rnd = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const noise1 = (t: number, seed = 0) => {
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return lerp(rnd(i + seed * 101) * 2 - 1, rnd(i + 1 + seed * 101) * 2 - 1, u);
};
export const hash = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
