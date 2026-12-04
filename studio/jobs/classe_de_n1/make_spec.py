# Fiche de montage — VERSION ALLEMANDE — Stufe 1 : extreme Armut (héroïne : Lena)
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../tools'))
from classe_spec import Job, floorY
j = Job(__file__); W = j.W; scene = j.scene
LENA = {"shirt": "purple", "hair": "long", "skin": 3}
RICH = {"shirt": "navy", "tie": True, "glasses": True, "skin": 0, "hair": "short"}

# 1. HOOK — pyramide + Lena devant, flèche dans la 1re seconde, plongée au niveau 1
scene(0, W[15], 'pyramid',
      cam=[dict(t=0, level=6.6, s=2.4), dict(t=0.12, level='all', d=0.45), dict(t=W[8], level=1, y=floorY(1) - 60, s=2.2, d=0.45)],
      actors=[dict(look=LENA, screen=True, x=800, y=1600, s=0.95, at=0.05, mood='sad', moods=[dict(t=W[11], mood='surprised', pose='both')])],
      items=[dict(type='text', text='WIE SIEHT', x=540, y=330, size=100, color='yellow', at=0.05),
             dict(type='text', text='DEIN LEBEN AUS?', x=540, y=450, size=92, color='white', at=W[2]),
             dict(type='arrow', screen=True, x=530, y=1230, w=100, rot=90, at=0.3, bob=12, until=W[8]),
             dict(type='box', x=540, y=floorY(1), w=760, h=230, at=W[5], until=W[8]),
             dict(type='faucet', screen=True, x=150, y=950, s=1.3, at=W[11], crossAt=W[13], crossW=150, crossY=-60),
             dict(type='plate', screen=True, x=380, y=950, s=1.3, at=W[11] + 0.15, crossAt=W[13] + 0.1, crossW=150, crossY=-40),
             dict(type='bulb', screen=True, x=620, y=950, s=1.3, at=W[11] + 0.3, crossAt=W[13] + 0.2, crossW=150, crossY=-70)])
# 2. Willkommen auf Stufe 1
scene(W[15], W[24], 'pyramid',
      cam=[dict(t=W[15], level='all'), dict(t=W[18], level=1, y=floorY(1) - 130, s=2.3, d=0.45)],
      items=[dict(type='text', text='WILLKOMMEN', x=540, y=420, size=96, color='yellow', at=W[15], until=W[19]),
             dict(type='text', text='STUFE 1', x=540, y=880, size=80, color='white', at=W[18] + 0.3),
             dict(type='ribbon', text='gesellschaftliche Pyramide', color='navy', x=540, y=560, at=W[21]),
             dict(type='text', text='EXTREME', x=540, y=1030, size=120, color='yellow', at=W[22]),
             dict(type='text', text='ARMUT', x=540, y=1180, size=130, color='red', at=W[23])])
# 3. le plus grand rêve : ni voiture de sport, ni villa, ni Maldives
scene(W[24], W[42], 'suburb',
      actors=[dict(look=LENA, x=300, y=1660, s=0.9, mood='happy', moods=[dict(t=W[36], mood='neutral')])],
      items=[dict(type='ribbon', text='dein größter Traum', color='purple', x=540, y=400, at=W[29]),
             dict(type='bubble', inner='car', inner_s=1.9, x=690, y=880, w=420, at=W[31], until=W[33], crossAt=W[32] + 0.4, crossW=240, crossY=0),
             dict(type='bubble', inner='mansion', inner_s=0.75, x=690, y=880, w=420, at=W[33], until=W[37], crossAt=W[34] + 0.4, crossW=240, crossY=0),
             dict(type='bubble', inner='beach', inner_s=0.9, x=690, y=880, w=420, at=W[37], crossAt=W[41] + 0.3, crossW=240, crossY=0),
             dict(type='ribbon', text='Sportwagen', color='red', x=690, y=1190, size=28, at=W[32], until=W[33]),
             dict(type='ribbon', text='Villa', color='orange', x=690, y=1190, size=28, at=W[34], until=W[37]),
             dict(type='ribbon', text='Malediven', color='blue', x=690, y=1190, size=28, at=W[41])])
