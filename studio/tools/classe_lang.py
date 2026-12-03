# Mots « outils » par langue : affichés en BLANC dans les sous-titres ; les autres en JAUNE.
import re
STOP = {
 'fr': ("le la les l' un une des du de d' au aux à a et ou mais donc or ni car que qu' qui quoi dont où "
        "ce cet cette ces c' ça cela ceci il ils elle elles on je j' tu nous vous me m' te t' se s' lui leur leurs "
        "son sa ses mon ma mes ton ta tes notre nos votre vos y en ne n' pas plus moins très trop tout tous toute toutes "
        "est sont été être a ont avait avaient sera fait faire peut par pour avec sans sous sur dans entre vers chez comme "
        "si quand alors aussi même encore déjà soit environ beaucoup parfois souvent toujours bien peu parce puis ensuite là ici"),
 'de': ("der die das den dem des ein eine einen einem einer eines und oder aber doch denn sondern dass ob wenn als wie "
        "ich du er sie es wir ihr man mich dich sich uns euch mir dir ihm ihn ihnen mein meine dein deine sein seine ihr ihre "
        "unser unsere euer eure nicht kein keine keinen noch schon auch nur sehr so zu zum zur im in am an auf aus bei mit "
        "nach von vor für über unter um durch gegen ohne bis ist sind war waren bin bist sein hat haben hatte hatten wird "
        "werden wurde kann können muss müssen soll sollte würde dann da hier dort was wer wo wie dieser diese dieses jeder jede "
        "jedes alle alles viel mehr weniger immer oft manchmal sogar wieder etwa ja nein"),
}
STOP = {k: set(v.split()) for k, v in STOP.items()}
def keyword(raw, lang='fr'):
    w = re.sub(r"[.,!?;:«»\"…„“”]", '', raw.lower()).strip()
    if not w: return False
    if re.search(r'\d', w): return True
    if w in STOP.get(lang, set()): return False
    if lang == 'fr' and re.match(r"^(n|c|qu|j|m|t|s)'", w) and len(w) <= 6: return False
    return True
