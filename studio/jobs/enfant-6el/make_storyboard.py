# Storyboard « Enfant majeur logé : la case 6EL sur 3 ans » (style argent).
import json
def E(k, x, y, at, **kw): return dict(k=k, x=x, y=y, at=at, **kw)
S = []
def shot(start, end, els, **kw): S.append(dict(start=start, end=end, els=els, **kw))

# 1 — HOOK : ton fils de 23 ans dort encore dans sa chambre d'ado
shot(0, 3.3, [
  E('bed', 540, 760, -0.4, w=760, fx='none'),
  E('zzz', 760, 520, -0.2, size=90, fx='none'),
  E('arrow', 240, 470, 0.35, w=220),
  E('label', 300, 380, 0.98, text='23 ANS', bg='red', size=80, fx='stamp', rot=-5),
  E('label', 540, 1150, 2.54, text="SA CHAMBRE D'ADO", bg='navy', size=60, fx='stamp', rot=2),
], bg='burst', cam=dict(z0=1.0, z1=1.08, y=760))

# 2 — pour les impôts, cette chambre vaut 3 968 € par an
shot(3.3, 6.3, [
  E('building', 220, 560, 3.36, w=230, label='IMPÔTS'),
  E('bed', 760, 520, 3.9, w=380),
  E('label', 760, 300, 4.0, text='CETTE CHAMBRE', size=44),
  E('bignum', 540, 900, 4.5, to=3968, dur=0.9, size=190, circleAt=5.5),
  E('label', 540, 1140, 5.88, text='PAR AN', bg='green', size=60, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 3 — jusqu'au 31 décembre pour les réclamer
shot(6.3, 8.4, [
  E('calendar', 540, 700, 6.3, w=560, month='DÉCEMBRE', head='red', circle=31, circleAt=6.95),
  E('hourglass', 880, 520, 6.6, w=130),
  E('stamp', 540, 1190, 7.96, text='RÉCLAME-LES', size=70, rot=-5, fx='stamp'),
], cam=dict(z0=1.0, z1=1.07, y=760, shake=[7.98]))

# 4 — il cherche du travail, tu le loges, tu le nourris… et tu ne mets rien
shot(8.4, 12.7, [
  E('person', 220, 1000, 8.42, who='sami', pose='hold', face='neutral', h=470),
  E('phone', 290, 950, 8.5, w=110, screen='balance', text='JOBS', z=60),
  E('label', 300, 470, 8.56, text='CHERCHE DU TRAVAIL', size=36, fx='slideL'),
  E('studio', 720, 560, 9.74, w=280),
  E('label', 720, 330, 9.74, text='TU LE LOGES', bg='green', size=42, fx='stamp'),
  E('tray', 720, 900, 10.48, w=280),
  E('label', 720, 1060, 10.48, text='TU LE NOURRIS', bg='green', size=42, fx='stamp'),
  E('doc', 520, 760, 11.3, w=240, title='DÉCLARATION', z=80),
  E('stamp', 520, 800, 12.2, text='RIEN', size=80, rot=-10, fx='stamp', z=90),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 5 — ERREUR : loger et nourrir un enfant majeur = pension alimentaire
shot(12.7, 17.1, [
  E('label', 540, 300, 12.74, text='ERREUR', bg='red', size=130, fx='stamp', rot=-5),
  E('building', 540, 760, 13.2, w=260, label='IMPÔTS', out=14.7),
  E('label', 540, 1080, 13.34, text='POUR LES IMPÔTS', bg='navy2', size=48, fx='stamp', out=14.7),
  E('studio', 220, 700, 13.9, w=220),
  E('tray', 220, 960, 14.3, w=220),
  E('person', 520, 860, 14.78, who='sami', pose='stand', h=420),
  E('label', 520, 1140, 14.94, text='ENFANT MAJEUR', size=36),
  E('label', 820, 700, 15.6, text='=', size=110, bg='navy'),
  E('envelope', 850, 920, 16.0, w=260),
  E('label', 600, 1260, 16.2, text='PENSION ALIMENTAIRE', bg='green', size=52, fx='stamp', rot=-2),
], cam=dict(z0=1.0, z1=1.06, y=760, shake=[12.76]))

# 6 — ça se déduit ; sans facture ni justificatif ; montant forfaitaire chaque année
shot(17.1, 23.2, [
  E('label', 540, 260, 17.34, text='ÇA SE DÉDUIT', bg='green', size=80, fx='stamp', rot=-3),
  E('label', 540, 400, 18.58, text='DE TES REVENUS', size=44),
  E('doc', 250, 720, 19.26, w=220, title='FACTURE'),
  E('cross', 250, 720, 19.5, size=130),
  E('doc', 540, 720, 20.06, w=220, title='JUSTIF.'),
  E('cross', 540, 720, 20.3, size=130),
  E('stamp', 850, 720, 21.42, text='FORFAIT', color='green', size=60, rot=-8, fx='stamp'),
  E('label', 540, 1160, 21.66, text='MONTANT FORFAITAIRE', bg='navy', size=46, fx='stamp'),
  E('label', 540, 1280, 22.64, text='FIXÉ CHAQUE ANNÉE', bg='green', size=40, fx='slideU'),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 7 — le meilleur ? 3 ans en arrière
shot(23.2, 25.35, [
  E('label', 540, 300, 23.3, text='LE MEILLEUR ?', bg='red', size=90, fx='stamp', rot=-4),
  E('bignum', 540, 680, 24.3, to=3, dur=0.2, size=280, suffix=' ANS', color='navy', plain=True),
  E('label', 540, 980, 24.9, text='EN ARRIÈRE', bg='green', size=70, fx='stamp'),
  E('arrow', 860, 800, 24.6, w=200, flip=True),
], bg='burst', cam=dict(z0=1.0, z1=1.08, y=760), tr='slideUp')

# 8 — 3 968 € (2023), 4 039 € (2024), 4 075 € (2025)
ROWS = [(2023, 3968, 25.42, 26.82), (2024, 4039, 28.02, 28.9), (2025, 4075, 29.66, 30.98)]
els = []
for i, (y, v, tv, ty) in enumerate(ROWS):
    yy = 400 + i * 330
    els += [E('month', 220, yy, ty - 0.1, w=240, month=str(y), head='navy'),
            E('bignum', 680, yy, tv, to=v, dur=0.5, size=140)]
shot(25.35, 31.7, els, cam=dict(z0=1.0, z1=1.05, y=760))

# 9 — au total plus de 12 000 € de revenus en moins
shot(31.7, 34.15, [
  E('label', 540, 290, 31.78, text='AU TOTAL', bg='navy', size=80, fx='stamp'),
  E('label', 540, 450, 32.34, text='PLUS DE', size=44),
  E('bignum', 540, 640, 32.6, to=12000, dur=0.6, size=190, circleAt=33.3),
  E('label', 540, 900, 33.44, text='DE REVENUS EN MOINS', bg='green', size=52, fx='stamp', rot=-2),
  E('building', 540, 1180, 33.0, w=160, label='IMPÔTS'),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 10 — tranche à 30 % : plus de 3 600 € qui reviennent sur ton compte
shot(34.15, 38.0, [
  E('label', 300, 300, 34.38, text='TRANCHE À', size=44),
  E('bignum', 700, 300, 34.7, to=30, dur=0.3, size=150, suffix=' %', color='navy'),
  E('bignum', 540, 620, 35.92, to=3600, dur=0.7, size=170, circleAt=36.7),
  E('phone', 330, 1020, 37.0, w=180, screen='balance', text='+3 600 €', fx='slideU'),
  E('person', 720, 1020, 37.1, who='jo', pose='happy', h=420),
  E('label', 540, 1290, 37.04, text='SUR TON COMPTE', bg='green', size=48, fx='stamp'),
], cam=dict(z0=1.0, z1=1.06, y=760, shake=[36.0]))

# 11 — deux conditions
shot(38.0, 42.4, [
  E('label', 540, 270, 38.06, text='2 CONDITIONS', bg='red', size=80, fx='stamp', rot=-3),
  E('pastille', 140, 520, 38.72, n=1, size=110, bg='yellow'),
  E('label', 580, 480, 39.32, text='PAS RATTACHÉ', size=50, fx='slideR'),
  E('label', 580, 580, 39.92, text='À TON FOYER FISCAL', bg='navy2', size=38, fx='slideR'),
  E('pastille', 140, 860, 40.38, n=2, size=110, bg='yellow'),
  E('label', 580, 820, 40.96, text='NE GAGNE PAS ASSEZ', size=46, fx='slideR'),
  E('label', 580, 920, 41.58, text='POUR VIVRE SEUL', bg='navy2', size=38, fx='slideR'),
  E('person', 540, 1230, 39.0, who='sami', pose='stand', face='neutral', h=300, out=999),
], cam=dict(z0=1.0, z1=1.05, y=760), tr='slide')

# 12 — attention à 2023 : avant le 31 décembre 2026, après c'est perdu
shot(42.4, 48.95, [
  E('label', 540, 250, 42.48, text='ATTENTION', bg='red', size=90, fx='stamp', rot=-4),
  E('month', 230, 560, 43.0, w=260, month='2023', head='red'),
  E('label', 230, 760, 43.86, text='RÉCLAMATION', size=34),
  E('calendar', 720, 640, 44.7, w=440, month='DÉC. 2026', head='red', circle=31, circleAt=45.5),
  E('hourglass', 220, 1020, 44.5, w=150),
  E('stamp', 620, 1160, 48.1, text='PERDUE POUR DE BON', size=54, rot=-5, fx='stamp'),
  E('cross', 230, 560, 48.12, size=150),
], cam=dict(z0=1.0, z1=1.06, y=760, shake=[48.14]))

# 13 — comment faire ? impots.gouv.fr, messagerie sécurisée
shot(48.95, 52.5, [
  E('label', 540, 250, 48.98, text='COMMENT FAIRE ?', bg='green', size=70, fx='stamp'),
  E('monitor', 540, 780, 49.3, w=840, url='impots.gouv.fr', typeAt=49.6, typeDur=0.8, brand='impots.gouv', theme='navy2', title='MESSAGERIE SÉCURISÉE', button='ÉCRIRE', clickAt=52.0, lines=2),
  E('arrow', 860, 480, 49.7, w=180, flip=True, out=51.0),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 14 — réclamation revenus 2023, déduire 3 968 € en case 6EL
shot(52.5, 59.1, [
  E('label', 540, 250, 52.6, text='RÉCLAMATION', bg='navy', size=70, fx='stamp'),
  E('month', 880, 420, 53.8, w=180, month='2023', head='navy'),
  E('monitor', 500, 760, 52.7, w=760, url='impots.gouv.fr', brand='impots.gouv', theme='navy2', title='REVENUS 2023', field='Pension alimentaire : 3 968 €', fieldAt=55.5, fieldDur=1.2, checkAt=57.4),
  E('label', 540, 1150, 58.0, text='CASE', size=50),
  E('label', 540, 1270, 58.48, text='6EL', bg='red', size=110, fx='stamp', rot=-4),
  E('rect', 540, 1260, 58.6, w=340, h=200),
], cam=dict(z0=1.0, z1=1.06, y=760, shake=[58.5]))

# 15 — puis la même chose pour 2024 et 2025
shot(59.1, 62.85, [
  E('label', 540, 270, 59.16, text='PUIS REFAIS', bg='green', size=70, fx='stamp'),
  E('label', 540, 400, 60.6, text='LA MÊME CHOSE', size=48),
  E('doc', 300, 820, 61.2, w=260, title='2024', stamp='6EL', stampAt=61.5, stampColor='green'),
  E('doc', 780, 820, 62.1, w=260, title='2025', stamp='6EL', stampAt=62.4, stampColor='green'),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 16 — un détail : ton fils déclare la pension reçue
shot(62.85, 66.4, [
  E('label', 540, 260, 62.9, text='UN DÉTAIL', bg='navy', size=70, fx='stamp'),
  E('person', 260, 980, 64.1, who='sami', pose='hold', h=500),
  E('doc', 700, 760, 64.7, w=280, title='SA DÉCLARATION', signAt=65.2),
  E('label', 700, 1180, 65.68, text='PENSION REÇUE', bg='green', size=52, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 17 — les impôts te relancent… quand ils te doivent : silence
shot(66.4, 69.8, [
  E('building', 280, 760, 66.4, w=280, label='IMPÔTS'),
  E('envelope', 700, 560, 66.9, w=260, bills=False),
  E('label', 700, 760, 66.9, text='RELANCE !', bg='red', size=50, fx='stamp', rot=4),
  E('label', 700, 880, 67.6, text='TU LEUR DOIS', size=36),
  E('zzz', 380, 520, 68.7, size=110),
  E('stamp', 540, 1200, 69.4, text='SILENCE…', color='navy', size=80, rot=-4, fx='stamp'),
], cam=dict(z0=1.0, z1=1.06, y=760, shake=[66.95]))

# 18 — envoie cette vidéo
shot(69.8, 72.55, [
  E('label', 540, 260, 69.86, text='ENVOIE CETTE VIDÉO', bg='green', size=58, fx='stamp'),
  E('chat', 340, 820, 69.8, w=280, title='Parents', msgs=['Regarde ça 😮', 'Je fais la demande !'], every=0.7, fx='slideU'),
  E('share', 640, 560, 70.4, size=140),
  E('bed', 790, 1080, 71.4, w=320),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 19 — abonne-toi
shot(72.55, 74.05, [
  E('person', 540, 1010, 72.5, who='nino', pose='holdUp', h=540, fx='slideU'),
  E('sign', 540, 640, 72.56, text='ABONNE-TOI', w=540, fx='drop'),
  E('label', 540, 290, 73.1, text="D'AUTRES ASTUCES", bg='green', size=52, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.06, y=760), tr='slideUp')

HL = {'23': 'red', 'chambre': 'yellow', 'impots': 'navy', '3968€': 'green', '31': 'red', 'decembre': 'red', 'reclamer': 'red',
      'travail': 'yellow', 'loges': 'green', 'nourris': 'green', 'rien': 'red', 'erreur': 'red', 'majeur': 'yellow',
      'pension': 'green', 'alimentaire': 'green', 'deduit': 'green', 'facture': 'red', 'justificatif': 'red',
      'forfaitaire': 'yellow', 'meilleur': 'red', 'arriere': 'yellow', '4039€': 'green', '4075€': 'green', 'total': 'navy',
      '12000€': 'green', '30': 'yellow', '3600€': 'green', 'compte': 'green', 'conditions': 'red', 'rattache': 'yellow',
      'seul': 'yellow', 'attention': 'red', '2023': 'yellow', '2026': 'red', 'perdue': 'red', 'impotsgouvfr': 'yellow',
      'messagerie': 'navy', 'reclamation': 'yellow', '6el': 'red', '2024': 'yellow', '2025': 'yellow', 'recue': 'green',
      'silence': 'red', 'envoie': 'green', 'abonnetoi': 'yellow'}
sb = dict(style='argent', audio='jobs/enfant-6el/voix.mp3', duration=74.05, hl=HL, shots=S, captions=[])
json.dump(sb, open('jobs/enfant-6el/argent.storyboard.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), 'plans')
