import type {Shot, Story, Word} from './types';
export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');
export const TAIL = 0.7; // l'image reste un instant après le dernier mot
export const totalDuration = (story: Story) => story.voiceDur + TAIL;

export const findPhrase = (words: Word[], phrase: string, from = 0): {i: number; t: number} | null => {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  const ws = words.map((w) => norm(w.w));
  for (let i = Math.max(0, from); i < ws.length; i++) {
    let ok = true;
    for (let k = 0; k < toks.length && ok; k++) ok = ws[i + k] !== undefined && (ws[i + k] === toks[k] || (k === toks.length - 1 && ws[i + k].startsWith(toks[k])));
    if (ok) return {i, t: words[i].s};
  }
  return null;
};

export const resolve = (story: Story): Story => {
  const total = totalDuration(story);
  let cursor = 0;
  const shots: Shot[] = story.shots.map((s) => ({...s}));
  shots.forEach((s, k) => {
    let t: number | undefined = k === 0 ? 0 : undefined;
    if (s.at) {
      const f = findPhrase(story.words, s.at, cursor);
      if (f) { if (t === undefined) t = Math.max(0, f.t - 0.05); cursor = f.i + 1; }
      else console.warn('[corps] phrase introuvable :', s.at);
    }
    s.start = t ?? (shots[k - 1]?.start ?? 0) + 3;
  });
  shots.forEach((s, k) => { s.end = k + 1 < shots.length ? shots[k + 1].start! : total; });
  return {...story, shots, duration: total};
};

// instant d'un mot à l'intérieur d'un plan (repli : début du plan + d)
export const tAt = (story: Story, shot: Shot, phrase: string | undefined, d = 0): number => {
  if (!phrase) return shot.start! + d;
  const i0 = story.words.findIndex((w) => w.s >= shot.start! - 0.1);
  const f = findPhrase(story.words, phrase, Math.max(0, i0));
  return f && f.t <= shot.end! + 0.5 ? f.t : shot.start! + d;
};
