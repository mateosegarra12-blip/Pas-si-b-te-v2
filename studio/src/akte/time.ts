import type {Shot, Story, Word} from './types';

export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '');

// Comme dans les vidéos de référence : la voix dit la phrase de série (« Der Fall, der deinen Landkreis
// nicht loslässt. ») pendant le tirage au sort, puis un silence jusqu'à ce que le tirage s'arrête,
// puis l'histoire. Les mots sont convertis ici en temps VIDÉO.
export type Timing = {introEnd: number; restStart: number; settle: number; intro: number; hasIntro: boolean};

export const timing = (words: Word[]): Timing => {
  let k = -1;
  for (let i = 0; i < Math.min(words.length, 12); i++) if (/[.!?]$/.test(words[i].w)) { k = i; break; }
  const first = k >= 0 ? words.slice(0, k + 1).map((w) => norm(w.w)).join('') : '';
  const hasIntro = /landkreis|losl|haunts|county/.test(first);
  const introEnd = hasIntro ? words[k].e : 0;
  const restStart = hasIntro ? (words[k + 1]?.s ?? introEnd) : (words[0]?.s ?? 0);
  // Choix de l'utilisateur : AUCUNE coupure. Le tirage s'arrête sur le Landkreis pendant la fin de la
  // phrase (cercle + flèche), et l'histoire enchaîne directement, voix continue.
  if (!hasIntro) return {introEnd: 0, restStart, settle: 2.25, intro: 3.0, hasIntro};
  const settle = Math.max(1.4, introEnd - 0.5);
  return {introEnd, restStart, settle, intro: restStart, hasIntro};
};

export const toVideo = (words: Word[], tm: Timing): (Word & {intro?: boolean})[] =>
  words.map((w, i) => {
    const isIntro = tm.hasIntro && w.s < tm.restStart - 0.01 && w.e <= tm.introEnd + 0.01;
    const off = isIntro ? 0 : tm.intro - tm.restStart;
    return {...w, s: w.s + off, e: w.e + off, intro: isIntro};
  });

export const totalDuration = (story: Story) => {
  const tm = timing(story.words);
  return tm.intro + (story.voiceDur - tm.restStart) + 0.6;
};

export const findPhrase = (words: Word[], phrase: string, from = 0): {i: number; t: number} | null => {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  if (!toks.length) return null;
  const ws = words.map((w) => norm(w.w));
  for (let i = Math.max(0, from); i < ws.length; i++) {
    let ok = true;
    for (let k = 0; k < toks.length && ok; k++) ok = ws[i + k] !== undefined && (ws[i + k] === toks[k] || (k === toks.length - 1 && ws[i + k].startsWith(toks[k])));
    if (ok) return {i, t: words[i].s};
  }
  return null;
};

export type Resolved = Story & {tm: Timing; vwords: (Word & {intro?: boolean})[]};

export const resolve = (story: Story): Resolved => {
  const tm = timing(story.words);
  const vwords = toVideo(story.words, tm);
  const total = totalDuration(story);
  const firstStory = vwords.findIndex((w) => !w.intro);
  let cursor = Math.max(0, firstStory);
  const shots: Shot[] = story.shots.map((s) => ({...s}));
  shots.forEach((s, k) => {
    if (k === 0 && s.scene === 'lottery') { s.start = 0; return; }
    let t = s.t !== undefined ? s.t + tm.intro : undefined;
    if (t === undefined && s.at) {
      const f = findPhrase(vwords, s.at, cursor);
      if (f) { t = f.t - 0.04; cursor = f.i + 1; }
      else console.warn('[akte] phrase introuvable :', s.at);
    }
    s.start = t ?? (shots[k - 1]?.start ?? 0) + 2.5;
  });
  // le 1er plan de l'histoire démarre pile à la fin du tirage
  if (shots[0]?.scene === 'lottery' && shots[1]) shots[1].start = Math.min(shots[1].start!, tm.intro);
  shots.forEach((s, k) => { s.end = k + 1 < shots.length ? shots[k + 1].start! : total; });
  return {...story, shots, duration: total, tm, vwords, words: vwords};
};

// instant (vidéo) d'un mot-clé à l'intérieur d'un plan ; repli = début du plan + d
export const tAt = (story: Story, shot: Shot, phrase: string | undefined, d = 0): number => {
  if (!phrase) return shot.start! + d;
  const i0 = story.words.findIndex((w) => w.s >= shot.start! - 0.1);
  const f = findPhrase(story.words, phrase, Math.max(0, i0));
  return f && f.t <= shot.end! + 0.5 ? f.t : shot.start! + d;
};