# 4. juste vivre sans se soucier de l'argent chaque jour
scene(W[42], W[59], 'tinroom',
      actors=[dict(look=LENA, x=540, y=1720, s=0.9, mood='neutral', moods=[dict(t=W[53], mood='sad')])],
      items=[dict(type='ribbon', text='einfach nur leben', color='green', x=540, y=400, at=W[44]),
             dict(type='calendar', label='JEDEN TAG', value='', x=250, y=760, w=230, at=W[51]),
             dict(type='storm', x=700, y=760, s=0.9, at=W[53]),
             dict(type='coin', label='1€', x=700, y=1000, w=90, at=W[55], bob=8),
             dict(type='ribbon', text='Sorgen ums Geld', color='red', x=540, y=500, at=W[53])])
# 5. frigo presque vide / vêtements portés jusqu'à l'usure
scene(W[59], W[64], 'living',
      actors=[dict(look=LENA, x=800, y=1720, s=0.85, mood='sad')],
      items=[dict(type='fridgeopen', x=380, y=1640, s=1.5, at=W[60]),
             dict(type='text', text='FAST LEER', x=420, y=880, size=110, color='red', at=W[62])])
scene(W[64], W[71], 'tinroom',
      items=[dict(type='tshirt', x=540, y=1150, s=2.2, at=W[64], holes=0, until=W[66]),
             dict(type='tshirt', x=540, y=1150, s=2.2, at=W[66], holes=1, noPop=True, until=W[68]),
             dict(type='tshirt', x=540, y=1150, s=2.2, at=W[68], holes=2, noPop=True, wiggle=1, until=W[70]),
             dict(type='tshirt', x=540, y=1150, s=2.2, at=W[70], holes=3, noPop=True, wiggle=2),
             dict(type='ribbon', text='bis sie auseinanderfällt', color='orange', x=540, y=430, at=W[68])])
# 6. chaque course = un calcul
scene(W[71], W[78], 'market', setProps=dict(label='SUPERMARKT'),
      actors=[dict(look=LENA, x=330, y=1720, s=0.85, pose='hold', mood='surprised')],
      items=[dict(type='ribbon', text='jeder Einkauf', color='red', x=540, y=330, at=W[72]),
             dict(type='calc', x=740, y=1180, s=1.2, at=W[75]),
             dict(type='pricetag', value='2,49 €', x=650, y=650, s=1.1, at=W[76], bob=6),
             dict(type='pricetag', value='0,99 €', x=860, y=760, s=1.1, at=W[76] + 0.2, bob=6),
             dict(type='text', text='+  −  = ?', x=540, y=520, size=90, color='yellow', at=W[77])])
# 7. les autres choisissent un restaurant pour le week-end
scene(W[78], W[88], 'office', setProps=dict(city=True),
      actors=[dict(look=RICH, x=360, y=1650, s=0.85, mood='happy')],
      items=[dict(type='bubble', inner='cake', inner_s=1.0, x=720, y=820, w=420, at=W[81]),
             dict(type='ribbon', text='welches Restaurant?', color='blue', x=540, y=420, at=W[83]),
             dict(type='ribbon', text='am Wochenende', color='purple', x=720, y=1130, size=28, at=W[86])])
# 8. elle : 3 repas par jour ?
scene(W[88], W[100], 'tinroom',
      actors=[dict(look=LENA, x=540, y=1720, s=0.85, mood='sad', pose='shrug')],
      items=[dict(type='text', text='UND DU?', x=540, y=440, size=100, color='white', at=W[89], until=W[94]),
             dict(type='plate', x=230, y=950, s=1.9, at=W[94]),
             dict(type='plate', x=540, y=950, s=1.9, at=W[95]),
             dict(type='plate', x=850, y=950, s=1.9, at=W[95] + 0.25, crossAt=W[98], crossW=230, crossY=-40),
             dict(type='text', text='3 MAHLZEITEN?', x=540, y=560, size=90, color='yellow', at=W[94]),
             dict(type='question', x=850, y=700, w=0.7, at=W[99], bob=8)])
