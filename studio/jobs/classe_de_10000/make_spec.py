# Fiche de montage — VERSION ALLEMANDE — « 5 Schichten verlieren 10.000 € »
# Différente de la version française (1 000 €) : chaque niveau est montré dans SON décor,
# une jauge « SCHADEN » mesure les dégâts (100 % → presque 0), un billet tombe à travers la pyramide.
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../tools'))
from classe_spec import Job, floorY
j = Job(__file__); W = j.W; scene = j.scene
for w in j.words:                                   # affichage allemand : 10000 → 10.000
    if w['w'] == '10000': w['w'] = '10.000'
U1 = {"shirt": "grey", "hair": "long", "skin": 2}
U2 = {"shirt": "green", "hair": "short", "skin": 3}
U3 = {"shirt": "yellow", "hair": "curly", "skin": 1, "glasses": True}
U4 = {"shirt": "purple", "hair": "bun", "skin": 3, "glasses": True}
U5 = {"shirt": "white", "jacket": "#8A62C9", "tie": True, "hair": "short", "hairColor": "#C9C9C9", "skin": 5}
NOTE = lambda x, y, at, **k: dict(type='banknote', value='10.000 €', x=x, y=y, at=at, **k)
def title(t, n, name, color='yellow'):
    return [dict(type='text', text=f'STUFE {n}', x=540, y=300, size=90, color='white', at=t),
            dict(type='text', text=name, x=540, y=420, size=96 if len(name) < 13 else 76, color=color, at=t + 0.3)]
def meter(t0, t1, p, at, final=None, y=1150):
    d = dict(type='meter', screen=True, x=540, y=y, s=1.25, at=at, fill=[t0, t1, 0, p])
    if final: d['final'] = final
    return d

# 1. HOOK — pyramide, les 5 étages s'allument un par un, le billet de 10.000 € tremble puis tombe
scene(0, W[16], 'pyramid',
      cam=[dict(t=0, level='all', s=1.3), dict(t=0.1, level='all', d=0.5)],
      items=[NOTE(540, 330, 0.05, screen=True, w=1.05, wiggle=0, bob=8, move=[W[14], W[15] + 0.3, 540, 2300]),
             dict(type='arrow', screen=True, x=900, y=330, w=90, rot=-90, at=0.3, bob=10, until=W[14]),
             dict(type='box', screen=True, x=540, y=330, w=470, h=250, at=0.7, until=W[14])] +
            [dict(type='box', x=540, y=floorY(n), w=1070 - (n - 1) * 100, h=230, at=W[4] + (n - 1) * 0.3, until=W[12]) for n in range(1, 6)] +
            [dict(type='text', text='5 MENSCHEN', x=540, y=560, size=96, color='white', at=W[4], until=W[10]),
             dict(type='text', text='5 SCHICHTEN', x=540, y=680, size=96, color='yellow', at=W[9], until=W[10]),
             dict(type='text', text='MORGEN', x=540, y=560, size=110, color='white', at=W[10]),
             dict(type='text', text='PLÖTZLICH', x=540, y=680, size=110, color='white', at=W[11]),
             dict(type='arrow', screen=True, x=180, y=330, w=90, rot=90, at=W[12], bob=10, until=W[14]),
             dict(type='text', text='10.000 € WEG?', x=540, y=760, size=104, color='red', at=W[14])])
# 2. STUFE 1 — Unterschicht : la jauge explose à 100 %
scene(W[16], W[33], 'favela',
      actors=[dict(look=U1, x=800, y=1700, s=0.85, mood='neutral', moods=[dict(t=W[24], mood='surprised', pose='both'), dict(t=W[31], mood='sad')])],
      items=title(W[16], 1, 'UNTERSCHICHT', 'red') + [
             NOTE(300, 800, W[24], w=0.9, wiggle=3),
             meter(W[26], W[28], 1.0, W[25]),
             dict(type='text', text='AUF DEN KOPF!', x=540, y=1000, size=84, color='red', at=W[31])])
scene(W[33], W[53], 'street',
      actors=[dict(look=U1, x=820, y=1700, s=0.85, mood='sad', moods=[dict(t=W[52], mood='surprised', pose='shrug')])],
      items=[dict(type='contract', label='SCHULDEN', x=200, y=760, w=170, at=W[44]),
             dict(type='contract', label='SCHULDEN', x=360, y=790, w=170, at=W[44] + 0.2),
             dict(type='contract', label='SCHULDEN', x=520, y=760, w=170, at=W[44] + 0.4),
             dict(type='ribbon', text='jahrelange Schulden', color='red', x=540, y=440, at=W[43]),
             dict(type='house', x=330, y=1250, w=1.1, at=W[47], crossAt=W[48] + 0.2, crossW=210, crossY=-80),
             dict(type='text', text='OBDACHLOS', x=540, y=560, size=110, color='red', at=W[52])])
