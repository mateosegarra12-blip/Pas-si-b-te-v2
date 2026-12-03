# Fiche de montage — Niveau 1 : l'extrême pauvreté, version « Mélenchon » (scénario fictif)
import json, os
D = os.path.dirname(os.path.abspath(__file__))
words = json.load(open(f'{D}/words.json'))
W = [w['s'] - 0.01 for w in words]   # repère = début du mot n° i (suit la voix)
DUR = 71.42
floorY = lambda l: 1880 - (l - 0.5) * (1730 / 7)
JLM = {"shirt": "white", "jacket": "#2E3C66", "hair": "short", "hairColor": "#C9C9C9", "skin": 5}
RICH = {"shirt": "navy", "tie": True, "glasses": True, "skin": 3}
sc = []
def scene(t0, t1, set_, **kw): sc.append(dict(t0=round(t0, 3), t1=round(t1, 3), set=set_, **kw))
coin = lambda x, y, at, **k: dict(type='coin', label='1€', x=x, y=y, w=k.pop('w', 80), at=at, **k)

# 1. HOOK — pyramide dès la 1re image + Mélenchon devant, flèche + cadre dans la 1re seconde.
#    Sous-titres visibles dès le 1er mot ; titres en haut, Mélenchon en bas à droite (fixe à l'écran),
#    la caméra plonge derrière lui jusqu'au niveau 1 = là où il va vivre.
scene(0, W[15], 'pyramid', captionY=1720,
      cam=[dict(t=0, level=6.6, s=2.4), dict(t=0.12, level='all', d=0.45), dict(t=W[8], level=1, y=floorY(1) - 60, s=2.2, d=0.45)],
      actors=[dict(look=JLM, screen=True, x=790, y=1590, s=0.95, at=0.05, mood='surprised',
                   moods=[dict(t=W[8], mood='surprised', pose='both'), dict(t=W[12], mood='sad', pose='shrug')])],
      items=[dict(type='text', text='ET SI', x=540, y=330, size=96, color='yellow', at=0.05, until=W[8]),
             dict(type='text', text='MÉLENCHON', x=540, y=460, size=124, color='red', at=W[3], until=W[8]),
             dict(type='arrow', screen=True, x=520, y=1330, w=100, rot=90, at=0.3, bob=12, until=W[8]),
             dict(type='box', x=540, y=floorY(1), w=760, h=230, at=W[5], until=W[8]),
             dict(type='text', text='1 MOIS', x=540, y=400, size=170, color='yellow', at=W[8]),
             dict(type='text', text='AVEC QUELQUES', x=540, y=540, size=76, color='white', at=W[11]),
             dict(type='text', text='€ PAR JOUR', x=540, y=650, size=96, color='red', at=W[12]),
             coin(250, 1000, W[12], screen=True, w=100), coin(400, 1060, W[13], screen=True, w=100), coin(550, 1000, W[14], screen=True, w=100)])
# 2. à quoi ressemblerait son quotidien ?
scene(W[15], W[20], 'suburb', captionY=1720,
      actors=[dict(look=JLM, x=540, y=1660, s=0.95, mood='surprised', pose='shrug')],
      items=[dict(type='ribbon', text='Jean-Luc Mélenchon', color='navy', x=540, y=400, at=W[15]),
             dict(type='question', x=820, y=860, w=0.9, at=W[17], bob=8),
             dict(type='ribbon', text='son quotidien ?', color='red', x=540, y=490, at=W[19])])
# 3. bienvenue au niveau 1
scene(W[20], W[30], 'pyramid', captionY=1700,
      cam=[dict(t=W[20], level='all'), dict(t=W[23], level=1, y=floorY(1) - 130, s=2.3, d=0.45)],
      items=[dict(type='text', text='LA PYRAMIDE', x=540, y=520, size=84, color='yellow', at=W[26], until=W[23] + 0.3 if W[23] > W[26] else W[28]),
             dict(type='text', text='SOCIALE', x=540, y=620, size=84, color='yellow', at=W[27], until=W[28]),
             dict(type='text', text='NIVEAU 1', x=540, y=1010, size=64, color='white', at=W[23] + 0.35),
             dict(type='text', text="L'EXTRÊME", x=540, y=1150, size=118, color='yellow', at=W[28]),
             dict(type='text', text='PAUVRETÉ', x=540, y=1290, size=118, color='red', at=W[29])])
