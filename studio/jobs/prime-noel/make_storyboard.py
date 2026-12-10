# Storyboard « 2e prime de Noël : l'aide de fin d'année de ta mairie » (style argent).
import json
def E(k, x, y, at, **kw): return dict(k=k, x=x, y=y, at=at, **kw)
S = []
def shot(start, end, els, xmas=False, **kw):
    if xmas: els = [E('garland', 540, 130, start - 0.5, fx='none', still=True, z=200)] + els
    S.append(dict(start=start, end=end, els=els, **kw))

# 1 — HOOK : 15 décembre, l'État verse 152 €
shot(0, 3.2, [
  E('calendar', 540, 620, -0.4, w=640, month='DÉCEMBRE', head='red', circle=15, circleAt=0.15, fx='none', move=[dict(at=0.85, x=270, y=470, s=0.62, dur=0.4)]),
  E('arrow', 380, 760, 0.4, w=200, out=0.82),
  E('tree', 120, 1170, -0.4, w=200, fx='none'),
  E('gift', 270, 1300, -0.4, w=110, color='green', fx='none'),
  E('envelope', 780, 520, 0.95, w=320, fx='drop'),
  E('bignum', 640, 960, 1.4, to=152, dur=0.8, size=200),
  E('label', 640, 1180, 2.48, text='PRIME DE NOËL', bg='red', size=62, fx='stamp', rot=-3),
], xmas=True, cam=dict(z0=1.0, z1=1.08, y=760))

# 2 — allocataire RSA +152 € / toi 0 €
shot(3.2, 5.7, [
  E('panel', 540, 470, 3.0, w=980, h=520, color='greenLight', still=True),
  E('person', 230, 500, 3.05, who='pote2', pose='hold', h=380),
  E('label', 520, 290, 3.1, text='ALLOCATAIRE RSA', bg='green', size=36),
  E('phone', 720, 500, 3.24, w=170, screen='balance', text='+152 €'),
  E('check', 860, 360, 3.5, size=90),
  E('panel', 540, 1030, 3.56, w=980, h=520, color='redLight', fx='slideR', still=True),
  E('person', 230, 1060, 3.6, who='sami', pose='hold', face='neutral', h=380, poses=[dict(at=5.3, pose='sad', face='sad')]),
  E('label', 520, 850, 3.7, text='TOI', size=40),
  E('phone', 720, 1060, 3.9, w=170, screen='balance', text='0 €'),
  E('cross', 860, 920, 5.32, size=90),
], cam=dict(z0=1.0, z1=1.05, y=760))

# 3 — tu regardes ton compte, tu refais tes calculs
shot(5.7, 8.1, [
  E('person', 260, 980, 5.65, who='sami', pose='hold', face='neutral', h=520),
  E('phone', 700, 600, 5.72, w=250, screen='balance', text='87,42 €', fx='slideR'),
  E('label', 720, 960, 6.96, text='COURSES  −32 €', bg='red', size=40, fx='slideR'),
  E('label', 720, 1080, 7.1, text='ÉLECTRICITÉ  −22 €', bg='red', size=40, fx='slideR'),
  E('label', 720, 1200, 7.3, text='LOYER  −450 €', bg='red', size=40, fx='slideR'),
], xmas=True, cam=dict(z0=1.0, z1=1.08, y=760))

# 4 — serré pour les cadeaux, tu laisses tomber
shot(8.1, 11.25, [
  E('tree', 300, 820, 8.0, w=330),
  E('person', 760, 900, 8.1, who='sami', pose='stand', face='neutral', h=460, poses=[dict(at=10.8, pose='sad', face='sad')]),
  E('label', 540, 300, 9.54, text='ÇA VA ÊTRE SERRÉ…', size=56, fx='stamp', rot=-2),
  E('gift', 220, 1180, 10.16, w=140, color='red', fx='drop'),
  E('gift', 380, 1200, 10.24, w=120, color='green', fx='drop'),
  E('gift', 520, 1190, 10.32, w=130, color='navy2', fx='drop'),
  E('cross', 380, 1060, 10.7, size=110),
  E('label', 700, 1300, 10.84, text='TU LAISSES TOMBER', bg='navy', size=42, fx='stamp', rot=3),
], xmas=True, cam=dict(z0=1.0, z1=1.06, y=760))

# 5 — ATTENDS ! une 2e prime de Noël
shot(11.25, 13.42, [
  E('label', 540, 330, 11.28, text='ATTENDS !', bg='red', size=120, fx='stamp', rot=-5),
  E('person', 820, 1030, 11.4, who='nino', pose='wave', h=500, fx='slideR'),
  E('envelope', 360, 860, 12.0, w=360, mystery=True, bills=False, fx='drop'),
  E('label', 400, 1210, 12.46, text='2E PRIME DE NOËL ?', bg='navy', size=50, fx='stamp', rot=-3),
], bg='burst', cam=dict(z0=1.0, z1=1.08, y=760, shake=[11.3]), tr='slideUp')

