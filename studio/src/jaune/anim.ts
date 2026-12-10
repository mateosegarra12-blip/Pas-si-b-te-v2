// Petites fonctions d'animation du style jaune (temps en secondes)
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const prog = (t: number, t0: number, d: number) => clamp((t - t0) / d);
export const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
export const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const backOut = (p: number) => {
  const c1 = 1.9, c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
// apparition « pop » : échelle 0 → 1 avec léger dépassement
export const pop = (t: number, t0: number, d = 0.28) => (t < t0 ? 0 : backOut(prog(t, t0, d)));
// chute depuis le haut (renvoie un décalage en px)
export const drop = (t: number, t0: number, dist = 260, d = 0.32) => (t < t0 ? -9999 : -dist * (1 - backOut(prog(t, t0, d))));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
// petite respiration permanente
export const wobble = (t: number, speed = 2.2, amp = 1) => Math.sin(t * speed) * amp;
