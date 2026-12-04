# Fiche de montage — VERSION FRANÇAISE — « Et si 5 classes sociales perdaient 1 000 € ? »
# Mise en scène : un personnage différent par niveau, la caméra grimpe la pyramide niveau par niveau.
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../tools'))
from classe_spec import Job, floorY
j = Job(__file__); W = j.W; scene = j.scene
for w in j.words:                       # affichage : 1000 → 1 000
    if w['w'] in ('1000', '10000'): w['w'] = f"{int(w['w']):,}".replace(',', ' ')
P1 = {"shirt": "orange", "hair": "curly", "skin": 4}                       # précarité
P2 = {"shirt": "teal", "hair": "helmet", "skin": 1}                         # classe populaire
P3 = {"shirt": "blue", "hair": "bun", "skin": 3, "glasses": True}           # classe moyenne
P4 = {"shirt": "navy", "hair": "short", "skin": 2, "tie": True}             # classe aisée
P5 = {"shirt": "white", "jacket": "#1d1b1b", "hair": "bald", "skin": 5, "tie": True, "glasses": True}  # ultra-riches
NOTE = lambda x, y, at, **k: dict(type='banknote', value='1 000 €', x=x, y=y, at=at, **k)
def level_card(t0, t1, n, title, color='yellow'):
    scene(t0, t1, 'pyramid',
          cam=[dict(t=t0, level=n, y=floorY(n) - 120, s=2.0), dict(t=t0 + 0.35, level=n, y=floorY(n) - 120, s=2.35, d=0.35), dict(t=t0 + 1.0, level=n, y=floorY(n) - 120, s=2.5, d=0.8)],
          items=[dict(type='text', text=f'NIVEAU {n}', x=540, y=700, size=110, color='white', at=t0),
                 dict(type='text', text=title, x=540, y=840, size=96 if len(title) < 14 else 78, color=color, at=t0 + 0.4),
                 dict(type='box', x=540, y=floorY(n), w=(1070 - (n - 1) * 100), h=230, at=t0 + 0.15)])

# 1. HOOK — pyramide + 5 personnages, billet de 1 000 € qui s'envole
scene(0, W[17], 'pyramid',
      cam=[dict(t=0, level='all', s=1.25), dict(t=0.1, level='all', d=0.5), dict(t=W[12], level='all', s=1.08, d=0.5)],
      actors=[dict(look=p, screen=True, x=150 + i * 195, y=1240, s=0.42, at=W[4] + i * 0.12, mood='neutral',
                   moods=[dict(t=W[12] + 0.3, mood='surprised', pose='both')]) for i, p in enumerate([P1, P2, P3, P4, P5])],
      items=[dict(type='text', text='ET SI 5 PERSONNES', x=540, y=330, size=80, color='white', at=W[3]),
             NOTE(540, 640, 0.05, screen=True, w=1.0, bob=10, move=[W[15], W[16] + 0.3, 1000, -150]),
             dict(type='arrow', screen=True, x=540, y=880, w=90, rot=180, at=0.3, bob=12, until=W[12]),
             dict(type='box', screen=True, x=540, y=640, w=470, h=270, at=0.6, until=W[15]),
             dict(type='text', text='PERDAIENT', x=540, y=450, size=110, color='yellow', at=W[12]),
             dict(type='text', text='DEMAIN MATIN ?', x=540, y=900, size=84, color='red', at=W[15])])
# 2. NIVEAU 1 — la précarité
level_card(W[17], W[21], 1, 'LA PRÉCARITÉ', 'red')
scene(W[21], W[35], 'tinroom',
      actors=[dict(look=P1, x=760, y=1720, s=0.9, mood='neutral', moods=[dict(t=W[24], mood='surprised', pose='both'), dict(t=W[31], mood='sad')])],
      items=[NOTE(300, 760, W[21], move=[W[24], W[24] + 0.5, 300, -200]),
             dict(type='house', x=330, y=1120, w=1.1, at=W[32], crossAt=W[34], crossW=200, crossY=-80),
             dict(type='ribbon', text='payer le loyer', color='red', x=540, y=430, at=W[32])])
scene(W[35], W[46], 'street',
      actors=[dict(look=P1, x=300, y=1700, s=0.85, mood='sad', pose='hold')],
      items=[dict(type='contract', label='DETTES', x=650, y=760, w=180, at=W[35], wiggle=2),
             dict(type='contract', label='DETTES', x=850, y=820, w=180, at=W[37], wiggle=2),
             dict(type='ribbon', text="demander de l'aide", color='blue', x=540, y=420, at=W[40]),
             dict(type='bowl', x=700, y=1150, s=1.2, at=W[45])])
