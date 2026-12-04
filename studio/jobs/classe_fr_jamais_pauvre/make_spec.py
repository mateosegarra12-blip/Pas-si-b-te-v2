# Fiche de montage — « Voici comment ne plus jamais être pauvre »
# Fil rouge : deux personnes au même salaire (Léa qui dépense tout, Sam qui garde 500 €), puis la méthode.
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../tools'))
from classe_spec import Job, floorY
j = Job(__file__); W = j.W; scene = j.scene
for w in j.words:                                   # 2000 → 2 000
    if w['w'].isdigit() and len(w['w']) >= 4: w['w'] = f"{int(w['w']):,}".replace(',', ' ')
HERO = {"shirt": "blue", "hair": "curly", "skin": 0}
GURU = {"shirt": "white", "jacket": "#1d1b1b", "glasses": True, "hair": "short", "skin": 3}
LEA = {"shirt": "red", "hair": "long", "skin": 2, "glasses": True}     # dépense tout
SAM = {"shirt": "teal", "hair": "short", "skin": 3}                     # garde 500 €
coin = lambda x, y, at, **k: dict(type='coin', label='€', x=x, y=y, w=k.pop('w', 70), at=at, **k)

# 1. HOOK — pyramide, le héros en bas, une flèche qui monte vers le sommet
scene(0, W[7], 'pyramid',
      cam=[dict(t=0, level=1, y=floorY(1) - 60, s=2.0), dict(t=0.15, level='all', d=0.6)],
      actors=[dict(look=HERO, screen=True, x=800, y=1600, s=0.9, at=0.05, mood='neutral', moods=[dict(t=W[4], mood='happy', pose='both')])],
      items=[dict(type='box', x=540, y=floorY(1), w=1070, h=230, at=0.3),
             dict(type='arrow', screen=True, x=540, y=1000, w=150, at=0.5, bob=14),
             dict(type='text', text='COMMENT NE PLUS', x=540, y=330, size=84, color='white', at=W[1]),
             dict(type='text', text='JAMAIS', x=540, y=450, size=130, color='yellow', at=W[4]),
             dict(type='text', text='ÊTRE PAUVRE', x=540, y=570, size=110, color='red', at=W[5])])
# 2. NON : pas le réveil à 5 h, la douche froide, le gourou
scene(W[7], W[20], 'tinroom',
      actors=[dict(look=HERO, x=760, y=1720, s=0.85, mood='eyesClosed', moods=[dict(t=W[14], mood='surprised', pose='both')])],
      items=[dict(type='text', text='NON !', x=540, y=380, size=150, color='red', at=W[7]),
             dict(type='alarm', x=300, y=1000, s=1.4, at=W[14], crossAt=W[19], crossW=200, crossY=-110),
             dict(type='text', text='5 H', x=300, y=640, size=110, color='yellow', at=W[16])])
scene(W[20], W[27], 'tinroom',
      actors=[dict(look=HERO, x=540, y=1720, s=0.85, mood='surprised', pose='both')],
      items=[dict(type='draft', x=380, y=820, s=1.5, at=W[22], noPop=True),
             dict(type='rain', x=0, y=0, at=W[23], noPop=True),
             dict(type='ribbon', text='douche froide', color='blue', x=540, y=420, at=W[23])])
scene(W[27], W[36], 'office', setProps=dict(city=True),
      actors=[dict(look=GURU, x=300, y=1650, s=0.9, mood='happy', pose='both')],
      items=[dict(type='phone', x=760, y=1100, s=1.6, at=W[29], bob=6),
             dict(type='ribbon', text='formation 997 €', color='red', x=760, y=720, at=W[33]),
             dict(type='text', text='STOP', x=540, y=420, size=130, color='red', at=W[35]),
             dict(type='cross', x=760, y=1000, w=300, at=W[35])])
# 3. ce qui sépare réellement les classes
scene(W[36], W[53], 'pyramid',
      cam=[dict(t=W[36], level='all'), dict(t=W[48], level=4, y=floorY(4), s=1.25, d=0.8)],
      items=[dict(type='text', text='SORTIR DE', x=540, y=300, size=90, color='white', at=W[39]),
             dict(type='text', text='LA PAUVRETÉ', x=540, y=410, size=100, color='yellow', at=W[42]),
             dict(type='box', x=540, y=floorY(1), w=1070, h=230, at=W[45], until=W[48]),
             dict(type='question', screen=True, x=880, y=900, w=1.0, at=W[48], bob=10),
             dict(type='box', x=540, y=floorY(7), w=480, h=230, at=W[51]),
             dict(type='ribbon', text='ce qui sépare les classes', color='navy', x=540, y=1380, at=W[48])])
# 4. deux personnes, même salaire
scene(W[53], W[66], 'street',
      actors=[dict(look=LEA, x=260, y=1700, s=0.85, at=W[54], mood='happy'),
              dict(look=SAM, x=820, y=1700, s=0.85, at=W[54] + 0.2, mood='neutral')],
      items=[dict(type='text', text='MÊME SALAIRE', x=540, y=380, size=100, color='yellow', at=W[58]),
             dict(type='envelope', label='2 000 €', x=260, y=900, w=240, at=W[62]),
             dict(type='envelope', label='2 000 €', x=820, y=900, w=240, at=W[62] + 0.15),
             dict(type='text', text='=', x=540, y=930, size=150, color='white', at=W[63])])
