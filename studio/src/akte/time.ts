import {INTRO} from './theme';
import type {Shot, Story, Word} from './types';

export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '');

// trouve l'instant (temps vidéo) où la phrase `phrase` est prononcée, à partir de l'index `from`
export const findPhrase = (words: Word[], phrase: string, from = 0): {i: number; t: number} | null => {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  if (!toks.length) return null;
  const ws = words.map((w) => norm(w.w));
  for (let i = Math.max(0, from); i < ws.length; i++) {
    let ok = true;
    for (let k = 0; k < toks.length && ok; k++) ok = ws[i + k] !== undefined && (ws[i + k] === toks[k] || (k === toks.length - 1 && ws[i + k].startsWith(toks[k])));
    if (ok) return {i, t: words[i].s + INTRO};
  }
  return null;
};

export const resolve = (story: Story): Story => {
  const total = INTRO + story.voiceDur + 0.6;
  let cursor = 0;
  const shots: Shot[] = story.shots.map((s) => ({...s}));
  shots.forEach((s, k) => {
    if (k === 0 && s.scene === 'lottery') { s.start = 0; return; }
    let t = s.t !== undefined ? s.t + INTRO : undefined;
    if (t === undefined && s.at) {
      const f = findPhrase(story.words, s.at, cursor);
      if (f) { t = f.t - 0.04; cursor = f.i + 1; }
      else console.warn('[akte] phrase introuvable :', s.at);
    }
    s.start = t ?? (shots[k - 1]?.start ?? 0) + 2.5;
  });
  shots.forEach((s, k) => { s.end = k + 1 < shots.length ? shots[k + 1].start! : total; });
  return {...story, shots, duration: total};
};

// instant (vidéo) d'un mot-clé à l'intérieur d'un plan ; repli = début du plan + d
export const tAt = (story: Story, shot: Shot, phrase: string | undefined, d = 0): number => {
  if (!phrase) return shot.start! + d;
  const i0 = story.words.findIndex((w) => w.s + INTRO >= shot.start! - 0.1);
  const f = findPhrase(story.words, phrase, Math.max(0, i0));
  return f && f.t <= shot.end! + 0.5 ? f.t : shot.start! + d;
};