scene(W[46], W[56], 'hills',
      actors=[dict(look=P1, x=540, y=1660, s=0.85, mood='sad')],
      items=[dict(type='storm', x=540, y=640, s=1.1, at=W[50]),
             dict(type='calendar', label='MOIS', value='1', x=230, y=1000, w=200, at=W[51]),
             dict(type='calendar', label='MOIS', value='2', x=540, y=1000, w=200, at=W[51] + 0.2),
             dict(type='calendar', label='MOIS', value='3', x=850, y=1000, w=200, at=W[52]),
             dict(type='ribbon', text='plusieurs mois de ta vie', color='orange', x=540, y=380, at=W[53])])
# 3. NIVEAU 2 — la classe populaire
level_card(W[56], W[61], 2, 'CLASSE POPULAIRE', 'yellow')
scene(W[61], W[77], 'office',
      actors=[dict(look=P2, x=300, y=1700, s=0.85, mood='neutral', moods=[dict(t=W[68], mood='happy')])],
      items=[dict(type='calendar', label=d, value='✓', x=180 + i * 180, y=620, w=160, at=W[63] + i * 0.18) for i, d in enumerate(['LUN', 'MAR', 'MER', 'JEU', 'VEN'])] + [
             dict(type='piggy', x=720, y=1050, s=1.2, at=W[71]),
             dict(type='coin', label='€', x=720, y=760, w=80, at=W[73], move=[W[75], W[75] + 0.4, 720, 960], outAt=W[75] + 0.45),
             dict(type='ribbon', text="un peu d'argent de côté", color='green', x=540, y=420, at=W[74])])
scene(W[77], W[86], 'living',
      actors=[dict(look=P2, x=760, y=1720, s=0.85, mood='surprised')],
      items=[NOTE(330, 760, W[79]),
             dict(type='text', text='=', x=330, y=960, size=110, color='white', at=W[81]),
             dict(type='calendar', label="MOIS D'ÉCO.", value='×3', x=330, y=1160, w=230, at=W[84])])
scene(W[86], W[98], 'hills',
      actors=[dict(look=P2, x=760, y=1660, s=0.85, mood='sad')],
      items=[dict(type='beach', x=330, y=820, s=0.9, at=W[86], crossAt=W[88] + 0.3, crossW=240, crossY=-60, outAt=W[90]),
             dict(type='text', text='ADIEU LES VACANCES', x=540, y=430, size=80, color='red', at=W[86]),
             dict(type='pasta', value='0,89 €', x=330, y=1150, s=1.3, at=W[92], wiggle=3),
             dict(type='ribbon', text="jusqu'à la fin du mois", color='orange', x=540, y=540, at=W[93])])
# 4. NIVEAU 3 — la classe moyenne
level_card(W[98], W[103], 3, 'CLASSE MOYENNE', 'yellow')
scene(W[103], W[112], 'suburb',
      actors=[dict(look=P3, x=860, y=1660, s=0.85, mood='happy')],
      items=[dict(type='car', x=300, y=1500, w=1.0, at=W[106]),
             dict(type='check', x=300, y=1250, w=90, at=W[106] + 0.3),
             dict(type='house', x=560, y=900, w=1.0, at=W[108]),
             dict(type='piggy', x=300, y=760, s=0.9, at=W[111])])
scene(W[112], W[128], 'living',
      actors=[dict(look=P3, x=780, y=1720, s=0.85, mood='neutral', moods=[dict(t=W[115], mood='sad'), dict(t=W[121], mood='neutral', pose='shrug')])],
      items=[NOTE(330, 700, W[112], move=[W[114], W[114] + 0.5, 330, -200]),
             dict(type='text', text='DOULOUREUX', x=540, y=430, size=96, color='red', at=W[116]),
             dict(type='shield', x=330, y=1000, s=1.2, at=W[121]),
             dict(type='calendar', label='PROJETS', value='→', x=330, y=760, w=220, at=W[125], move=[W[125] + 0.2, W[126] + 0.2, 520, 760]),
             dict(type='ribbon', text='on repousse', color='navy', x=540, y=560, at=W[125])])
# 5. NIVEAU 4 — la classe aisée
level_card(W[128], W[133], 4, 'CLASSE AISÉE', 'yellow')
scene(W[133], W[146], 'office', setProps=dict(city=True),
      actors=[dict(look=P4, x=300, y=1650, s=0.85, mood='happy')],
      items=[dict(type='money', x=700, y=760, w=0.9, at=W[136]),
             dict(type='safe', x=700, y=1100, s=1.1, at=W[139]),
             dict(type='chart', x=880, y=1000, s=0.8, at=W[145]),
             dict(type='ribbon', text='revenus confortables', color='green', x=540, y=400, at=W[136]),
             dict(type='ribbon', text='épargne importante', color='blue', x=540, y=480, at=W[139])])