# 9. le piège : la pauvreté se renforce elle-même
scene(W[100], W[114], 'pyramid',
      cam=[dict(t=W[100], level=1.5, y=floorY(1.5) - 60, s=2.0), dict(t=W[106], level=1.5, y=floorY(1.5) - 60, s=2.25, d=0.5)],
      items=[dict(type='text', text='DAS PERFIDE', x=540, y=520, size=100, color='white', at=W[103]),
             dict(type='box', x=540, y=floorY(1), w=760, h=230, at=W[106]),
             dict(type='text', text='AN DER ARMUT', x=540, y=640, size=84, color='red', at=W[106]),
             dict(type='cyclearrow', screen=True, x=540, y=1000, w=1.1, at=W[111], spin=1),
             dict(type='ribbon', text='sie verstärkt sich selbst', color='red', x=540, y=1180, at=W[112])])
# 10. la machine à laver tombe en panne
scene(W[114], W[125], 'living',
      actors=[dict(look=LENA, x=800, y=1720, s=0.85, mood='neutral', moods=[dict(t=W[117], mood='surprised', pose='both'), dict(t=W[122], mood='sad', pose='shrug')])],
      items=[dict(type='washer', x=360, y=1520, s=1.6, at=W[115], wiggle=3),
             dict(type='storm', x=360, y=800, s=0.8, at=W[117]),
             dict(type='text', text='KAPUTT', x=540, y=520, size=120, color='red', at=W[117]),
             dict(type='ribbon', text='keine neue', color='navy', x=540, y=650, at=W[122])])
# 11. laverie chaque semaine = plus cher à long terme
scene(W[125], W[140], 'street',
      actors=[dict(look=LENA, x=260, y=1700, s=0.8, pose='hold', mood='sad')],
      items=[dict(type='ribbon', text='Waschsalon', color='blue', x=540, y=380, at=W[131]),
             dict(type='washer', x=560, y=1200, s=1.4, at=W[129]),
             dict(type='washer', x=860, y=1200, s=1.4, at=W[131]),
             dict(type='calendar', label='JEDE WOCHE', value='', x=700, y=650, w=230, at=W[128]),
             dict(type='coin', label='4€', x=300, y=1050, w=80, at=W[131], move=[W[132], W[132] + 0.5, 560, 1000], outAt=W[132] + 0.55),
             dict(type='coin', label='4€', x=300, y=1050, w=80, at=W[133], move=[W[134], W[134] + 0.5, 850, 1000], outAt=W[134] + 0.55),
             dict(type='text', text='MEHR GELD', x=540, y=520, size=110, color='red', at=W[136])])
# 12. sans réserve, une petite facture = catastrophe
scene(W[140], W[151], 'hills',
      actors=[dict(look=LENA, x=760, y=1660, s=0.85, mood='neutral', moods=[dict(t=W[149], mood='surprised', pose='both'), dict(t=W[150] + 0.1, mood='sad', pose='shrug')])],
      items=[dict(type='piggy', x=280, y=900, s=1.1, at=W[142], crossAt=W[142] + 0.4, crossW=170, crossY=-80, outAt=W[146]),
             dict(type='ribbon', text='keine Rücklagen', color='red', x=540, y=420, at=W[142], until=W[146]),
             dict(type='contract', label='RECHNUNG', x=300, y=900, w=190, at=W[147], wiggle=3),
             dict(type='storm', x=560, y=640, s=1.2, at=W[149]),
             dict(type='text', text='KATASTROPHE', x=540, y=380, size=96, color='red', at=W[149])])
# 13. les riches investissent et font grossir leur fortune
scene(W[151], W[164], 'office', setProps=dict(city=True),
      actors=[dict(look=RICH, x=300, y=1650, s=0.85, mood='happy')],
      items=[dict(type='ribbon', text='wohlhabende Menschen', color='navy', x=540, y=380, at=W[153]),
             dict(type='money', x=640, y=1060, w=1.0, at=W[156]),
             dict(type='chart', x=760, y=820, s=1.1, at=W[157]),
             dict(type='arrow', x=920, y=1000, w=110, at=W[161], bob=8),
             dict(type='ribbon', text='Vermögen aufbauen', color='green', x=700, y=520, at=W[161])])