# 3. STUFE 2 — Arbeiterklasse
scene(W[53], W[73], 'office',
      actors=[dict(look=U2, x=300, y=1700, s=0.85, mood='neutral', moods=[dict(t=W[68], mood='happy')])],
      items=title(W[53], 2, 'ARBEITERKLASSE') + [
             dict(type='calendar', label=d, value='✓', x=180 + i * 180, y=640, w=160, at=W[59] + i * 0.15) for i, d in enumerate(['MO', 'DI', 'MI', 'DO', 'FR'])] + [
             dict(type='piggy', x=740, y=1060, s=1.3, at=W[66]),
             dict(type='coin', label='€', x=740, y=800, w=80, at=W[68], move=[W[70], W[70] + 0.4, 740, 1000], outAt=W[70] + 0.45),
             dict(type='coin', label='€', x=780, y=800, w=80, at=W[71], move=[W[72], W[72] + 0.4, 740, 1000], outAt=W[72] + 0.45)])
scene(W[73], W[82], 'office',
      actors=[dict(look=U2, x=800, y=1700, s=0.85, mood='surprised', moods=[dict(t=W[81], mood='sad', pose='both')])],
      items=[NOTE(300, 640, W[73], w=0.85),
             dict(type='piggy', x=300, y=980, s=1.3, at=W[73] + 0.2, crossAt=W[81], crossW=190, crossY=-70),
             dict(type='ribbon', text='mehrere Jahre Ersparnisse', color='orange', x=540, y=420, at=W[77]),
             meter(W[77], W[79], 0.7, W[76])])
scene(W[82], W[95], 'market', setProps=dict(label='SUPERMARKT'),
      actors=[dict(look=U2, x=330, y=1720, s=0.85, pose='hold', mood='sad')],
      items=[dict(type='bubble', inner='beach', inner_s=0.9, x=720, y=760, w=400, at=W[83], crossAt=W[85], crossW=230, crossY=0, outAt=W[88]),
             dict(type='ribbon', text='Urlaub fällt aus', color='blue', x=540, y=400, at=W[84]),
             dict(type='coin', label='1c', x=740, y=1000, w=200, at=W[92], spin=360),
             dict(type='text', text='JEDER CENT', x=540, y=520, size=100, color='yellow', at=W[92])])
# 4. STUFE 3 — Mittelschicht
scene(W[95], W[109], 'suburb',
      actors=[dict(look=U3, x=860, y=1660, s=0.85, mood='happy')],
      items=title(W[95], 3, 'MITTELSCHICHT') + [
             dict(type='envelope', label='GEHALT', x=260, y=820, w=230, at=W[102]),
             dict(type='car', x=320, y=1480, w=1.1, at=W[105]),
             dict(type='safe', x=560, y=1000, s=0.9, at=W[108])])
scene(W[109], W[128], 'living',
      actors=[dict(look=U3, x=800, y=1720, s=0.85, mood='neutral', moods=[dict(t=W[115], mood='sad', pose='both'), dict(t=W[122], mood='neutral', pose='shrug')])],
      items=[NOTE(330, 640, W[109], w=0.8, move=[W[113], W[113] + 0.5, 330, -200]),
             meter(W[113], W[115], 0.35, W[112], y=880),
             dict(type='text', text='VERDAMMT WEH', x=540, y=460, size=96, color='red', at=W[115]),
             dict(type='shield', x=300, y=1180, s=1.1, at=W[122]),
             dict(type='calendar', label='ANSCHAFFUNG', value='→', x=560, y=1180, w=220, at=W[126], move=[W[127], W[127] + 0.6, 700, 1180]),
             dict(type='ribbon', text='später kaufen', color='navy', x=540, y=1380, at=W[127])])
# 5. STUFE 4 — Oberschicht
scene(W[128], W[145], 'office', setProps=dict(city=True),
      actors=[dict(look=U4, x=300, y=1650, s=0.85, mood='happy')],
      items=title(W[128], 4, 'OBERSCHICHT') + [
             dict(type='money', x=720, y=760, w=0.9, at=W[137]),
             dict(type='chart', x=760, y=1080, s=0.9, at=W[140]),
             dict(type='building', x=560, y=1240, w=0.6, at=W[143]),
             dict(type='building', x=900, y=1240, w=0.6, color='#3D7FD1', at=W[144])])
scene(W[145], W[156], 'office', setProps=dict(city=True),
      actors=[dict(look=U4, x=800, y=1650, s=0.85, mood='neutral', moods=[dict(t=W[150], mood='sad', pose='shrug'), dict(t=W[154], mood='happy')])],
      items=[NOTE(330, 640, W[145], w=0.7, move=[W[148], W[148] + 0.5, 330, -200]),
             meter(W[148], W[149], 0.05, W[147], y=880),
             dict(type='text', text='ÄRGERLICH', x=540, y=460, size=110, color='yellow', at=W[150]),
             dict(type='check', x=330, y=1150, w=120, at=W[155]),
             dict(type='ribbon', text='Lebensstandard bleibt', color='green', x=540, y=1380, at=W[153])])