# 4. il se réveille : réveil + lit
scene(W[30], W[37], 'tinroom', captionY=1760,
      actors=[dict(look=JLM, x=720, y=1720, s=0.85, mood='eyesClosed', moods=[dict(t=W[34], mood='surprised', pose='both')])],
      items=[dict(type='bed', x=420, y=1640, s=1.2, at=W[30]),
             dict(type='alarm', x=250, y=900, s=1.3, at=W[34], wiggle=3),
             dict(type='ribbon', text='demain matin', color='orange', x=540, y=480, at=W[35])])
# 5. appartement mal isolé
scene(W[37], W[43], 'tinroom', setProps=dict(night=False), captionY=1760,
      actors=[dict(look=JLM, x=620, y=1720, s=0.85, mood='sad')],
      items=[dict(type='ribbon', text='un petit appartement', color='navy', x=540, y=420, at=W[39]),
             dict(type='window', x=250, y=820, s=1.2, at=W[40]),
             dict(type='draft', x=300, y=760, s=1.4, at=W[41], noPop=True),
             dict(type='ribbon', text='mal isolé', color='blue', x=540, y=510, at=W[41])])
# 6. sans économies + frigo vide
scene(W[43], W[51], 'living', captionY=1760,
      actors=[dict(look=JLM, x=800, y=1720, s=0.8, mood='sad', moods=[dict(t=W[50], mood='surprised')])],
      items=[dict(type='piggy', x=540, y=900, s=1.2, at=W[44], crossAt=W[44] + 0.35, crossW=180, crossY=-80, outAt=W[47]),
             dict(type='ribbon', text='sans économies', color='red', x=540, y=520, at=W[44], until=W[47]),
             dict(type='fridgeopen', x=380, y=1640, s=1.5, at=W[48]),
             dict(type='ribbon', text='quasiment vide', color='navy', x=540, y=520, at=W[49]),
             dict(type='text', text='VIDE', x=420, y=980, size=130, color='red', at=W[50])])
# 7. placements, patrimoine, investissements : tout barré
scene(W[51], W[64], 'office', captionY=1740,
      actors=[dict(look=JLM, x=540, y=1700, s=0.8, mood='sad', pose='shrug')],
      items=[dict(type='text', text='IMPOSSIBLE', x=540, y=420, size=110, color='red', at=W[54]),
             dict(type='chart', x=230, y=1050, s=0.85, at=W[58], crossAt=W[59] + 0.2, crossW=180, crossY=-110),
             dict(type='house', x=540, y=1050, w=0.9, at=W[61], crossAt=W[61] + 0.35, crossW=180, crossY=-80),
             dict(type='money', x=850, y=1000, w=1.0, at=W[63], crossAt=W[63] + 0.45, crossW=180, crossY=-40),
             dict(type='ribbon', text='placements', color='green', x=230, y=640, size=26, at=W[58]),
             dict(type='ribbon', text='patrimoine', color='orange', x=540, y=720, size=26, at=W[61]),
             dict(type='ribbon', text='investissements', color='purple', x=850, y=640, size=26, at=W[63])])
# 8. chaque euro compte
scene(W[64], W[67], 'pyramid', captionY=1700,
      cam=[dict(t=W[64], level=1, y=floorY(1) - 120, s=2.4), dict(t=W[66], level=1, y=floorY(1) - 120, s=2.8, d=0.35)],
      items=[coin(540, 900, W[65], screen=True, w=260, spin=1),
             dict(type='text', text='CHAQUE EURO', x=540, y=560, size=104, color='yellow', at=W[64]),
             dict(type='text', text='COMPTE', x=540, y=1150, size=130, color='red', at=W[66])])
