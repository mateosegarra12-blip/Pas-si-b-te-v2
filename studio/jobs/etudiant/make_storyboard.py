# Storyboard « Étudiant : 4 aides » (style argent). Temps = secondes de la voix (words.json).
import json
def E(k, x, y, at, **kw): return dict(k=k, x=x, y=y, at=at, **kw)
S = []
def shot(start, end, els, **kw): S.append(dict(start=start, end=end, els=els, **kw))

# 1 — HOOK : Sami portefeuille vide, compteur 0 -> 6 000 €, flèche rouge
shot(0, 3.42, [
  E('person', 290, 1020, -0.5, who='sami', pose='hold', face='sad', h=700, fx='none'),
  E('wallet', 290, 1090, -0.5, w=260, fx='none', z=20),
  E('label', 540, 270, -0.32, text='ÉTUDIANT ?', size=90),
  E('bill', 700, 1000, 1.46, w=230, move=[dict(at=1.7, x=1350, y=820, dur=0.9)], rot=-12),
  E('bill', 780, 1170, 1.62, w=200, move=[dict(at=1.85, x=1400, y=1050, dur=0.9)], rot=10),
  E('bignum', 540, 560, -0.05, to=6000, dur=2.85, size=175, circleAt=2.95),
  E('arrow', 885, 760, 1.0, w=230),
  E('label', 560, 760, 2.98, text='PAR AN', bg='red', size=60, fx='stamp', rot=-5),
], cam=dict(z0=1.0, z1=1.08, y=780))

