# Storyboard « Capital décès : le dernier bulletin de salaire » (style argent).
import json
def E(k, x, y, at, **kw): return dict(k=k, x=x, y=y, at=at, **kw)
S = []
def shot(start, end, els, **kw): S.append(dict(start=start, end=end, els=els, **kw))

# 1 — HOOK : ne jette surtout pas son dernier bulletin de salaire
shot(0, 3.4, [
  E('trash', 830, 880, -0.4, w=260, openAt=0.35, fx='none'),
  E('payslip', 420, 700, -0.4, w=460, fx='none', move=[dict(at=0.3, x=760, y=640, s=0.55, dur=0.55), dict(at=1.3, x=400, y=720, s=1.0, dur=0.35)]),
  E('arrow', 600, 420, 0.45, w=220, flip=True, out=1.3),
  E('cross', 830, 820, 1.3, size=150),
  E('stamp', 540, 1220, 1.4, text='NE LE JETTE PAS !', size=70, rot=-5, fx='stamp'),
  E('rect', 400, 720, 2.5, w=500, h=640),
], bg='burst', cam=dict(z0=1.0, z1=1.07, y=760, shake=[1.32]))

# 2 — plus de 35 000 € grâce à l'assurance de son employeur
shot(3.4, 7.5, [
  E('payslip', 220, 520, 3.3, w=240),
  E('envelope', 640, 560, 3.4, w=300, mystery=True, bills=False, out=4.9),
  E('label', 640, 820, 3.76, text='RÉCUPÉRER', bg='green', size=56, fx='stamp', rot=-3, out=4.9),
  E('label', 640, 330, 4.64, text='PLUS DE', size=50),
  E('bignum', 620, 520, 4.94, to=35000, dur=0.8, size=150, circleAt=5.7),
  *[E('bill', 380 + i * 120, 820 + (i % 2) * 30, 5.1 + i * 0.12, w=200, fx='drop') for i in range(4)],
  E('building', 260, 1080, 6.3, w=230, label='EMPLOYEUR'),
  E('label', 690, 1180, 6.3, text="L'ASSURANCE DE", size=40, fx='slideR'),
  E('label', 690, 1270, 6.6, text='SON EMPLOYEUR', bg='green', size=48, fx='stamp', rot=-2),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 3 — en plus des 4 009 € de capital décès de la Sécu
shot(7.5, 10.85, [
  E('label', 540, 300, 7.54, text='EN PLUS', bg='red', size=80, fx='stamp', rot=-4),
  E('bignum', 540, 560, 7.88, to=4009, dur=0.6, size=170),
  E('label', 540, 760, 8.52, text='CAPITAL DÉCÈS', bg='navy', size=60, fx='stamp'),
  *[E('coin', 300 + i * 160, 960 - (i % 2) * 40, 8.9 + i * 0.12, size=120, fx='drop') for i in range(3)],
  E('building', 830, 1050, 9.9, w=220, label='SÉCU', color='#4F7CC0'),
  E('label', 440, 1240, 10.02, text='SÉCURITÉ SOCIALE', bg='green', size=50, fx='stamp', rot=-2),
], cam=dict(z0=1.0, z1=1.06, y=760, shake=[7.56]))

# 4 — prends le bulletin, lignes santé : incapacité, invalidité, décès
shot(10.85, 16.05, [
  E('payslip', 360, 760, 10.8, w=560, hlAt=14.1, fx='slideL'),
  E('magnifier', 560, 640, 11.74, w=200, move=[dict(at=12.3, x=430, y=700, dur=0.4), dict(at=13.4, x=380, y=800, dur=0.5)]),
  E('label', 540, 250, 12.28, text='LIGNES SANTÉ', bg='navy', size=56, fx='stamp'),
  E('label', 820, 1040, 13.38, text='3 MOTS', bg='red', size=56, fx='stamp', rot=4),
  E('label', 830, 560, 14.1, text='INCAPACITÉ', size=40, fx='slideR'),
  E('label', 830, 680, 14.98, text='INVALIDITÉ', size=40, fx='slideR'),
  E('label', 830, 800, 15.66, text='DÉCÈS', bg='red', size=48, fx='slideR'),
  E('arrow', 700, 960, 14.2, w=200, flip=True),
], cam=dict(z0=1.0, z1=1.08, y=760), tr='slide')

# 5 — son entreprise payait une assurance décès à son nom ; aucune famille ne la réclame
shot(16.05, 21.35, [
  E('check', 180, 320, 16.4, size=110),
  E('label', 540, 300, 16.5, text="S'ILS SONT LÀ…", size=56),
  E('building', 240, 760, 16.82, w=260, label='ENTREPRISE'),
  E('arrow', 470, 660, 17.2, w=180, color='green'),
  E('doc', 740, 760, 17.4, w=280, title='ASSURANCE', stamp='À SON NOM', stampAt=18.9, stampColor='green'),
  E('label', 740, 1020, 17.46, text='CHAQUE MOIS', bg='green', size=40, fx='slideR'),
  E('stamp', 540, 1230, 19.6, text='PERSONNE NE LA RÉCLAME', size=52, rot=-4, fx='stamp'),
], cam=dict(z0=1.0, z1=1.06, y=760, shake=[19.62]))

# 6 — appelle les RH, demande 2 choses
shot(21.35, 25.9, [
  E('person', 250, 980, 21.3, who='ines', pose='hold', face='neutral', h=500),
  E('phone', 330, 920, 21.38, w=120, screen='balance', text='☎', z=60),
  E('building', 780, 760, 21.68, w=280, label='RH'),
  E('label', 540, 260, 21.68, text='APPELLE LES RH', bg='navy', size=60, fx='stamp'),
  E('label', 780, 380, 23.26, text='2 CHOSES', bg='red', size=50, fx='stamp', rot=-3),
  E('pastille', 520, 1130, 24.28, n=1, size=90, bg='yellow'),
  E('label', 790, 1130, 24.28, text="NOM DE L'ASSUREUR", size=34, fx='slideR'),
  E('pastille', 520, 1260, 25.1, n=2, size=90, bg='yellow'),
  E('label', 790, 1260, 25.1, text='N° DU CONTRAT', bg='green', size=38, fx='slideR'),
], cam=dict(z0=1.0, z1=1.06, y=760), tr='slide')

# 7 — écris à l'assureur avec les 4 papiers
M = [dict(at=30.95, x=540, y=1060, s=0.2, dur=0.35)]
els = [E('doc', 260, 620, 27.48, w=220, title='ACTE DÉCÈS', move=M), E('label', 260, 820, 27.6, text='ACTE DE DÉCÈS', size=36, move=M),
       E('livret', 800, 600, 28.56, w=180, title='FAMILLE', move=M), E('label', 800, 820, 28.66, text='LIVRET DE FAMILLE', size=34, move=M),
       E('label', 300, 960, 29.44, text="PIÈCE D'IDENTITÉ", bg='navy2', size=40, fx='stamp', rot=-2, move=M),
       E('label', 800, 960, 30.58, text='RIB', bg='green', size=70, fx='stamp', rot=3, move=M),
       E('label', 540, 250, 26.48, text="ÉCRIS À L'ASSUREUR", bg='navy', size=58, fx='stamp'),
E('envelope', 540, 1150, 26.5, w=300, bills=False, fx='slideU'),
       E('building', 880, 1150, 26.9, w=160, label='ASSUREUR', color='#4F7CC0')]
shot(25.9, 30.85, els, cam=dict(z0=1.0, z1=1.06, y=760))

# 8 — l'argent va aux bénéficiaires : conjoint, puis enfants
shot(30.85, 34.05, [
  E('label', 540, 250, 31.42, text='BÉNÉFICIAIRES', bg='green', size=70, fx='stamp'),
  *[E('bill', 380 + i * 160, 440, 30.9 + i * 0.1, w=190, fx='drop') for i in range(3)],
  E('person', 250, 900, 32.7, who='jo', pose='stand', h=420),
  E('label', 250, 1180, 32.86, text='1. LE CONJOINT', size=36, fx='stamp'),
  E('person', 690, 900, 33.5, who='ines', pose='happy', h=420),
  E('person', 870, 920, 33.6, who='sami', pose='happy', h=380),
  E('label', 780, 1180, 33.66, text='2. LES ENFANTS', bg='navy', size=36, fx='stamp'),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 9 — exemple : le père d'Inès, cariste à 1 950 € brut
shot(34.05, 37.4, [
  E('label', 540, 250, 34.08, text='EXEMPLE', bg='red', size=80, fx='stamp', rot=-4),
  E('person', 270, 940, 34.5, who='papa', pose='wave', h=560),
  E('label', 270, 470, 34.72, text="PÈRE D'INÈS", size=40),
  E('label', 300, 1240, 35.2, text='CARISTE', bg='navy', size=50, fx='stamp', rot=-3),
  E('payslip', 770, 760, 35.6, w=340, brut='1 950,00', name='M. BENALI'),
  E('label', 770, 1130, 35.76, text='1 950 € BRUT / MOIS', bg='green', size=38, fx='stamp'),
], cam=dict(z0=1.0, z1=1.06, y=760), tr='slideUp')

# 10 — 150 % du salaire annuel : 35 100 €
shot(37.4, 41.45, [
  E('doc', 220, 560, 37.4, w=230, title='CONTRAT'),
  E('bignum', 650, 520, 38.08, to=150, dur=0.4, size=180, suffix=' %', color='navy', out=39.6),
  E('label', 650, 720, 39.0, text='DU SALAIRE ANNUEL', size=42, out=39.6),
  E('label', 540, 320, 39.66, text='RÉSULTAT', bg='red', size=80, fx='stamp', rot=-3),
  E('bignum', 540, 680, 40.26, to=35100, dur=0.6, size=180, circleAt=0.9 + 40.26),
  *[E('bill', 280 + i * 170, 1020 + (i % 2) * 30, 40.4 + i * 0.1, w=210, fx='drop') for i in range(4)],
], cam=dict(z0=1.0, z1=1.07, y=760, shake=[40.3]))

# 11 — maintenant les 4 009 € de la Sécu
shot(41.45, 43.85, [
  E('label', 540, 280, 41.48, text='MAINTENANT', bg='navy', size=70, fx='stamp'),
  E('bignum', 540, 600, 42.06, to=4009, dur=0.5, size=180),
  E('building', 300, 1050, 42.9, w=240, label='SÉCU', color='#4F7CC0'),
  E('label', 700, 1050, 42.98, text='SÉCURITÉ SOCIALE', bg='green', size=44, fx='slideR'),
], cam=dict(z0=1.0, z1=1.06, y=760), tr='slide')

# 12 — ameli.fr, télécharge le formulaire S3180
shot(43.85, 47.3, [
  E('monitor', 540, 700, 43.8, w=820, url='ameli.fr', typeAt=43.88, typeDur=0.5, brand='ameli', theme='#2E6DB4', title='FORMULAIRE S3180', button='TÉLÉCHARGER', clickAt=45.1, lines=2),
  E('arrow', 860, 380, 44.0, w=200, flip=True, out=45.0),
  E('label', 540, 1230, 45.84, text='S3180', bg='red', size=90, fx='stamp', rot=-4),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 13 — remplis-le, envoie-le à sa CPAM avec RIB, identité, livret
shot(47.3, 51.9, [
  E('doc', 280, 700, 47.3, w=320, title='S3180', signAt=47.4),
  E('label', 280, 300, 47.34, text='REMPLIS-LE', size=50, fx='stamp'),
  E('arrow', 520, 640, 48.0, w=160, color='green'),
  E('building', 800, 700, 48.6, w=280, label='CPAM', color='#4F7CC0'),
  E('label', 800, 300, 48.6, text='ENVOIE À SA CPAM', bg='green', size=40, fx='stamp'),
  E('label', 220, 1180, 49.64, text='RIB', bg='green', size=44, fx='slideU'),
  E('label', 540, 1180, 50.18, text="PIÈCE D'IDENTITÉ", size=34, fx='slideU'),
  E('livret', 860, 1120, 51.24, w=150, title='FAMILLE'),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 14 — attention : salarié, chômage indemnisé ou arrêt maladie, dans les 3 mois
shot(51.9, 57.05, [
  E('label', 540, 250, 51.92, text='ATTENTION', bg='red', size=90, fx='stamp', rot=-4),
  E('person', 200, 820, 53.0, who='papa', pose='stand', h=360),
  E('label', 200, 1060, 53.12, text='SALARIÉ', bg='green', size=34, fx='stamp'),
  E('person', 540, 820, 53.9, who='pote1', pose='stand', face='neutral', h=360),
  E('label', 540, 1060, 53.98, text='CHÔMAGE', size=34, fx='stamp', sub='indemnisé'),
  E('person', 880, 820, 55.05, who='pote2', pose='sad', face='sad', h=360),
  E('label', 880, 1060, 55.16, text='ARRÊT MALADIE', size=30, fx='stamp'),
  E('label', 540, 1260, 55.94, text='DANS LES 3 MOIS AVANT', bg='navy', size=44, fx='stamp', rot=-2),
], cam=dict(z0=1.0, z1=1.05, y=760, shake=[51.95]))

# 15 — 2 ans, pas un jour de plus
shot(57.05, 59.25, [
  E('hourglass', 270, 720, 57.0, w=260),
  E('bignum', 720, 640, 57.34, to=2, dur=0.25, size=210, suffix=' ANS', color='navy', plain=True),
  E('stamp', 560, 1120, 58.54, text='PAS UN JOUR DE PLUS', size=60, rot=-5, fx='stamp'),
], bg='burstRed', cam=dict(z0=1.0, z1=1.08, y=760, shake=[58.56]))

# 16 — au total plus de 39 000 € ; personne ne l'aurait appelée
shot(59.25, 63.9, [
  E('label', 540, 250, 59.52, text='AU TOTAL', bg='navy', size=70, fx='stamp'),
  E('person', 230, 980, 59.9, who='ines', pose='happy', h=480),
  E('person', 870, 1000, 60.0, who='jo', pose='happy', h=440),
  *[E('bill', 300 + i * 160, 1150, 59.7 + i * 0.12, w=180, fx='drop', out=62.4) for i in range(4)],
  E('label', 540, 430, 61.06, text='PLUS DE', size=44),
  E('bignum', 560, 600, 61.38, to=39000, dur=0.7, size=160, circleAt=62.1),
  E('phone', 560, 1000, 62.54, w=150, screen='balance', text='☎ ?'),
  E('cross', 560, 960, 63.0, size=120),
  E('label', 540, 1270, 62.6, text="PERSONNE NE L'AURAIT APPELÉE", bg='red', size=36, fx='stamp', rot=-2),
], cam=dict(z0=1.0, z1=1.06, y=760, shake=[61.5]))

# 17 — envoie cette vidéo
shot(63.9, 66.55, [
  E('label', 540, 260, 64.0, text='ENVOIE CETTE VIDÉO', bg='green', size=58, fx='stamp'),
  E('chat', 340, 820, 63.9, w=280, title='Famille', msgs=['Regarde ça 🙏', 'Merci, je savais pas'], every=0.7, fx='slideU'),
  E('share', 640, 560, 65.7, size=140),
  E('person', 780, 1050, 64.6, who='pote1', pose='sad', face='sad', h=380),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 18 — abonne-toi
shot(66.55, 67.95, [
  E('person', 540, 1010, 66.5, who='nino', pose='holdUp', h=540, fx='slideU'),
  E('sign', 540, 640, 66.56, text='ABONNE-TOI', w=540, fx='drop'),
  E('label', 540, 290, 67.0, text="D'AUTRES ASTUCES", bg='green', size=52, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.06, y=760), tr='slideUp')

HL = {'decede': 'red', 'jette': 'red', 'bulletin': 'yellow', '35000€': 'green', 'lassurance': 'yellow', 'employeur': 'yellow',
      '4009€': 'green', 'capital': 'yellow', 'deces': 'red', 'sante': 'yellow', 'trois': 'yellow', 'incapacite': 'navy',
      'invalidite': 'navy', 'reclamer': 'red', 'aucune': 'red', 'ressources': 'yellow', 'humaines': 'yellow', 'deux': 'yellow',
      'lassureur': 'yellow', 'contrat': 'yellow', 'rib': 'green', 'beneficiaires': 'green', 'conjoint': 'yellow', 'enfants': 'yellow',
      'exemple': 'red', 'cariste': 'yellow', '1950€': 'green', '150': 'yellow', 'resultat': 'red', '35100€': 'green',
      'amelifr': 'yellow', 's3180': 'red', 'cpam': 'yellow', 'attention': 'red', 'salarie': 'green', 'chomage': 'yellow',
      'maladie': 'yellow', '3': 'red', '2': 'red', 'jour': 'red', 'total': 'green', '39000€': 'green', 'personne': 'red',
      'envoielui': 'green', 'abonnetoi': 'yellow'}
sb = dict(style='argent', audio='jobs/capital-deces/voix.mp3', duration=67.95, hl=HL, shots=S, captions=[])
json.dump(sb, open('jobs/capital-deces/argent.storyboard.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), 'plans')
