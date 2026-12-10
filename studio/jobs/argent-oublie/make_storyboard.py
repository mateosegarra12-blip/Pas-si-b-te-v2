# Storyboard « De l'argent à ton nom qui dort » (style argent). Temps = secondes de la voix.
import json
def E(k, x, y, at, **kw): return dict(k=k, x=x, y=y, at=at, **kw)
S = []
def shot(start, end, els, **kw): S.append(dict(start=start, end=end, els=els, **kw))
BILLS = lambda t0, cx, cy, n=5, spread=300, up=-260: [E('bill', cx, cy, t0 + i * 0.07, w=170, rot=(-18 + i * 9), fx='pop', move=[dict(at=t0 + i * 0.07, x=cx + (i - n // 2) * spread / n * 2, y=cy + up - (i % 2) * 90, dur=0.45)]) for i in range(n)]

# 1 — HOOK : tirelire « TON NOM » qui dort, flèche rouge
shot(0, 3.85, [
  E('label', 540, 250, -0.3, text="DE L'ARGENT À TON NOM ?", size=58),
  E('piggy', 540, 760, -0.4, w=640, tag='TON NOM', fx='none'),
  E('arrow', 870, 1020, 0.95, w=230),
  E('label', 540, 1200, 1.56, text='QUI DORT…', bg='navy2', size=54, fx='stamp', rot=-3),
  E('phone', 900, 560, 2.58, w=200, screen='balance', text='0 alerte', fx='slideR'),
  E('stamp', 900, 600, 3.3, text='PERSONNE', size=34, rot=-12, fx='stamp'),
], cam=dict(z0=1.0, z1=1.08, y=740, shake=[3.32]))

# 2 — tape ton nom : l'argent sort de l'écran
shot(3.85, 6.75, [
  E('label', 540, 230, 3.9, text='TAPE TON NOM', bg='green', size=70, z=99),
  E('monitor', 540, 740, 3.8, w=860, url='site officiel', title='Recherche', field='TON NOM', fieldAt=4.12, fieldDur=0.45, button='Rechercher', clickAt=5.08, brand=''),
  E('arrow', 900, 900, 4.3, w=200),
  *BILLS(5.28, 540, 760, n=5, spread=520, up=-180),
  E('label', 540, 1250, 6.12, text="IL EST À TOI", bg='green', size=72, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.06, y=740))

# 3 — sinon l'État le garde
shot(6.75, 9.8, [
  E('building', 800, 760, 6.7, w=360, label='ÉTAT', color='#2B3F66'),
  E('person', 250, 980, 6.7, who='sami', pose='stand', face='o', h=420, poses=[dict(at=7.9, pose='sad', face='sad')]),
  E('bill', 300, 640, 6.78, w=190, move=[dict(at=7.2, x=760, y=820, s=0.4, dur=0.7)]),
  E('bill', 360, 720, 6.9, w=190, move=[dict(at=7.35, x=780, y=840, s=0.4, dur=0.7)], rot=10),
  E('bill', 240, 760, 7.0, w=190, move=[dict(at=7.5, x=800, y=860, s=0.4, dur=0.7)], rot=-8),
  E('label', 540, 1270, 7.9, text="L'ÉTAT LE GARDE", bg='red', size=70, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.06, y=760, shake=[7.92]))

# 4 — reste jusqu'au bout : le 2e site, mystère
shot(9.8, 12.1, [
  E('label', 540, 230, 9.75, text="RESTE JUSQU'AU BOUT", size=56),
  E('pastille', 290, 520, 9.86, n=1, size=110),
  E('monitor', 290, 760, 9.86, w=420, url='site n°1', title='Recherche', lines=2),
  E('pastille', 790, 520, 9.94, n=2, size=110),
  E('envelope', 790, 790, 10.0, w=340, mystery=True, fx='drop', bills=False),
  E('rect', 790, 790, 10.74, w=400, h=360),
  E('label', 620, 1220, 10.92, text='PRESQUE PERSONNE NE LE CONNAÎT', bg='red', size=32, fx='stamp', rot=-2),
], cam=dict(z0=1.0, z1=1.0, y=760, keys=[dict(at=10.6, x=620, y=800, z=1.1, dur=0.6)]))

# 5 — des milliards dorment au nom de Français qui ne le savent pas
shot(12.1, 15.8, [
  E('label', 540, 230, 12.16, text="AUJOURD'HUI", size=50),
  E('label', 540, 440, 12.84, text="DES MILLIARDS D'€", bg='green', size=74, fx='stamp', rot=-3),
  *[E('bill', 300 + (i % 4) * 160, 700 + (i // 4) * 70, 12.84 + i * 0.05, w=180, fx='drop', rot=(-12 + (i * 7) % 24)) for i in range(8)],
  E('zzz', 860, 620, 13.66, size=150),
  E('person', 220, 1130, 14.3, who='pote1', pose='stand', face='neutral', h=330),
  E('person', 420, 1130, 14.4, who='ines', pose='stand', face='neutral', h=330),
  E('person', 640, 1130, 14.5, who='jo', pose='stand', face='neutral', h=330),
  E('person', 860, 1130, 14.6, who='pote2', pose='stand', face='neutral', h=330),
  E('label', 540, 1330, 15.0, text='ILS NE LE SAVENT PAS', bg='red', size=40, fx='stamp'),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 6 — exemples : livret de naissance, vieux compte, épargne d'un ancien boulot
shot(15.8, 21.5, [
  E('livret', 230, 420, 15.96, w=170, title='LIVRET', fx='drop'),
  E('person', 400, 470, 16.3, who='jo', pose='hold', h=280),
  E('label', 720, 420, 16.4, text='OUVERT À TA NAISSANCE', size=34),
  E('box', 230, 790, 17.98, w=220, fx='drop'),
  E('label', 680, 790, 18.38, text='VIEUX COMPTE OUBLIÉ', size=38, fx='slideR'),
  E('doc', 230, 1140, 20.08, w=170, title='ÉPARGNE', fx='drop'),
  E('label', 680, 1140, 20.2, text="ÉPARGNE D'UN ANCIEN JOB", size=36, fx='slideR'),
], cam=dict(z0=1.0, z1=1.0, y=760, keys=[dict(at=15.9, y=520, z=1.15, dur=0.4), dict(at=17.95, y=790, z=1.15, dur=0.45), dict(at=20.05, y=1060, z=1.15, dur=0.45), dict(at=20.9, y=780, z=1.0, dur=0.5)]))

# 7 — 10 ans sans bouger : la banque l'envoie à la Caisse des dépôts, il attend
shot(21.5, 27.84, [
  E('building', 240, 760, 21.5, w=300, label='BANQUE'),
  E('bignum', 540, 300, 22.5, to=10, dur=0.5, suffix=' ANS', size=130, color='navy', plain=True),
  E('label', 540, 430, 22.3, text='SANS BOUGER', bg='navy2', size=40),
  E('building', 840, 760, 24.9, w=300, label='CAISSE DES DÉPÔTS', color='#3F6E5A', fx='slideR'),
  E('envelope', 300, 880, 24.46, w=180, move=[dict(at=24.56, x=760, y=880, dur=0.8)]),
  E('hourglass', 840, 1220, 26.06, w=120),
  E('zzz', 960, 560, 26.4, size=120),
  E('label', 450, 1230, 26.5, text='IL ATTEND…', size=52, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 8 — le site : ciclade.caissedesdepots.fr
shot(27.84, 30.4, [
  E('label', 540, 230, 27.9, text='LE SITE', bg='green', size=70),
  E('monitor', 540, 760, 27.78, w=900, url='ciclade.caissedesdepots.fr', typeAt=28.58, typeDur=1.4, title='Ciclade', brand='Caisse des Dépôts', lines=3),
], cam=dict(z0=1.0, z1=1.0, y=760, keys=[dict(at=28.4, x=540, y=520, z=1.3, dur=0.5)]))

# 9 — ton nom, ta date de naissance, 2 minutes, gratuit, officiel
shot(30.4, 35.3, [
  E('monitor', 540, 680, 30.35, w=860, url='ciclade.caissedesdepots.fr', title='Rechercher mes avoirs', brand='Caisse des Dépôts', field='TON NOM · 12/03/1975', fieldAt=30.86, fieldDur=1.2, button='Rechercher', clickAt=32.9, checkAt=33.1),
  E('label', 200, 1170, 32.66, text='2 MIN', bg='yellow', color='navy', size=54, fx='stamp', rot=-5),
  E('label', 540, 1210, 33.82, text='GRATUIT', bg='green', size=60, fx='stamp', rot=3),
  E('label', 880, 1170, 34.6, text='OFFICIEL', size=52, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.07, y=760))

# 10 — attention : 20 ans de plus
shot(35.3, 38.5, [
  E('label', 540, 330, 35.4, text='ATTENTION', bg='red', size=96, fx='stamp', rot=-4),
  E('envelope', 300, 820, 36.22, w=280),
  E('hourglass', 760, 820, 36.4, w=180),
  E('bignum', 540, 1180, 37.66, to=20, dur=0.35, prefix='+', suffix=' ANS', size=130, color='red'),
], cam=dict(z0=1.0, z1=1.07, y=760, shake=[35.46]), tr='slide')

# 11 — l'argent part définitivement à l'État, personne ne viendra
shot(38.5, 41.85, [
  E('building', 800, 740, 38.45, w=360, label='ÉTAT', color='#2B3F66'),
  *[E('bill', 220 + i * 40, 640 + i * 60, 38.5 + i * 0.05, w=180, rot=-10 + i * 8, move=[dict(at=38.84 + i * 0.1, x=780, y=820, s=0.35, dur=0.6)]) for i in range(4)],
  E('stamp', 540, 640, 39.94, text='PERDU', size=110, rot=-12, fx='stamp'),
  E('person', 240, 1080, 40.3, who='sami', pose='sad', h=380),
  E('label', 640, 1260, 40.44, text='PERSONNE NE VIENDRA', bg='red', size=44, fx='stamp', rot=-2),
], cam=dict(z0=1.0, z1=1.06, y=760, shake=[39.96]))

# 12 — le 2e site : un proche décédé, une assurance vie ?
shot(41.85, 46.35, [
  E('pastille', 200, 260, 41.9, n=2, size=130),
  E('label', 600, 260, 42.46, text='LE 2E SITE', bg='green', size=70),
  E('envelope', 760, 650, 42.52, w=300, mystery=True, bills=False, fx='drop'),
  E('person', 280, 900, 43.48, who='ines', pose='sad', h=440),
  E('doc', 760, 1060, 45.3, w=220, title='ASSURANCE VIE', fx='slideR'),
  E('label', 760, 1270, 45.86, text='À TON NOM ?', bg='red', size=50, fx='stamp', rot=3),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 13 — demande gratuite à l'Agira, ils interrogent les assureurs
shot(46.35, 49.9, [
  E('envelope', 540, 520, 46.3, w=380, mystery=True, bills=False, revealAt=47.6, reveal='AGIRA'),
  E('label', 540, 250, 46.96, text='DEMANDE GRATUITE', bg='green', size=58, fx='stamp'),
  E('building', 220, 1050, 48.36, w=200, label='ASSUREUR', color='#3F6E5A'),
  E('building', 540, 1050, 48.46, w=200, label='ASSUREUR', color='#4F7CC0'),
  E('building', 860, 1050, 48.56, w=200, label='ASSUREUR', color='#7C5A8A'),
  E('magnifier', 160, 1000, 48.9, w=170, move=[dict(at=48.95, x=900, dur=0.9)]),
], cam=dict(z0=1.0, z1=1.05, y=760))

# 14 — si un contrat existe, l'assureur doit te contacter
shot(49.9, 52.5, [
  E('doc', 380, 700, 49.9, w=300, title='CONTRAT', stamp='TROUVÉ', stampAt=50.3, stampColor='green'),
  E('phone', 790, 760, 51.1, w=240, screen='balance', text='Assureur', fx='slideR'),
  E('label', 540, 1240, 51.52, text='IL DOIT TE CONTACTER', bg='green', size=50, fx='stamp', rot=-2),
], cam=dict(z0=1.0, z1=1.07, y=760))

# 15 — Mamie Jo : livret oublié depuis 1998
shot(52.5, 57.85, [
  E('person', 260, 980, 52.5, who='jo', pose='stand', h=480, poses=[dict(at=55.6, pose='happy')]),
  E('label', 260, 620, 52.62, text='MAMIE JO', bg='navy2', size=44),
  E('monitor', 740, 700, 52.9, w=560, url='ciclade.caissedesdepots.fr', title='Recherche', field='JO', fieldAt=53.04, fieldDur=0.3, button='Rechercher', clickAt=54.6),
  E('label', 740, 300, 54.84, text='RÉSULTAT', size=60, fx='stamp'),
  E('livret', 740, 760, 55.38, w=260, title='LIVRET', year='1998', fx='pop', z=50),
  *BILLS(55.72, 740, 760, n=5, spread=360, up=-380),
  E('stamp', 740, 1180, 56.52, text='OUBLIÉ DEPUIS 1998', size=44, rot=-6, fx='stamp'),
], cam=dict(z0=1.0, z1=1.06, y=760), tr='slide')

# 16 — fais le test : toi, tes parents, tes grands-parents
shot(57.85, 62.95, [
  E('label', 540, 250, 57.94, text='FAIS LE TEST', bg='green', size=78),
  E('person', 200, 900, 59.34, who='sami', pose='wave', h=380),
  E('label', 200, 1140, 59.44, text='TOI', size=40),
  E('person', 450, 900, 60.6, who='pote1', pose='stand', h=400),
  E('person', 650, 900, 60.7, who='ines', pose='stand', h=380),
  E('label', 550, 1140, 60.6, text='TES PARENTS', size=40),
  E('person', 880, 920, 61.16, who='jo', pose='stand', h=360),
  E('label', 880, 1140, 61.2, text='GRANDS-PARENTS', size=34),
  E('piggy', 880, 560, 62.14, w=260, fx='pop'),
  E('arrow', 700, 520, 62.3, w=160, flip=True),
], cam=dict(z0=1.0, z1=1.07, y=760))

# 17 — envoie dans le groupe de la famille
shot(62.95, 64.85, [
  E('label', 540, 230, 63.08, text='ENVOIE CETTE VIDÉO', bg='green', size=58),
  E('chat', 420, 800, 62.9, w=300, title='Famille', msgs=['Regarde ça 👀', 'Je vérifie !', 'Merci !!'], every=0.45, fx='slideU'),
  E('share', 800, 620, 63.52, size=150),
  E('label', 800, 1060, 64.04, text='GROUPE FAMILLE', bg='yellow', color='navy', size=40, fx='stamp'),
], cam=dict(z0=1.0, z1=1.05, y=760))

# 18 — abonne-toi
shot(64.85, 67.85, [
  E('person', 540, 1000, 64.8, who='nino', pose='holdUp', h=540, fx='slideU'),
  E('sign', 540, 630, 64.98, text='ABONNE-TOI', w=540, fx='drop'),
  E('envelope', 180, 1180, 65.7, w=200, mystery=True, bills=False),
  E('label', 540, 260, 66.6, text='PERSONNE NE TE LA DIRA', bg='red', size=46, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.06, y=760), tr='slideUp')

HL = {'largent': 'green', 'nom': 'yellow', 'dort': 'navy', 'personne': 'red', 'tape': 'yellow', 'toi': 'green', 'letat': 'red',
      'garde': 'red', 'deuxieme': 'yellow', 'milliards': 'green', 'livret': 'yellow', 'compte': 'yellow', 'lepargne': 'yellow',
      '10': 'navy', 'caisse': 'navy', 'reclame': 'yellow', 'cicladecaissedesdepotsfr': 'navy', 'gratuit': 'green', 'gratuite': 'green',
      'officiel': 'navy', 'attention': 'red', '20': 'red', 'definitivement': 'red', 'assurance': 'yellow', 'lagira': 'green',
      'contacter': 'green', '1998': 'yellow', 'test': 'green', 'grandsparents': 'yellow', 'famille': 'green', 'abonnetoi': 'yellow',
      'minutes': 'yellow', 'curiosite': 'yellow'}
sb = dict(style='argent', audio='jobs/argent-oublie/voix.mp3', duration=67.85, hl=HL, shots=S, captions=[])
json.dump(sb, open('jobs/argent-oublie/argent.storyboard.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), 'plans')