# 9. supermarché : envie (gâteau barré) / peut se permettre (pâtes)
scene(W[67], W[82], 'market', captionY=1760,
      actors=[dict(look=JLM, x=330, y=1720, s=0.85, pose='hold')],
      items=[dict(type='ribbon', text='au supermarché', color='red', x=540, y=330, at=W[71]),
             dict(type='bubble', inner='cake', inner_s=1.0, x=720, y=880, w=420, at=W[79], crossAt=W[81] + 0.1, crossW=240, crossY=0),
             dict(type='ribbon', text='ce qu\'il a envie', color='purple', x=720, y=1220, size=28, at=W[79])])
scene(W[82], W[89], 'market', captionY=1760,
      actors=[dict(look=JLM, x=330, y=1720, s=0.85, pose='hold', mood='sad')],
      items=[dict(type='pasta', value='0,89 €', x=730, y=1250, s=1.6, at=W[85], wiggle=3),
             dict(type='ribbon', text='ce qu\'il peut se permettre', color='green', x=540, y=430, size=30, at=W[86])])
# 10. dentiste + facture -> budget déséquilibré
scene(W[89], W[104], 'office', captionY=1740,
      actors=[dict(look=JLM, x=820, y=1700, s=0.75, mood='surprised', moods=[dict(t=W[101], mood='sad', pose='both')])],
      items=[dict(type='tooth', x=250, y=900, s=1.1, at=W[94], outAt=W[99]),
             dict(type='contract', label='FACTURE', x=600, y=860, w=210, at=W[97], outAt=W[99]),
             dict(type='text', text='IMPRÉVUE', x=600, y=1090, size=64, color='red', at=W[98], until=W[99]),
             dict(type='balance', x=470, y=1180, s=1.1, at=W[99], tiltAt=W[101]),
             dict(type='ribbon', text='budget déséquilibré', color='red', x=540, y=460, at=W[101])])
# 11. le salaire disparaît : loyer, factures, nourriture
td = W[115]
scene(W[104], W[125], 'street', captionY=1740,
      actors=[dict(look=JLM, x=280, y=1700, s=0.8, pose='hold', mood='happy', moods=[dict(t=td, mood='sad')])],
      items=[dict(type='envelope', label='SALAIRE', x=320, y=1150, w=260, at=W[109]),
             dict(type='ribbon', text='enfin le salaire !', color='green', x=540, y=420, at=W[107]),
             coin(320, 1000, W[110], move=[td, td + 0.6, 220, 720], outAt=W[118] + 0.2),
             coin(380, 1000, W[111], move=[td + 0.1, td + 0.7, 540, 720], outAt=W[120] + 0.2),
             coin(260, 1000, W[112], move=[td + 0.2, td + 0.8, 860, 720], outAt=W[123] + 0.2),
             dict(type='house', x=220, y=840, w=0.7, at=W[118]),
             dict(type='contract', label='FACTURES', x=540, y=820, w=150, at=W[120]),
             dict(type='plate', x=860, y=830, s=0.9, at=W[123]),
             dict(type='text', text='DISPARU', x=600, y=1150, size=100, color='red', at=td)])
# 12. la pauvreté = piège économique (pyramide + cage)
scene(W[125], W[140], 'pyramid', captionY=1700,
      cam=[dict(t=W[125], level=1.5, y=floorY(1.5) - 60, s=2.0), dict(t=W[132], level=1.5, y=floorY(1.5) - 60, s=2.25, d=0.5)],
      items=[dict(type='text', text='LE PLUS INTÉRESSANT…', x=540, y=520, size=64, color='white', at=W[128]),
             dict(type='box', x=540, y=floorY(1), w=760, h=230, at=W[132]),
             dict(type='arrow', x=540, y=floorY(2) + 120, w=120, at=W[134], bob=6),
             dict(type='text', text='UN VÉRITABLE', x=540, y=640, size=80, color='yellow', at=W[137]),
             dict(type='text', text='PIÈGE', x=540, y=770, size=150, color='red', at=W[138]),
             dict(type='cage', screen=True, x=540, y=1420, s=1.0, at=W[138], wiggle=2)])