# 2 — 4 aides, la 4e mystère
shot(3.42, 6.04, [
  E('label', 540, 270, 3.38, text='4 AIDES', bg='green', size=100),
  E('envelope', 320, 640, 3.46, n=1, w=300, fx='drop'),
  E('envelope', 760, 640, 3.58, n=2, w=300, fx='drop'),
  E('envelope', 320, 1060, 3.70, n=3, w=300, fx='drop'),
  E('envelope', 760, 1060, 3.86, n=4, w=300, fx='drop', mystery=True),
  E('rect', 760, 1060, 4.92, w=380, h=360),
  E('label', 760, 1300, 5.3, text='PERSONNE NE LA CONNAÎT', bg='red', size=40, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.02, y=800, keys=[dict(at=4.4, x=760, y=1110, z=1.35, dur=0.7)]))

# 3 — 1 : bourse du CROUS, jusqu'à 6 000 €
shot(6.04, 9.26, [
  E('pastille', 170, 290, 6.08, n=1, size=150),
  E('label', 600, 290, 6.36, text='BOURSE CROUS', bg='green', size=72),
  E('crous', 420, 650, 6.66, w=470, fx='slideU'),
  E('person', 860, 720, 7.0, who='sami', pose='point', h=400, flip=True),
  E('label', 540, 980, 7.88, text='PLUS DE', size=44),
  E('bignum', 540, 1110, 8.05, to=6000, dur=0.6, size=165, circleAt=8.75),
  E('label', 820, 1270, 8.82, text='PAR AN', bg='red', size=52, fx='stamp', rot=4),
], tr='slide', cam=dict(z0=1.0, z1=1.06, y=800))

# 4 — demande en ligne
shot(9.26, 12.5, [
  E('label', 540, 290, 9.14, text='DOSSIER SOCIAL ÉTUDIANT', size=50),
  E('monitor', 540, 820, 9.14, w=860, url='messervices.etudiant.gouv.fr', typeAt=9.9, typeDur=1.8, title='Dossier Social Étudiant', brand='Mes services étudiant', button='Faire ma demande', clickAt=12.15, checkAt=12.3),
], cam=dict(z0=1.0, z1=1.0, y=800, keys=[dict(at=9.7, x=540, y=560, z=1.22, dur=0.5), dict(at=11.7, x=540, y=820, z=1.02, dur=0.45)]))

# 5 — de janvier au 31 mai, après : en retard
shot(12.5, 16.5, [
  E('calendar', 540, 740, 12.42, w=560, month='JANVIER', head='navy', circle=None, pages=[dict(at=13.0, month='MAI', head='red', circle=31, circleAt=13.3), dict(at=13.92, month='JUIN', head='grey', circle=None)]),
  E('label', 540, 1200, 13.22, text="JUSQU'AU 31 MAI", bg='red', size=64, fx='stamp', out=13.9),
  E('stamp', 540, 760, 15.08, text='EN RETARD', size=84, rot=-12, fx='stamp'),
  E('hourglass', 230, 1180, 15.5, w=150),
  E('envelope', 800, 1180, 15.8, w=240, move=[dict(at=16.0, x=1400, dur=0.5)]),
], cam=dict(z0=1.0, z1=1.07, y=820))

# 6 — avantages boursier
shot(16.5, 21.5, [
  E('person', 260, 930, 16.45, who='sami', pose='happy', h=520),
  E('label', 260, 540, 16.82, text='BOURSIER', bg='green', size=56),
  E('label', 720, 560, 17.5, text='0 € INSCRIPTION', size=50, fx='slideR'),
  E('label', 720, 740, 18.78, text='0 € CVEC', size=50, fx='slideR'),
  E('tray', 700, 1060, 20.0, w=380, fx='drop'),
  E('coin', 880, 990, 20.9, size=160, fx='stamp'),
  E('label', 700, 1250, 20.2, text='REPAS CROUS', bg='navy', size=40),
], cam=dict(z0=1.0, z1=1.04, y=820, keys=[dict(at=19.75, x=600, y=920, z=1.1, dur=0.5)]))

# 7 — 2 : 500 € pour changer de ville
shot(21.5, 23.98, [
  E('pastille', 540, 300, 21.56, n=2, size=160),
  E('bignum', 540, 600, 21.95, to=500, dur=0.5, prefix='+', size=210, circleAt=22.9),
  E('building', 190, 1060, 22.56, w=230, fx='slideL'),
  E('building', 890, 1060, 23.3, w=230, fx='slideR', color='#3F6E5A'),
  E('person', 330, 1130, 22.4, who='sami', pose='stand', h=380, move=[dict(at=23.36, x=720, dur=0.6)]),
], tr='slide', cam=dict(z0=1.0, z1=1.06, y=820))

# 8 — lycéen boursier, hors de ton académie
shot(23.98, 26.45, [
  E('label', 540, 270, 24.02, text='LYCÉEN BOURSIER', size=64),
  E('france', 540, 820, 23.92, w=780, travelAt=24.96),
  E('label', 540, 1300, 25.44, text='HORS DE TON ACADÉMIE', bg='red', size=44, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.08, y=800))

# 9 — demande sur Parcoursup
shot(26.45, 29.7, [
  E('monitor', 540, 760, 26.38, w=900, url='parcoursup.fr', typeAt=27.0, typeDur=0.5, title="Proposition d'admission", brand='Parcoursup', theme='navy2', button="J'accepte", clickAt=28.48, checkAt=28.6),
  E('label', 540, 1250, 28.8, text='+500 € MOBILITÉ', bg='green', size=62),
  E('label', 820, 280, 29.16, text='2 MINUTES', bg='yellow', color='navy', size=56, fx='stamp', rot=4),
], cam=dict(z0=1.0, z1=1.05, y=820))

# 10 — 3 : l'APL, attention, pas rétroactive
shot(29.7, 34.15, [
  E('pastille', 170, 290, 29.74, n=3, size=150),
  E('label', 560, 290, 30.26, text="L'APL", bg='green', size=96),
  E('label', 540, 500, 30.9, text='ATTENTION', bg='red', size=84, fx='stamp', rot=-4),
  E('person', 260, 1010, 31.3, who='pote1', pose='stand', face='neutral', h=400, out=32.88, poses=[dict(at=32.38, pose='sad', face='sad')]),
  E('person', 540, 1010, 31.5, who='pote2', pose='stand', face='neutral', h=400, out=32.88, poses=[dict(at=32.38, pose='sad', face='sad')]),
  E('person', 820, 1010, 31.96, who='sami', pose='stand', face='neutral', h=400, out=32.88, poses=[dict(at=32.38, pose='sad', face='sad')]),
  E('cross', 260, 740, 32.38, size=100, out=32.88),
  E('cross', 540, 740, 32.46, size=100, out=32.88),
  E('cross', 820, 740, 32.54, size=100, out=32.88),
  E('stamp', 540, 950, 33.42, text='PAS RÉTROACTIVE', size=78, rot=-8, fx='stamp'),
], tr='slide', cam=dict(z0=1.0, z1=1.05, y=800, shake=[30.92, 33.44]))

# 11 — septembre / octobre / novembre : 2 mois perdus
shot(34.15, 38.15, [
  E('month', 220, 600, 34.6, month='SEPT.', head='green', w=270),
  E('label', 220, 810, 34.7, text='EMMÉNAGE', bg='green', size=36),
  E('month', 540, 600, 35.2, month='OCT.', w=270),
  E('month', 860, 600, 35.88, month='NOV.', w=270),
  E('label', 860, 810, 35.95, text='DEMANDE CAF', size=36),
  E('stamp', 540, 610, 36.72, text='PERDU', size=52, rot=-14, fx='stamp'),
  E('stamp', 860, 610, 36.96, text='PERDU', size=52, rot=-10, fx='stamp'),
  E('label', 540, 1020, 37.4, text="– 2 MOIS D'APL", bg='red', size=72, fx='stamp'),
  E('person', 540, 1270, 34.15, who='sami', pose='hold', face='smile', h=300, poses=[dict(at=36.8, pose='sad', face='sad')]),
], cam=dict(z0=1.0, z1=1.05, y=830, shake=[37.42]))

# 12 — caf.fr le jour où tu signes
shot(38.15, 40.33, [
  E('monitor', 400, 650, 38.08, w=680, url='caf.fr', typeAt=38.22, typeDur=0.35, title='Aide au logement', brand='caf.fr', theme='navy2', button='Faire ma demande', clickAt=39.75, checkAt=39.9),
  E('doc', 790, 1040, 39.34, w=280, title='BAIL', signAt=39.96, fx='slideR'),
  E('label', 420, 1250, 39.4, text='LE JOUR OÙ TU SIGNES', bg='green', size=46),
], cam=dict(z0=1.0, z1=1.06, y=830))

# 13 — la 4e enveloppe se retourne : Visale
shot(40.33, 43.0, [
  E('envelope', 230, 470, 40.3, n=1, w=190, check=40.4),
  E('envelope', 540, 470, 40.36, n=2, w=190, check=40.48),
  E('envelope', 850, 470, 40.42, n=3, w=190, check=40.56),
  E('envelope', 540, 950, 40.48, n=4, w=420, mystery=True, revealAt=42.5, reveal='VISALE', fx='drop'),
  E('rect', 540, 950, 41.46, w=500, h=470, out=42.45),
  E('label', 540, 1280, 42.62, text='LA 4E AIDE', size=80, fx='stamp', rot=-3),
], tr='slideUp', cam=dict(z0=1.0, z1=1.0, y=800, keys=[dict(at=41.2, x=540, y=1000, z=1.18, dur=0.8)]))

# 14 — pas de garant ? Action Logement se porte garant, gratuit, -30 ans
shot(43.0, 46.85, [
  E('label', 540, 270, 43.04, text='PAS DE GARANT ?', bg='red', size=68),
  E('building', 220, 770, 42.95, w=300, sign='À LOUER'),
  E('person', 520, 1010, 42.95, who='sami', pose='stand', face='o', h=440, poses=[dict(at=44.6, pose='happy', face='smile')]),
  E('doc', 850, 790, 43.56, w=270, title='GARANT', stamp='VISALE', stampAt=44.54, fx='slideR'),
  E('label', 850, 1040, 43.84, text='ACTION LOGEMENT', size=30),
  E('label', 330, 1290, 45.6, text='GRATUIT', bg='green', size=64, fx='stamp', rot=-4),
  E('label', 790, 1290, 46.48, text='– DE 30 ANS', size=58, fx='stamp', rot=3),
], cam=dict(z0=1.0, z1=1.05, y=820))

# 15 — visale.fr avant de signer
shot(46.85, 49.35, [
  E('monitor', 540, 700, 46.78, w=860, url='visale.fr', typeAt=47.52, typeDur=0.4, title='Mon garant gratuit', brand='Visale', theme='green', button='Obtenir mon visa', clickAt=48.2, checkAt=48.35),
  E('doc', 860, 1170, 48.44, w=230, title='BAIL', fx='slideR'),
  E('label', 400, 1250, 48.6, text='AVANT DE SIGNER', bg='red', size=52, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.06, y=820))

# 16 — Sami a fait les 4 : studio + milliers d'euros
CH = [('BOURSE', 49.38), ('MOBILITÉ', 49.56), ('VISALE', 49.72), ('APL', 49.96)]
els = [E('person', 280, 960, 49.3, who='sami', pose='happy', h=520, move=[dict(at=50.4, x=250, dur=0.4)])]
for i, (txt, t) in enumerate(CH):
    els.append(E('label', 720, 480 + i * 130, t, text=txt, size=46, fx='slideR', out=50.6))
    els.append(E('check', 930, 480 + i * 130, t + 0.1, size=80, out=50.6))
els += [
  E('studio', 720, 800, 50.9, w=440),
  E('label', 540, 290, 51.6, text="PLUSIEURS MILLIERS D'€", bg='green', size=54),
  E('bill', 600, 1180, 51.6, w=200, fx='drop', rot=-10),
  E('bill', 820, 1220, 51.75, w=200, fx='drop', rot=8),
  E('bill', 700, 1290, 51.9, w=200, fx='drop', rot=-4),
  E('bill', 920, 1120, 52.05, w=180, fx='drop', rot=14),
]
shot(49.35, 53.2, els, tr='slide', cam=dict(z0=1.0, z1=1.05, y=820))

# 17 — ses potes cherchent encore un garant
shot(53.2, 55.0, [
  E('label', 540, 270, 53.24, text='SES POTES', size=64),
  E('building', 540, 690, 53.15, w=340, sign='À LOUER'),
  E('person', 330, 1030, 53.32, who='pote1', pose='sad', h=420),
  E('person', 750, 1030, 53.45, who='pote2', pose='sad', h=420),
  E('label', 540, 1300, 54.66, text='GARANT ?', bg='red', size=70, fx='stamp', rot=-4),
], cam=dict(z0=1.0, z1=1.07, y=820))

# 18 — envoie cette vidéo
shot(55.0, 56.8, [
  E('label', 540, 270, 55.02, text='ENVOIE CETTE VIDÉO', bg='green', size=60),
  E('phone', 400, 800, 54.95, w=290, fx='slideU'),
  E('share', 690, 600, 55.4, size=150),
  E('person', 820, 1010, 55.92, who='pote2', pose='wave', h=400),
  E('label', 820, 1300, 56.2, text='RENTRE EN FAC', bg='yellow', color='navy', size=42),
], cam=dict(z0=1.0, z1=1.05, y=820))

# 19 — abonne-toi
shot(56.8, 59.6, [
  E('person', 540, 1060, 56.75, who='nino', pose='holdUp', h=540, fx='slideU'),
  E('sign', 540, 690, 56.9, text='ABONNE-TOI', w=540, fx='drop'),
  E('envelope', 190, 1230, 57.54, w=220, mystery=True),
  E('label', 540, 300, 58.26, text='PERSONNE NE TE LA DIRA', bg='red', size=46, fx='stamp', rot=-3),
], tr='slideUp', cam=dict(z0=1.0, z1=1.06, y=820))

HL = {'etudiant': 'yellow', '6000€': 'green', 'quatrieme': 'yellow', 'personne': 'red', 'bourse': 'yellow', 'crous': 'yellow',
      'janvier': 'navy', '31': 'red', 'mai': 'red', 'retard': 'red', 'argent': 'green', 'boursier': 'yellow', 'zero': 'green',
      'cvec': 'yellow', '1€': 'green', '500€': 'green', 'ville': 'yellow', 'academie': 'yellow', 'parcoursup': 'yellow',
      'lapl': 'yellow', 'avoir': 'red', 'retroactive': 'red', 'perdre': 'red', 'mois': 'red', 'dapl': 'red', 'caffr': 'navy',
      'signes': 'yellow', 'visale': 'green', 'garant': 'yellow', 'gratuitement': 'green', '30': 'yellow', 'studio': 'green',
      'milliers': 'green', 'envoie': 'green', 'abonnetoi': 'yellow', 'minutes': 'yellow'}
sb = dict(style='argent', audio='jobs/etudiant/voix.mp3', duration=59.6, hl=HL, shots=S, captions=[])
json.dump(sb, open('jobs/etudiant/argent.storyboard.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), 'plans')