# 14. elle : chaque euro gagné repart aussitôt
scene(W[164], W[173], 'market', setProps=dict(label='SUPERMARKT'),
      actors=[dict(look=LENA, x=300, y=1720, s=0.85, pose='hold', mood='sad')],
      items=[dict(type='coin', label='1€', x=330, y=1000, w=120, at=W[169], move=[W[170], W[170] + 0.6, 800, 1050], outAt=W[171]),
             dict(type='pasta', value='1,29 €', x=800, y=1250, s=1.2, at=W[170]),
             dict(type='text', text='SOFORT WEG', x=540, y=520, size=110, color='red', at=W[170])])
# 15. pas devenir riche : ne pas tomber plus bas
scene(W[173], W[187], 'pyramid',
      cam=[dict(t=W[173], level=1.5, y=floorY(1.5) - 60, s=2.1), dict(t=W[181], level=1, y=floorY(1) - 40, s=2.4, d=0.6), dict(t=W[186] + 0.6, level=1, y=floorY(1) - 40, s=2.7, d=0.5)],
      items=[dict(type='arrow', screen=True, x=540, y=1000, w=150, at=W[178], bob=10, until=W[181]),
             dict(type='text', text='REICH WERDEN?', x=540, y=560, size=100, color='yellow', at=W[178], until=W[181]),
             dict(type='cross', screen=True, x=540, y=900, w=280, at=W[179], until=W[181]),
             dict(type='arrow', screen=True, x=540, y=1000, w=150, rot=180, at=W[185], bob=10),
             dict(type='text', text='NICHT TIEFER', x=540, y=560, size=100, color='red', at=W[183]),
             dict(type='text', text='ABRUTSCHEN', x=540, y=680, size=100, color='red', at=W[186])])
# 16. Stufe 2 : un revenu régulier
scene(W[187], W[199], 'pyramid',
      cam=[dict(t=W[187], level=1, y=floorY(1) - 100, s=2.2), dict(t=W[189], level=2, y=floorY(2) - 60, s=2.2, d=0.5)],
      items=[dict(type='arrow', screen=True, x=1000, y=1180, w=100, at=W[189], bob=8),
             dict(type='text', text='STUFE 2', x=540, y=820, size=110, color='yellow', at=W[189] + 0.3),
             dict(type='ribbon', text='gesellschaftliche Pyramide', color='navy', x=540, y=700, at=W[191]),
             dict(type='coin', label='€', screen=True, x=300, y=1180, w=100, at=W[192]),
             dict(type='coin', label='€', screen=True, x=780, y=1180, w=100, at=W[195]),
             dict(type='envelope', label='LOHN', screen=True, x=540, y=1100, w=230, at=W[197]),
             dict(type='ribbon', text='regelmäßiges Einkommen', color='green', x=540, y=940, at=W[198])])
# 17. stabilité ≠ liberté
scene(W[199], W[209], 'office',
      actors=[dict(look=LENA, x=540, y=1700, s=0.8, mood='neutral')],
      items=[dict(type='shield', x=250, y=950, s=2.0, at=W[202]),
             dict(type='ribbon', text='Stabilität', color='blue', x=250, y=620, size=34, at=W[202]),
             dict(type='notequal', x=540, y=950, s=1.6, at=W[203]),
             dict(type='plane', x=830, y=950, w=1.7, at=W[205], bob=8),
             dict(type='ribbon', text='Freiheit', color='green', x=830, y=620, size=34, at=W[205]),
             dict(type='text', text='WELTEN', x=540, y=430, size=110, color='yellow', at=W[208])])
# 18. outro
scene(W[209], j.dur, 'pyramid',
      cam=[dict(t=W[209], level='all'), dict(t=W[214], level='all', s=1.06, d=0.6), dict(t=W[216], level='all', s=1.12, d=0.6)],
      items=[dict(type='subscribe', label='FOLGEN', x=540, y=1120, at=W[209]),
             dict(type='text', text='AUF WELCHER STUFE', x=540, y=430, size=72, color='white', at=W[213]),
             dict(type='ribbon', text='gesellschaftliche Pyramide', color='purple', x=540, y=660, at=W[218]),
             dict(type='text', text='STEHST DU?', x=540, y=790, size=110, color='yellow', at=W[219]),
             dict(type='arrow', screen=True, x=930, y=1180, w=90, at=W[212], bob=10),
             dict(type='box', screen=True, x=540, y=1120, w=470, h=170, at=W[220])])
j.save()