# 13. cercle vicieux : travail -> qualifications -> temps -> travailler moins
scene(W[140], W[151], 'office', captionY=1740,
      actors=[dict(look=JLM, x=540, y=1700, s=0.8)],
      items=[dict(type='briefcase', x=290, y=900, s=1.4, at=W[143]),
             dict(type='ribbon', text='meilleur travail', color='navy', x=290, y=600, size=28, at=W[143]),
             dict(type='cyclearrow', x=480, y=860, w=0.7, at=W[147]),
             dict(type='gradcap', x=780, y=900, s=1.4, at=W[149]),
             dict(type='ribbon', text='qualifications', color='green', x=780, y=600, size=28, at=W[150])])
scene(W[151], W[159], 'office', captionY=1740,
      actors=[dict(look=JLM, x=540, y=1700, s=0.8)],
      items=[dict(type='gradcap', x=290, y=900, s=1.4, at=W[151]),
             dict(type='ribbon', text='se former', color='green', x=290, y=600, size=28, at=W[153]),
             dict(type='cyclearrow', x=480, y=860, w=0.7, at=W[156]),
             dict(type='clock', x=780, y=990, w=1.2, at=W[158]),
             dict(type='ribbon', text='du temps', color='blue', x=780, y=600, size=28, at=W[158])])
cx, cy, r = 540, 900, 290
scene(W[159], W[172], 'office', captionY=1740,
      items=[dict(type='clock', x=cx - r, y=cy + 260, w=1.0, at=W[159]),
             dict(type='gradcap', x=cx, y=cy - 220, s=1.1, at=W[159]),
             dict(type='briefcase', x=cx + r, y=cy + 200, s=1.1, at=W[170], crossAt=W[171], crossW=200, crossY=-60),
             dict(type='cyclearrow', x=cx - 200, y=cy - 60, w=0.6, rot=-55, at=W[159] + 0.2),
             dict(type='cyclearrow', x=cx + 120, y=cy - 150, w=0.6, rot=55, at=W[161]),
             dict(type='cyclearrow', x=cx + 90, y=cy + 230, w=0.6, rot=180, at=W[166]),
             dict(type='ribbon', text='le cercle vicieux', color='red', x=540, y=420, at=W[160]),
             dict(type='ribbon', text='travailler moins ?', color='navy', x=540, y=1420, at=W[170])])
# 14. un luxe qu'il ne possède pas
scene(W[172], W[181], 'tinroom', captionY=1760,
      actors=[dict(look=JLM, x=540, y=1720, s=0.85, mood='sad', pose='shrug')],
      items=[dict(type='gem', x=540, y=900, s=1.4, at=W[173], spin=0, wiggle=4, crossAt=W[176], crossW=260, crossY=-90),
             dict(type='ribbon', text='un luxe', color='purple', x=540, y=560, at=W[173]),
             dict(type='ribbon', text='scénario fictif', color='navy', x=540, y=1260, size=26, at=W[180])])
# 15. acheter en gros : lot vs porte-monnaie vide
scene(W[181], W[195], 'market', captionY=1760,
      actors=[dict(look=JLM, x=820, y=1720, s=0.8, mood='sad', moods=[dict(t=W[189], mood='sad', pose='shrug')])],
      items=[dict(type='bigpack', x=330, y=1250, s=1.3, at=W[183], wiggle=2),
             dict(type='ribbon', text='en grande quantité', color='orange', x=540, y=420, at=W[184]),
             dict(type='pricetag', value='-30 %', color='#7BD389', x=330, y=850, s=1.4, at=W[187]),
             dict(type='wallet', x=700, y=1000, s=1.0, at=W[191]),
             dict(type='ribbon', text='mais sans argent au départ', color='red', x=540, y=510, size=28, at=W[191])])