# 6. STUFE 5 — Superreichen : tout en haut de la pyramide
scene(W[156], W[171], 'pyramid',
      cam=[dict(t=W[156], level=6.7, y=floorY(6.7) - 40, s=2.1), dict(t=W[163], level=6.7, y=floorY(6.7) - 40, s=2.4, d=0.6)],
      actors=[dict(look=U5, screen=True, x=820, y=1620, s=0.9, at=W[160], mood='happy')],
      items=title(W[156], 5, 'SUPERREICHEN') + [
             dict(type='text', text='100 MILLIONEN €', x=540, y=880, size=100, color='yellow', at=W[168]),
             dict(type='money', screen=True, x=330, y=1180, w=1.1, at=W[169], bob=6)])
# 7. la comparaison : 10.000 € sur 100 M = 1 € sur 10.000 € (balance à l'équilibre)
scene(W[171], W[190], 'office',
      items=[dict(type='text', text='VERHÄLTNISMÄSSIG', x=540, y=380, size=78, color='white', at=W[179]),
             dict(type='balance', x=540, y=1240, s=1.5, at=W[171], left='10.000 €', right='1 €', tilt=0),
             dict(type='text', text='VON 100 MIO', x=230, y=1330, size=52, color='yellow', at=W[175]),
             dict(type='text', text='VON 10.000 €', x=850, y=1330, size=52, color='yellow', at=W[187]),
             dict(type='text', text='=', x=540, y=700, size=170, color='yellow', at=W[173]),
             dict(type='banknote', value='10.000 €', screen=True, x=230, y=920, w=0.55, at=W[177], bob=5),
             dict(type='ribbon', text='gerade einmal', color='navy', x=540, y=520, at=W[181]),
             dict(type='coin', label='1€', screen=True, x=850, y=920, w=130, at=W[183], bob=5),
             dict(type='check', screen=True, x=540, y=900, w=110, at=W[189])])
# 8. la différence décisive : le niveau de dégâts sur chaque étage
scene(W[190], W[201], 'pyramid',
      cam=[dict(t=W[190], level='all', s=1.0), dict(t=W[199], level='all', s=1.08, d=0.8)],
      items=[dict(type='text', text='DER ENTSCHEIDENDE', x=540, y=150, size=70, color='white', at=W[195]),
             dict(type='text', text='UNTERSCHIED', x=540, y=250, size=96, color='yellow', at=W[197])] +
            [dict(type='ribbon', text=v, color=c, x=900, y=floorY(n) - 60, size=34, at=W[193] + (n - 1) * 0.35)
             for n, v, c in [(1, '100 %', 'red'), (2, '70 %', 'orange'), (3, '35 %', 'orange'), (4, '5 %', 'green'), (5, '0,01 %', 'green')]])
# 9. la vraie richesse : ce que tu peux perdre sans que ta vie change
scene(W[201], W[213], 'office', setProps=dict(city=True),
      actors=[dict(look=U5, x=320, y=1650, s=0.85, mood='happy')],
      items=[dict(type='text', text='WAHRER', x=540, y=360, size=110, color='white', at=W[201]),
             dict(type='text', text='REICHTUM', x=540, y=480, size=130, color='yellow', at=W[202]),
             dict(type='money', x=760, y=1000, w=1.0, at=W[211]),
             dict(type='ribbon', text='nicht nur kaufen…', color='navy', x=540, y=620, at=W[207])])
scene(W[213], W[227], 'pyramid',
      cam=[dict(t=W[213], level=5, y=floorY(5) - 60, s=1.9), dict(t=W[219], level=5, y=floorY(5) - 60, s=2.2, d=0.5)],
      items=[dict(type='text', text='SONDERN WIE VIEL', x=540, y=360, size=84, color='white', at=W[213]),
             dict(type='text', text='DU VERLIEREN KANNST', x=540, y=470, size=78, color='red', at=W[218]),
             NOTE(540, 820, W[219], screen=True, w=0.8, move=[W[220], W[221] + 0.3, 1100, 500]),
             dict(type='shield', screen=True, x=540, y=1060, s=1.3, at=W[223]),
             dict(type='check', screen=True, x=700, y=980, w=110, at=W[226])])
# 10. outro — und du ?
scene(W[227], j.dur, 'pyramid',
      cam=[dict(t=W[227], level='all'), dict(t=W[236], level='all', s=1.06, d=0.6)],
      items=[dict(type='text', text='UND DU?', x=540, y=300, size=140, color='yellow', at=W[227]),
             dict(type='text', text='AUF WELCHER STUFE', x=540, y=440, size=76, color='white', at=W[229]),
             dict(type='text', text='WÄRST DU?', x=540, y=550, size=96, color='yellow', at=W[232]),
             NOTE(540, 300, W[236], screen=True, w=0.7, move=[W[238], W[240] + 0.3, 540, 2300]),
             dict(type='subscribe', label='FOLGEN', x=540, y=1120, at=W[234]),
             dict(type='arrow', screen=True, x=930, y=1180, w=90, at=W[238], bob=10),
             dict(type='box', screen=True, x=540, y=1120, w=470, h=170, at=W[240])])
j.save()