scene(W[146], W[157], 'office', setProps=dict(city=True),
      actors=[dict(look=P4, x=760, y=1650, s=0.85, mood='neutral', moods=[dict(t=W[152], mood='sad', pose='shrug')])],
      items=[NOTE(330, 800, W[146], w=0.7, move=[W[149], W[149] + 0.5, 330, -200]),
             dict(type='text', text='CONTRARIÉTÉ', x=540, y=440, size=96, color='yellow', at=W[152]),
             dict(type='shield', x=330, y=1080, s=1.0, at=W[154], crossAt=W[155], crossW=160, crossY=-60),
             dict(type='ribbon', text='pas une menace', color='navy', x=540, y=560, at=W[155])])
# 6. NIVEAU 5 — les ultra-riches
level_card(W[157], W[161], 5, 'LES ULTRA-RICHES', 'yellow')
scene(W[161], W[172], 'suburb',
      actors=[dict(look=P5, x=820, y=1660, s=0.85, mood='happy')],
      items=[dict(type='mansion', x=380, y=1560, w=2.0, at=W[161]),
             dict(type='pool', x=380, y=1640, w=0.8, at=W[164]),
             dict(type='text', text='100 MILLIONS €', x=540, y=430, size=100, color='yellow', at=W[169]),
             dict(type='money', x=820, y=1000, w=0.8, at=W[167])])
scene(W[172], W[189], 'office',
      items=[NOTE(260, 900, W[172], w=1.0),
             dict(type='text', text='SUR 100 M€', x=260, y=1120, size=64, color='white', at=W[175]),
             dict(type='text', text='=', x=585, y=950, size=170, color='yellow', at=W[177]),
             dict(type='coin', label='10c', x=850, y=900, w=230, at=W[182]),
             dict(type='text', text='SUR 10 000 €', x=850, y=1120, size=60, color='white', at=W[186]),
             dict(type='text', text='PROPORTIONNELLEMENT', x=540, y=420, size=64, color='white', at=W[176])])
# 7. la différence fondamentale — balayage des 5 niveaux
scene(W[189], W[202], 'pyramid',
      cam=[dict(t=W[189], level='all'), dict(t=W[194], level=2, y=floorY(2), s=1.6, d=0.6), dict(t=W[197], level=4, y=floorY(4), s=1.6, d=0.6), dict(t=W[200], level='all', d=0.5)],
      items=[dict(type='text', text='UNE DIFFÉRENCE', x=540, y=380, size=90, color='white', at=W[196]),
             dict(type='text', text='FONDAMENTALE', x=540, y=500, size=100, color='yellow', at=W[197])])
# 8. la vraie richesse : ce que tu peux perdre sans que ta vie change
scene(W[202], W[216], 'pyramid',
      cam=[dict(t=W[202], level=5, y=floorY(5) - 80, s=1.5), dict(t=W[204], level=4.5, y=floorY(4.5), s=1.8, d=0.8)],
      items=[dict(type='text', text='LA VÉRITABLE', x=540, y=380, size=96, color='white', at=W[202]),
             dict(type='text', text='RICHESSE', x=540, y=510, size=130, color='yellow', at=W[204]),
             dict(type='ribbon', text='pas seulement…', color='navy', x=540, y=640, at=W[208]),
             dict(type='money', screen=True, x=540, y=1000, w=1.4, at=W[215], bob=6),
             dict(type='text', text='ACHETER', x=540, y=1230, size=90, color='green', at=W[215])])
scene(W[216], W[229], 'pyramid',
      cam=[dict(t=W[216], level=5, y=floorY(5) - 80, s=1.9), dict(t=W[223], level=5, y=floorY(5) - 80, s=2.2, d=0.5)],
      items=[dict(type='text', text='MAIS CE QUE TU PEUX', x=540, y=400, size=74, color='white', at=W[216]),
             dict(type='text', text='PERDRE', x=540, y=520, size=130, color='red', at=W[223]),
             dict(type='shield', screen=True, x=540, y=930, s=1.2, at=W[224]),
             dict(type='check', screen=True, x=700, y=850, w=110, at=W[227])])
# 9. outro — et toi ?
scene(W[229], j.dur, 'pyramid',
      cam=[dict(t=W[229], level='all'), dict(t=W[238], level='all', s=1.06, d=0.6)],
      items=[dict(type='text', text='ET TOI ?', x=540, y=380, size=130, color='yellow', at=W[229]),
             NOTE(540, 1060, W[233], screen=True, w=0.8, move=[W[236], W[237] + 0.3, 1000, -150]),
             dict(type='text', text='À QUEL NIVEAU', x=540, y=520, size=86, color='white', at=W[238]),
             dict(type='text', text='TE SITUERAIS-TU ?', x=540, y=630, size=80, color='yellow', at=W[242]),
             dict(type='arrow', screen=True, x=930, y=1180, w=90, at=W[240], bob=10)])
j.save()
