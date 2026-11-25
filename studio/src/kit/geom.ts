export type P = {x: number; y: number};

// Courbe lisse passant par les points (Catmull-Rom -> Bézier)
export const smooth = (pts: P[], closed = false): string => {
  if (pts.length < 2) return '';
  const n = pts.length;
  const get = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const c1 = {x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6};
    const c2 = {x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6};
    d += ` C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return closed ? d + ' Z' : d;
};

// Tube effilé (tentacule, algue, bras) autour d'une ligne centrale
export const tube = (center: P[], width: (t: number) => number): string => {
  const L: P[] = [], R: P[] = [];
  const n = center.length;
  for (let i = 0; i < n; i++) {
    const a = center[Math.max(0, i - 1)], b = center[Math.min(n - 1, i + 1)];
    let tx = b.x - a.x, ty = b.y - a.y;
    const len = Math.hypot(tx, ty) || 1;
    tx /= len; ty /= len;
    const w = width(i / (n - 1)) / 2;
    L.push({x: center[i].x - ty * w, y: center[i].y + tx * w});
    R.push({x: center[i].x + ty * w, y: center[i].y - tx * w});
  }
  // bout arrondi : on ajoute la pointe
  const tip = center[n - 1];
  const pts = [...L, tip, ...R.reverse()];
  return smooth(pts, true);
};

// Ligne centrale par angles cumulés (comme une chaîne d'os)
export const chain = (start: P, angle0: number, length: number, segs: number, bend: (t: number) => number): P[] => {
  const pts: P[] = [start];
  let a = angle0, x = start.x, y = start.y;
  const step = length / segs;
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    a += bend(t);
    x += Math.cos(a) * step;
    y += Math.sin(a) * step;
    pts.push({x, y});
  }
  return pts;
};