# 5. Léa dépense 1 950 € : voiture à crédit, iPhone, livraisons
scene(W[66], W[88], 'street',
      actors=[dict(look=LEA, x=300, y=1700, s=0.85, mood='happy', moods=[dict(t=W[84], mood='happy', pose='both')])],
      items=[dict(type='text', text='DÉPENSE 1 950 €', x=540, y=340, size=86, color='red', at=W[69]),
             coin(300, 980, W[69], move=[W[70], W[70] + 0.5, 760, 1350], outAt=W[70] + 0.55),
             coin(340, 980, W[70], move=[W[71], W[71] + 0.5, 760, 1350], outAt=W[71] + 0.55),
             dict(type='car', x=760, y=1450, w=1.6, at=W[77]),
             dict(type='contract', label='CRÉDIT', x=900, y=1000, w=150, at=W[79]),
             dict(type='phone', x=640, y=760, s=1.0, at=W[82]),
             dict(type='plate', x=880, y=740, s=1.0, at=W[85]),
             dict(type='ribbon', text='livraison', color='orange', x=880, y=600, size=28, at=W[86])])
# 6. Sam dépense 1 500 € et garde 500 €
scene(W[88], W[99], 'street',
      actors=[dict(look=SAM, x=820, y=1700, s=0.85, mood='neutral', moods=[dict(t=W[96], mood='happy')])],
      items=[dict(type='text', text='DÉPENSE 1 500 €', x=540, y=340, size=86, color='white', at=W[90]),
             dict(type='piggy', x=330, y=1100, s=1.5, at=W[94]),
             coin(330, 760, W[96], w=90, move=[W[97], W[97] + 0.4, 330, 980], outAt=W[97] + 0.45),
             dict(type='text', text='+500 €', x=330, y=640, size=110, color='green', at=W[96])])
# 7. dix ans plus tard : 6 000 € contre 60 000 €
scene(W[99], W[122], 'office',
      actors=[dict(look=LEA, x=200, y=1700, s=0.7, mood='neutral', moods=[dict(t=W[114], mood='sad')]),
              dict(look=SAM, x=880, y=1700, s=0.7, mood='neutral', moods=[dict(t=W[117], mood='happy', pose='both')])],
      items=[dict(type='calendar', label='DANS', value='10 ANS', x=540, y=520, w=280, at=W[102]),
             dict(type='ribbon', text='sans les intérêts', color='navy', x=540, y=330, at=W[106]),
             dict(type='bar', x=540, y=900, s=1.4, w=560, left='LÉA', right='6 000 €', at=W[109], fill=[W[113], W[114] + 0.3, 0, 0.1]),
             dict(type='bar', x=540, y=1120, s=1.4, w=560, left='SAM', right='60 000 €', at=W[116], fill=[W[117], W[118] + 0.5, 0, 1])])
# 8. pourtant la même somme gagnée
scene(W[122], W[130], 'street',
      actors=[dict(look=LEA, x=260, y=1700, s=0.85, mood='sad'), dict(look=SAM, x=820, y=1700, s=0.85, mood='happy')],
      items=[dict(type='text', text='LA MÊME', x=540, y=380, size=120, color='white', at=W[127]),
             dict(type='text', text='SOMME', x=540, y=510, size=140, color='yellow', at=W[129]),
             dict(type='money', x=260, y=1000, w=0.8, at=W[125]),
             dict(type='money', x=820, y=1000, w=0.8, at=W[125] + 0.15)])
# 9. économiser ne suffit pas toujours
scene(W[130], W[145], 'tinroom',
      actors=[dict(look=HERO, x=760, y=1720, s=0.85, mood='neutral', moods=[dict(t=W[141], mood='sad', pose='shrug')])],
      items=[dict(type='piggy', x=300, y=1000, s=1.3, at=W[131]),
             dict(type='question', x=420, y=760, w=0.7, at=W[133], bob=8),
             dict(type='ribbon', text='ça ne suffit pas toujours', color='red', x=540, y=400, at=W[133]),
             dict(type='bar', x=540, y=640, s=1.3, w=560, left='REVENUS', right='BESOINS', at=W[138], fill=[W[139], W[141], 0, 0.97])])
# 10. augmenter la valeur de ton travail : compétences mieux payées
scene(W[145], W[163], 'office',
      actors=[dict(look=HERO, x=300, y=1700, s=0.85, mood='neutral', moods=[dict(t=W[160], mood='happy', pose='both')])],
      items=[dict(type='briefcase', x=760, y=1150, s=1.3, at=W[155]),
             dict(type='arrow', x=900, y=1000, w=110, at=W[150], bob=8),
             dict(type='text', text='LA VALEUR DE TON TRAVAIL', x=540, y=360, size=64, color='yellow', at=W[152]),
             dict(type='gradcap', x=700, y=760, s=1.3, at=W[160]),
             dict(type='ribbon', text='compétences mieux payées', color='green', x=540, y=500, at=W[161])])
