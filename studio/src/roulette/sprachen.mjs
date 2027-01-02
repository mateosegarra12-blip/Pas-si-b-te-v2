// Langues du style 24h-Roulette. `lang` dans story.json, sinon dossier « -fr » = français, sinon allemand.
export const SPRACHEN = {
  de: {
    frage: 'WELCHE KRANKHEIT HEUTE?', fragen: {koerper: 'WELCHE BESONDERHEIT HEUTE?', phobie: 'WELCHE PHOBIE HEUTE?', ohne: 'WORAUF VERZICHTEST DU?'}, endFrage: 'WAS KOMMT ALS NÄCHSTES?', endTag: "SCHREIB'S IN DIE KOMMENTARE", endTagAb: 'nächsten',
    stop: 'bei', ende: 'Und worauf', t24: ['vierundzwanzig', '24'], prompt: 'Roulette, Krankheit, Arzt.',
    uhr: (h, m) => [`${h}:${m}`, 'UHR'], notruf: 'NOTRUF', nr: '112', rettung: 'RETTUNG', impfpass: 'IMPFPASS', pruefung: 'PRÜFUNG', an: 'AN', aus: 'AUS', jahre: 'JAHRE',
    rad: {icon_migraene: 'MIGRÄNE', icon_windpocken: 'WINDPOCKEN', icon_zahn: 'ZAHNSCHMERZEN', icon_niere: 'NIERENSTEIN', icon_kraetze: 'KRÄTZE', icon_laeuse: 'LÄUSE', icon_grippe: 'GRIPPE', icon_erfrierung: 'ERFRIERUNG', icon_schluckauf: 'SCHLUCKAUF', icon_druesen: 'DRÜSENFIEBER', icon_tollwut: 'TOLLWUT', icon_tetanus: 'TETANUS', icon_meningitis: 'MENINGITIS', icon_tinnitus: 'TINNITUS', icon_schlaf: 'SCHLAFPARALYSE', icon_otite: 'MITTELOHR', icon_verrue: 'WARZE', icon_angine: 'ANGINA', icon_narko: 'NARKOLEPSIE', icon_rhume: 'ERKÄLTUNG', icon_zona: 'GÜRTELROSE', icon_palu: 'MALARIA',
      icon_links: 'LINKSHÄNDER', icon_sommersprossen: 'SOMMERSPROSSEN', icon_sechs: 'SECHS FINGER', icon_herzrechts: 'HERZ RECHTS', icon_locken: 'LOCKEN', icon_augen: 'ZWEI AUGENFARBEN', icon_gruebchen: 'GRÜBCHEN',
      icon_ohnehandy: 'HANDY', icon_ohnewasser: 'WASSER', icon_ohnenase: 'GERUCH', icon_ohneschlaf: 'SCHLAF', icon_ohnesalz: 'SALZ', icon_ohnezucker: 'ZUCKER', icon_ohnesehen: 'SEHEN', icon_ohnemusik: 'MUSIK'},
  },
  fr: {
    frage: "QUELLE MALADIE AUJOURD'HUI ?", fragen: {koerper: "QUELLE PARTICULARITÉ AUJOURD'HUI ?", phobie: "QUELLE PHOBIE AUJOURD'HUI ?", ohne: 'TU VAS TE PASSER DE QUOI ?'}, endFrage: 'ET LA PROCHAINE FOIS ?', endTag: 'DIS-LE EN COMMENTAIRE', endTagAb: 'prochaine',
    stop: 'sur', ende: 'Alors tu veux', t24: ['vingtquatre', '24'], prompt: 'La roulette, maladie, médecin.',
    uhr: (h, m) => [`${h} H ${m}`, ''], notruf: 'URGENCES', nr: '15', rettung: 'SAMU', impfpass: 'VACCINS', pruefung: 'EXAMEN', an: 'ON', aus: 'OFF', jahre: 'ANS',
    rad: {icon_migraene: 'MIGRAINE', icon_windpocken: 'VARICELLE', icon_zahn: 'MAL DE DENTS', icon_niere: 'CALCUL RÉNAL', icon_kraetze: 'GALE', icon_laeuse: 'POUX', icon_grippe: 'GRIPPE', icon_erfrierung: 'ENGELURE', icon_schluckauf: 'HOQUET', icon_druesen: 'MONONUCLÉOSE', icon_tollwut: 'RAGE', icon_tetanus: 'TÉTANOS', icon_meningitis: 'MÉNINGITE', icon_tinnitus: 'ACOUPHÈNES', icon_schlaf: 'PARALYSIE', icon_otite: 'OTITE', icon_verrue: 'VERRUE', icon_angine: 'ANGINE', icon_narko: 'NARCOLEPSIE', icon_rhume: 'RHUME', icon_zona: 'ZONA', icon_palu: 'PALUDISME',
      icon_links: 'GAUCHER', icon_sommersprossen: 'TACHES DE ROUSSEUR', icon_sechs: 'SIX DOIGTS', icon_herzrechts: 'CŒUR À DROITE', icon_locken: 'BOUCLES', icon_augen: 'YEUX VAIRONS', icon_gruebchen: 'FOSSETTES',
      icon_ohnehandy: 'TÉLÉPHONE', icon_ohnewasser: 'EAU', icon_ohnenase: 'ODORAT', icon_ohneschlaf: 'SOMMEIL', icon_ohnesalz: 'SEL', icon_ohnezucker: 'SUCRE', icon_ohnesehen: 'VUE', icon_ohnemusik: 'MUSIQUE'},
  },
};
export const lang = (job, name = '') => job.lang ?? (name.endsWith('-fr') ? 'fr' : 'de');
// Textes dessinés dans les objets : langue de la vidéo en cours (fixée par Roulette.tsx avant le dessin)
export const S = {...SPRACHEN.de};
export const setLang = (l) => Object.assign(S, SPRACHEN[l] ?? SPRACHEN.de);