# 16. paradoxe : payer plus cher au kilo
scene(W[195], W[210], 'market', captionY=1760,
      items=[dict(type='text', text='LE PARADOXE', x=540, y=420, size=110, color='yellow', at=W[198]),
             dict(type='ribbon', text="manquer d'argent", color='red', x=540, y=560, at=W[199]),
             dict(type='ribbon', text='certaines dépenses', color='orange', x=540, y=660, size=28, at=W[203]),
             dict(type='pasta', value='1,40 €/kg', x=280, y=1250, s=1.2, at=W[204]),
             dict(type='bigpack', x=770, y=1250, s=0.9, at=W[204] + 0.25),
             dict(type='pricetag', value='0,95 €/kg', color='#7BD389', x=770, y=920, s=1.1, at=W[204] + 0.4),
             dict(type='notequal', x=520, y=1050, at=W[207]),
             dict(type='ribbon', text='plus coûteux', color='red', x=280, y=820, size=28, at=W[209])])
# 17. niveau 2 : revenu plus stable
scene(W[210], W[224], 'pyramid', captionY=1700,
      cam=[dict(t=W[210], level=1, y=floorY(1) - 100, s=2.2), dict(t=W[212], level=2, y=floorY(2) - 60, s=2.2, d=0.5)],
      items=[dict(type='arrow', screen=True, x=1000, y=1420, w=100, at=W[212], bob=8),
             dict(type='text', text='NIVEAU 2', x=540, y=820, size=96, color='yellow', at=W[212] + 0.3),
             dict(type='ribbon', text='Mélenchon fictif', color='navy', x=540, y=560, at=W[214]),
             dict(type='ribbon', text='un revenu plus stable', color='green', x=540, y=940, at=W[221]),
             coin(380, 1080, W[216], screen=True, w=90), coin(480, 1080, W[219], screen=True, w=90),
             coin(580, 1080, W[221], screen=True, w=90), coin(680, 1080, W[223], screen=True, w=90)])
# 18. travailler tous les jours ≠ sortir de la pauvreté
scene(W[224], W[243], 'office', captionY=1740,
      actors=[dict(look=JLM, x=540, y=1700, s=0.8, mood='happy', moods=[dict(t=W[234], mood='surprised')])],
      items=[dict(type='calendar', label='LUNDI', value='✓', x=230, y=620, w=180, at=W[230]),
             dict(type='calendar', label='MARDI', value='✓', x=430, y=620, w=180, at=W[231]),
             dict(type='calendar', label='MERCREDI', value='✓', x=630, y=620, w=180, at=W[232]),
             dict(type='calendar', label='JEUDI', value='✓', x=830, y=620, w=180, at=W[233]),
             dict(type='briefcase', x=260, y=1030, s=1.1, at=W[230]),
             dict(type='notequal', x=540, y=1030, at=W[235]),
             dict(type='ribbon', text='sortir de la pauvreté', color='red', x=800, y=1030, size=26, at=W[239])])
# 19. outro
scene(W[243], DUR, 'pyramid', captionY=1720,
      cam=[dict(t=W[243], level='all'), dict(t=W[256], level='all', s=1.06, d=0.6)],
      items=[dict(type='subscribe', x=540, y=1260, at=W[243]),
             dict(type='text', text='DÉCOUVRE LES NIVEAUX', x=540, y=430, size=58, color='white', at=W[245]),
             dict(type='ribbon', text='la pyramide sociale', color='purple', x=540, y=1560, at=W[251]),
             dict(type='text', text='À QUELLE CLASSE', x=540, y=560, size=84, color='white', at=W[254]),
             dict(type='text', text='APPARTIENS-TU ?', x=540, y=670, size=96, color='yellow', at=W[259]),
             dict(type='arrow', screen=True, x=930, y=1500, w=90, at=W[248], bob=10),
             dict(type='box', screen=True, x=540, y=1260, w=470, h=170, at=W[260])])

spec = dict(audio='classe/n1m_voice.mp3', duration=DUR, words=words, scenes=sc)
json.dump(spec, open(f'{D}/spec.json', 'w'), ensure_ascii=False, indent=1)
lens = [s['t1'] - s['t0'] for s in sc]
print(f'{len(sc)} plans, moyenne {sum(lens)/len(lens):.1f}s, min {min(lens):.1f}s, max {max(lens):.1f}s')
