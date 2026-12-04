// Contrôle réalisation du style Classe sociale :
//  - le 1er plan doit être la pyramide (hook visuel)
//  - sous-titres présents dès le premier mot (jamais masqués)
//  - rien d'écrit (texte, bandeau) sur la ligne des sous-titres (y 1470-1610)
//  - aucune période de plus de 1,2 s sans nouveauté (coupe, objet, bandeau, réaction, caméra)
const KEYW = (w) => w.k ?? !/^(le|la|les|l'|un|une|des|du|de|d'|au|aux|à|et|ou|mais|que|qui|ce|cette|ces|il|ils|elle|tu|te|ton|ta|tes|ne|n'|pas|par|pour|avec|sans|dans|en|y|se|est|a|as)$/i.test(w.w);
export function lintClasse(spec) {
  const out = [];
  if (spec.scenes[0]?.set !== 'pyramid') out.push('HOOK : le premier plan doit montrer la pyramide');
  const hidden = spec.words.filter((w) => w.cap === false);
  if (hidden.length) out.push(`SOUS-TITRES : ${hidden.length} mot(s) masqué(s), ex. « ${hidden[0].w} » à ${hidden[0].s.toFixed(2)} s — les sous-titres doivent être visibles dès le début`);
  for (const sc of spec.scenes) for (const it of sc.items ?? []) {
    const txt = ['text', 'ribbon', 'subscribe'].includes(it.type) || (it.screen && ['arrow', 'box'].includes(it.type)) || (!sc.cam && ['arrow', 'box'].includes(it.type));
    if (txt && it.y > 1470 && it.y < 1610) out.push(`SOUS-TITRES : « ${it.text ?? it.type} » (${it.at?.toFixed(2)} s) est sur la ligne des sous-titres, le monter ou le descendre`);
  }
  for (const sc of spec.scenes) for (const a of sc.actors ?? []) {
    const head = a.y - 430 * (a.s ?? 1);
    if (head > 1440 && head < 1640) out.push(`VISAGE : un personnage (${sc.t0.toFixed(2)} s) a la tête sur la ligne des sous-titres`);
  }
  const ev = [];
  for (const sc of spec.scenes) {
    ev.push(sc.t0);
    for (const it of sc.items ?? []) { ev.push(it.at); if (it.crossAt) ev.push(it.crossAt); if (it.move) ev.push(it.move[0]); }
    for (const a of sc.actors ?? []) { if (a.at) ev.push(a.at); for (const m of a.moods ?? []) ev.push(m.t); }
    for (const k of sc.cam ?? []) ev.push(k.t);
    if ((sc.actors ?? []).length) for (const w of spec.words) if (w.cap !== false && w.s >= sc.t0 + 0.25 && w.s < sc.t1 && KEYW(w)) ev.push(w.s);
  }
  ev.push(spec.duration);
  const s = [...new Set(ev.filter((x) => x !== undefined).map((x) => +x.toFixed(2)))].sort((a, b) => a - b);
  for (let i = 1; i < s.length; i++) if (s[i] - s[i - 1] > 1.2) out.push(`TROU : ${s[i - 1].toFixed(2)} → ${s[i].toFixed(2)} s sans nouveauté à l'écran`);
  return out;
}