# 11. la méthode en 3 étapes : réserve, dettes, actifs
scene(W[163], W[191], 'office', setProps=dict(city=True),
      actors=[dict(look=HERO, x=860, y=1650, s=0.8, mood='happy')],
      items=[dict(type='text', text='1', x=110, y=620, size=110, color='yellow', at=W[167]),
             dict(type='safe', x=300, y=600, s=0.9, at=W[169]),
             dict(type='ribbon', text='réserve', color='blue', x=560, y=580, at=W[169]),
             dict(type='text', text='2', x=110, y=900, size=110, color='yellow', at=W[172]),
             dict(type='contract', label='DETTES', x=300, y=880, w=140, at=W[174], crossAt=W[175], crossW=150, crossY=-20),
             dict(type='ribbon', text='moins de dettes', color='red', x=560, y=860, at=W[174]),
             dict(type='text', text='3', x=110, y=1180, size=110, color='yellow', at=W[182]),
             dict(type='building', x=300, y=1240, w=0.5, at=W[185]),
             dict(type='ribbon', text='des actifs', color='green', x=560, y=1140, at=W[185]),
             coin(420, 1180, W[188], w=60, move=[W[188], W[189] + 0.4, 560, 1300], outAt=W[190])])
# 12. dépendre uniquement du salaire : perdre l'emploi = tout s'écroule
scene(W[191], W[209], 'living',
      actors=[dict(look=HERO, x=820, y=1720, s=0.85, mood='neutral', moods=[dict(t=W[199], mood='surprised', pose='both'), dict(t=W[205], mood='sad')])],
      items=[dict(type='envelope', label='SALAIRE', x=330, y=760, w=240, at=W[194], outAt=W[200]),
             dict(type='ribbon', text='un seul revenu', color='orange', x=540, y=400, at=W[195]),
             dict(type='briefcase', x=330, y=760, s=1.2, at=W[200], crossAt=W[201], crossW=180, crossY=-30),
             dict(type='balance', x=420, y=1300, s=1.1, at=W[202], left='SALAIRE', right='FACTURES', tiltAt=W[205], tilt=22)])
# 13. personne n'est à l'abri, pas les mêmes chances
scene(W[209], W[228], 'pyramid',
      cam=[dict(t=W[209], level='all'), dict(t=W[221], level='all', s=1.06, d=0.6)],
      actors=[dict(look=LEA, x=330, y=floorY(1) + 100, s=0.45, at=W[221]),
              dict(look=SAM, x=640, y=floorY(3) + 100, s=0.45, at=W[221] + 0.2),
              dict(look=GURU, x=540, y=floorY(6) + 100, s=0.45, at=W[221] + 0.4)],
      items=[dict(type='text', text='PERSONNE', x=540, y=220, size=100, color='white', at=W[210]),
             dict(type='text', text="N'EST À L'ABRI", x=540, y=330, size=90, color='red', at=W[214]),
             dict(type='ribbon', text='pas les mêmes chances', color='navy', x=540, y=1390, at=W[226])])
# 14. la vraie liberté financière
scene(W[228], W[248], 'hills',
      actors=[dict(look=HERO, x=760, y=1660, s=0.85, mood='neutral', moods=[dict(t=W[236], mood='happy', pose='both')])],
      items=[dict(type='text', text='LA VRAIE', x=540, y=330, size=100, color='white', at=W[229]),
             dict(type='text', text='LIBERTÉ', x=540, y=450, size=140, color='green', at=W[231]),
             dict(type='sun', x=880, y=260, at=W[232]),
             dict(type='calendar', label='CHAQUE JOUR', value='', x=300, y=900, w=240, at=W[241], crossAt=W[237] + 1.2, crossW=200, crossY=0),
             dict(type='ribbon', text='plus obligé de travailler pour survivre', color='navy', x=540, y=580, size=28, at=W[237])])
# 15. outro — combien de mois sans salaire ?
scene(W[248], j.dur, 'pyramid',
      cam=[dict(t=W[248], level='all'), dict(t=W[256], level='all', s=1.06, d=0.6)],
      items=[dict(type='text', text='ET TOI ?', x=540, y=300, size=140, color='yellow', at=W[248]),
             dict(type='text', text='COMBIEN DE MOIS', x=540, y=440, size=84, color='white', at=W[250]),
             dict(type='text', text='SANS SALAIRE ?', x=540, y=550, size=96, color='red', at=W[256]),
             dict(type='calendar', label='MOIS', value='?', screen=True, x=540, y=880, w=260, at=W[252], wiggle=3),
             dict(type='subscribe', x=540, y=1150, at=W[254]),
             dict(type='arrow', screen=True, x=930, y=1210, w=90, at=W[257], bob=10),
             dict(type='box', screen=True, x=540, y=1150, w=470, h=170, at=W[258]),
             dict(type='text', text='DEMAIN ?', x=540, y=1380, size=80, color='yellow', at=W[259])])
j.save()