# 6 — pas à la CAF, dans ta mairie, presque personne ne le sait
shot(13.42, 17.0, [
  E('building', 260, 700, 13.46, w=280, label='CAF', color='#7C8798'),
  E('cross', 260, 520, 14.28, size=120),
  E('mairie', 730, 760, 14.7, w=480, glowAt=15.22),
  E('label', 730, 1090, 15.22, text='TA MAIRIE', bg='green', size=56, fx='stamp'),
  E('label', 540, 1270, 15.74, text='PRESQUE PERSONNE NE LE SAIT', bg='red', size=40, fx='stamp', rot=-2),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 7 — l'aide de fin d'année, versée par le CCAS
shot(17.0, 20.35, [
  E('label', 540, 270, 17.58, text="L'AIDE DE FIN D'ANNÉE", bg='green', size=62, fx='stamp'),
  E('envelope', 300, 720, 17.4, w=330, fx='drop'),
  E('label', 760, 600, 19.04, text='CCAS', size=110, sub="Centre communal d'action sociale", fx='stamp'),
  E('person', 760, 1050, 19.5, who='ines', pose='hold', h=420),
  E('mairie', 300, 1130, 19.72, w=300),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 8 — dans certaines communes : 50 € par enfant
shot(20.35, 22.65, [
  E('france', 540, 650, 20.3, w=640, travelAt=999),
  E('bignum', 540, 1030, 21.6, to=50, dur=0.35, size=180),
  E('label', 540, 1200, 22.2, text='PAR ENFANT', bg='navy', size=50),
  E('person', 160, 1130, 22.3, who='sami', h=240), E('person', 920, 1130, 22.4, who='pote2', h=230),
], cam=dict(z0=1.0, z1=1.07, y=760))

# 9 — À Mondeville : jusqu'à 270 €
shot(22.65, 25.1, [
  E('label', 540, 270, 22.88, text='MONDEVILLE (CALVADOS)', size=48),
  E('mairie', 270, 760, 22.7, w=400),
  E('label', 760, 560, 23.44, text="JUSQU'À", size=40),
  E('bignum', 760, 700, 23.56, to=270, dur=0.4, size=140, circleAt=24.2),
  *[E('coin', 700 + i * 90, 1000 - (i % 2) * 40, 23.9 + i * 0.1, size=110, fx='drop') for i in range(4)],
  E('label', 540, 1250, 24.3, text='SELON LA COMMUNE', bg='navy2', size=36),
], cam=dict(z0=1.0, z1=1.07, y=760))

# 10 — pas besoin d'être au RSA : petit salaire, retraité, parent isolé, demandeur d'emploi
PROF = [('pote1', 'PETIT SALAIRE', 27.08), ('jo', 'RETRAITÉ', 27.7), ('ines', 'PARENT ISOLÉ', 28.3), ('pote2', 'SANS EMPLOI', 29.1)]
els = [E('label', 540, 420, 25.18, text='AU RSA ?', size=90, out=26.6), E('stamp', 560, 600, 25.9, text='PAS FORCÉMENT', color='green', size=64, rot=-6, fx='stamp', out=26.6)]
for i, (who, txt, t) in enumerate(PROF):
    x = 160 + i * 253
    els += [E('person', x, 820, t - 0.1, who=who, pose='stand', h=380), E('label', x, 1060, t, text=txt, size=24 if len(txt) > 14 else 28, fx='stamp')]
els += [E('label', 540, 1240, 29.9, text='ÇA PEUT TE CONCERNER', bg='green', size=54, fx='stamp', rot=-2)]
shot(25.1, 31.2, els, cam=dict(z0=1.0, z1=1.06, y=760))

# 11 — le piège : l'État automatique, la mairie non ; pas de dossier, pas d'argent
shot(31.2, 36.45, [
  E('label', 540, 240, 31.38, text='LE PIÈGE', bg='red', size=80, fx='stamp', rot=-4),
  E('panel', 290, 780, 32.0, w=470, h=760, color='greenLight', still=True),
  E('label', 290, 470, 32.0, text="PRIME DE L'ÉTAT", bg='green', size=32),
  E('phone', 290, 760, 32.38, w=190, screen='balance', text='+152 €'),
  E('label', 290, 1060, 33.46, text='AUTOMATIQUE', size=32, fx='stamp'),
  E('check', 420, 600, 33.6, size=90),
  E('panel', 790, 780, 34.04, w=470, h=760, color='redLight', fx='slideR', still=True),
  E('label', 790, 470, 34.1, text='AIDE MAIRIE', bg='navy2', size=32),
  E('mairie', 790, 700, 34.2, w=320),
  E('cross', 920, 600, 34.74, size=90),
  E('stamp', 790, 940, 35.1, text='PAS DE DOSSIER', size=34, rot=-8, fx='stamp'),
  E('stamp', 790, 1060, 35.9, text="PAS D'ARGENT", size=40, rot=6, fx='stamp'),
], cam=dict(z0=1.0, z1=1.05, y=760, shake=[35.92]))

# 12 — attention : la date limite varie
shot(36.45, 38.85, [
  E('label', 540, 270, 36.56, text='ATTENTION', bg='red', size=90, fx='stamp', rot=-4),
  E('calendar', 540, 760, 36.6, w=480, month='DÉCEMBRE', head='red', circle=None, pages=[dict(at=37.22, month='DÉCEMBRE', head='red', circle=12, circleAt=37.3), dict(at=37.64, month='DÉCEMBRE', head='red', circle=20, circleAt=37.7), dict(at=38.06, month='DÉCEMBRE', head='red', circle=31, circleAt=38.1)]),
  E('hourglass', 880, 640, 37.0, w=130),
  E('label', 540, 1220, 37.4, text='DATE LIMITE VARIABLE', bg='red', size=48, fx='stamp', rot=2),
], cam=dict(z0=1.0, z1=1.06, y=760, shake=[36.6]))

# 13 — 3 étapes : 1. appelle ta mairie, demande le CCAS
shot(38.85, 43.45, [
  E('label', 540, 260, 39.32, text='3 ÉTAPES', size=90, fx='stamp'),
  E('pastille', 170, 450, 40.06, n=1, size=130, bg='yellow'),
  E('label', 600, 450, 40.1, text='APPELLE TA MAIRIE', size=48),
  E('person', 260, 990, 40.58, who='sami', pose='hold', h=480),
  E('phone', 330, 930, 41.22, w=120, screen='balance', text='☎', z=60),
  E('mairie', 760, 880, 41.5, w=420),
  E('label', 700, 1230, 42.56, text='DEMANDE LE CCAS', bg='green', size=48, fx='stamp', rot=-2),
], cam=dict(z0=1.0, z1=1.06, y=760), tr='slide')

# 14 — 2. demande l'aide
shot(43.45, 47.8, [
  E('pastille', 170, 260, 43.52, n=2, size=130, bg='yellow'),
  E('label', 600, 260, 43.56, text="DEMANDE L'AIDE", size=56),
  E('person', 240, 1030, 43.5, who='sami', pose='stand', h=460),
  E('person', 820, 1030, 43.6, who='ines', pose='stand', h=460),
  E('panel', 820, 1180, 43.6, w=360, h=160, color='#C9965E', still=True),
  E('label', 520, 470, 44.96, text="« PROPOSEZ-VOUS UNE AIDE", size=38, bg='cream', color='navy'),
  E('label', 560, 545, 45.64, text="DE FIN D'ANNÉE ? »", size=38, bg='cream', color='navy'),
  E('label', 520, 690, 46.54, text="« J'AIMERAIS DÉPOSER", size=38, bg='green'),
  E('label', 560, 765, 46.9, text='UN DOSSIER. »', size=38, bg='green'),
  E('doc', 560, 1060, 47.1, w=170, title='DOSSIER'),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 15 — 3. prépare ton dossier : identité, attestation CAF, justificatifs
shot(47.8, 52.45, [
  E('pastille', 170, 260, 47.88, n=3, size=130, bg='yellow'),
  E('label', 600, 260, 47.92, text='PRÉPARE TON DOSSIER', size=50),
  E('box', 540, 1020, 48.3, w=420),
  E('label', 250, 600, 49.04, text="CARTE D'IDENTITÉ", size=34, fx='slideL', move=[dict(at=51.9, x=540, y=960, s=0.3, dur=0.5)]),
  E('doc', 540, 620, 50.14, w=180, title='ATTESTATION CAF', move=[dict(at=51.95, x=540, y=960, s=0.3, dur=0.5)]),
  E('doc', 850, 620, 51.3, w=180, title='JUSTIFICATIFS', fx='slideR', move=[dict(at=52.0, x=540, y=960, s=0.3, dur=0.45)]),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 16 — au RSA ? renseigne-toi : les 2 aides cumulables
shot(52.45, 57.0, [
  E('label', 540, 270, 52.62, text='AU RSA ?', size=90),
  E('label', 540, 400, 53.74, text='RENSEIGNE-TOI AUSSI', bg='navy2', size=40),
  E('person', 540, 900, 52.5, who='pote2', pose='hold', h=420, out=54.55),
  E('phone', 620, 880, 53.0, w=130, screen='balance', text='+152 €', z=60, out=54.55),
  E('envelope', 280, 700, 54.7, w=260, move=[dict(at=55.72, x=470, y=990, s=0.6, dur=0.5)]),
  E('label', 280, 900, 54.8, text="PRIME ÉTAT", size=30, out=55.6),
  E('envelope', 800, 700, 55.06, w=260, move=[dict(at=55.94, x=610, y=990, s=0.6, dur=0.5)]),
  E('label', 800, 900, 55.1, text='AIDE CCAS', bg='green', size=30, out=55.6),
  E('wallet', 540, 1080, 55.5, w=360, fx='slideU'),
  E('label', 540, 1270, 56.32, text='CUMULABLES', bg='green', size=64, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.06, y=760))

# 17 — l'État te la verse sans demande ; la mairie, c'est à toi
shot(57.0, 61.5, [
  E('panel', 290, 760, 56.9, w=470, h=760, color='greenLight', still=True),
  E('label', 290, 450, 57.02, text="L'ÉTAT", bg='green', size=44),
  E('phone', 290, 760, 57.4, w=190, screen='balance', text='+152 €'),
  E('label', 290, 1060, 58.6, text='SANS DEMANDER', size=30, fx='stamp'),
  E('panel', 790, 760, 59.28, w=470, h=760, color='#F7E7B5', fx='slideR', still=True),
  E('label', 790, 450, 59.4, text='TA MAIRIE', bg='navy2', size=44),
  E('mairie', 790, 700, 59.6, w=330, glowAt=60.2),
  E('person', 790, 960, 60.24, who='sami', pose='hold', h=300),
  E('label', 790, 1180, 60.46, text='À TOI DE JOUER', bg='red', size=36, fx='stamp', rot=-3),
], cam=dict(z0=1.0, z1=1.05, y=760))

# 18 — envoie cette vidéo
shot(61.5, 64.55, [
  E('label', 540, 270, 61.58, text='ENVOIE CETTE VIDÉO', bg='green', size=58),
  E('chat', 360, 820, 61.5, w=280, title='Noël', msgs=['Regarde ça 🎄', 'Je vais appeler !'], every=0.6, fx='slideU'),
  E('share', 640, 560, 62.0, size=140),
  E('tree', 840, 860, 62.4, w=220),
  E('person', 760, 1100, 62.76, who='pote1', pose='sad', h=300),
  E('label', 760, 1300, 63.6, text='NOËL COMPLIQUÉ ?', bg='red', size=40, fx='stamp'),
], xmas=True, cam=dict(z0=1.0, z1=1.06, y=760))

# 19 — abonne-toi
shot(64.55, 67.2, [
  E('person', 540, 1010, 64.5, who='nino', pose='holdUp', h=540, fx='slideU'),
  E('sign', 540, 640, 64.64, text='ABONNE-TOI', w=540, fx='drop'),
  E('gift', 180, 1220, 65.3, w=140, color='red'), E('gift', 900, 1230, 65.4, w=130, color='green'),
  E('label', 540, 290, 66.0, text="D'AUTRES ASTUCES", bg='green', size=52, fx='stamp', rot=-3),
], xmas=True, cam=dict(z0=1.0, z1=1.06, y=760), tr='slideUp')

HL = {'15': 'red', 'decembre': 'red', '152€': 'green', 'noel': 'red', 'rsa': 'yellow', 'rien': 'red', 'serre': 'red',
      'attends': 'red', 'deuxieme': 'yellow', 'caf': 'navy', 'mairie': 'green', 'personne': 'red', 'laide': 'green',
      'ccas': 'navy', '50€': 'green', 'mondeville': 'yellow', '270€': 'green', 'piege': 'red', 'automatiquement': 'yellow',
      'non': 'red', 'dossier': 'yellow', 'dargent': 'red', 'attention': 'red', 'limite': 'red', 'trois': 'yellow',
      'appelles': 'yellow', 'cumulables': 'green', 'toi': 'green', 'demarche': 'yellow', 'envoie': 'green',
      'abonnetoi': 'yellow', 'cadeaux': 'red', 'concerner': 'green'}
sb = dict(style='argent', audio='jobs/prime-noel/voix.mp3', duration=67.2, hl=HL, shots=S, captions=[])
json.dump(sb, open('jobs/prime-noel/argent.storyboard.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), 'plans')
