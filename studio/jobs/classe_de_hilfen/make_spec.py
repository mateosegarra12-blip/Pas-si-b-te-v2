# Fiche de montage — ALLEMAND — « 4 finanzielle Hilfen vor Ende 2026 »
# Héroïne : Anna (mère de deux enfants), présente dès le hook ; 4 chapitres « NUMMER n ».
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../tools'))
from classe_spec import Job, floorY
j = Job(__file__); W = j.W; scene = j.scene
for w in j.words:                                   # affichage allemand : 1554 → 1.554
    if w['w'] == '1554': w['w'] = '1.554'
ANNA = {"shirt": "blue", "hair": "long", "skin": 1}
KID1 = {"shirt": "yellow", "hair": "curly", "skin": 1, "kid": True}
KID2 = {"shirt": "red", "hair": "short", "skin": 1, "kid": True}
NOTE = lambda v, x, y, at, **k: dict(type='banknote', value=v, x=x, y=y, at=at, **k)
def title(t, n, name, color='yellow'):
    return [dict(type='text', text=f'NUMMER {n}', x=540, y=300, size=90, color='white', at=t),
            dict(type='text', text=name, x=540, y=420, size=96 if len(name) < 13 else 68, color=color, at=t + 0.3)]

# 1. HOOK — pyramide visible dès l'image 1, Anna en bas, 4 billets = 4 aides
scene(0, W[17], 'pyramid',
      cam=[dict(t=0, level='all', s=1.25), dict(t=0.1, level='all', d=0.6)],
      actors=[dict(look=ANNA, screen=True, x=820, y=1720, s=0.85, mood='happy', moods=[dict(t=W[15], mood='surprised', pose='both')])],
      items=[dict(type='text', text='4 HILFEN', x=540, y=330, size=150, color='yellow', at=0.05),
             dict(type='box', screen=True, x=540, y=275, w=620, h=190, at=0.4, until=W[8]),
             dict(type='arrow', screen=True, x=110, y=330, w=90, rot=90, at=0.7, bob=10, until=W[8]),
             dict(type='text', text='IN DEUTSCHLAND', x=540, y=470, size=80, color='white', at=W[8]),
             dict(type='text', text='VOR ENDE 2026', x=540, y=580, size=96, color='red', at=W[11])] +
            [NOTE(f'HILFE {n}', 200 + (n - 1) * 230, 860, W[2] + n * 0.25, screen=True, w=0.42, bob=6) for n in range(1, 5)] +
            [dict(type='contract', label='ANTRAG', screen=True, x=300, y=1160, w=200, at=W[15])])
# 2. attendre = perdre de l'argent
scene(W[17], W[28], 'street',
      actors=[dict(look=ANNA, x=800, y=1700, s=0.85, mood='neutral', moods=[dict(t=W[22], mood='surprised'), dict(t=W[26], mood='sad', pose='both')])],
      items=[dict(type='clock', x=300, y=820, w=1.3, at=W[17]),
             dict(type='text', text='ZU LANGE GEWARTET?', x=540, y=420, size=84, color='white', at=W[20]),
             NOTE('100 €', 300, 1150, W[24], w=0.6, move=[W[26], W[27] + 0.4, -300, 600]),
             NOTE('50 €', 420, 1250, W[25], w=0.5, move=[W[26] + 0.15, W[27] + 0.5, -300, 900]),
             dict(type='text', text='BARES GELD WEG', x=540, y=560, size=96, color='red', at=W[25])])
# 3. NUMMER 1 — Wohngeld : le loyer mange le salaire
scene(W[28], W[52], 'living',
      actors=[dict(look=ANNA, x=820, y=1720, s=0.85, mood='neutral', moods=[dict(t=W[42], mood='sad', pose='shrug'), dict(t=W[49], mood='happy', pose='both')])],
      items=title(W[28], 1, 'WOHNGELD') + [
             dict(type='briefcase', x=260, y=760, s=1.1, at=W[33]),
             dict(type='envelope', label='GEHALT', x=260, y=1020, w=240, at=W[38]),
             dict(type='house', x=560, y=1180, w=0.9, at=W[41]),
             dict(type='pricetag', value='MIETE', color='#E8483B', x=560, y=860, at=W[42]),
             dict(type='coin', label='€', x=260, y=1000, w=80, at=W[43], move=[W[43] + 0.1, W[44], 560, 1120], outAt=W[44] + 0.05),
             dict(type='coin', label='€', x=280, y=1000, w=80, at=W[44], move=[W[44] + 0.1, W[45], 560, 1120], outAt=W[45] + 0.05),
             dict(type='text', text='STAATLICHER ZUSCHUSS', x=540, y=560, size=72, color='green', at=W[49]),
             dict(type='sack', x=800, y=920, s=0.9, at=W[50]),
             dict(type='check', x=560, y=900, w=110, at=W[51])])
scene(W[52], W[64], 'office',
      actors=[dict(look=ANNA, x=820, y=1720, s=0.85, mood='neutral', moods=[dict(t=W[62], mood='happy')]),
              dict(look=KID1, x=600, y=1720, s=0.85, at=W[62]),
              dict(look=KID2, x=420, y=1720, s=0.85, at=W[62] + 0.2)],
      items=[dict(type='text', text='DIE HÖHE HÄNGT AB VON', x=540, y=330, size=70, color='white', at=W[52]),
             dict(type='calc', x=300, y=780, s=1.1, at=W[53]),
             dict(type='ribbon', text='1. Einkommen', color='blue', x=640, y=560, at=W[57]),
             dict(type='ribbon', text='2. Miete', color='red', x=640, y=700, at=W[59]),
             dict(type='ribbon', text='3. Haushaltsgröße', color='green', x=640, y=840, at=W[62])])
scene(W[64], W[75], 'street',
      actors=[dict(look=ANNA, x=820, y=1700, s=0.85, mood='surprised', moods=[dict(t=W[71], mood='neutral', pose='hold')])],
      items=[dict(type='text', text='WICHTIG!', x=540, y=330, size=140, color='red', at=W[64]),
             dict(type='alarm', x=300, y=760, s=1.1, at=W[65]),
             dict(type='calendar', label='MONAT', value='ANTRAG', x=320, y=1120, w=300, at=W[71]),
             dict(type='arrow', x=560, y=1120, w=90, rot=-90, at=W[73], bob=8),
             dict(type='text', text='ERST AB ANTRAG', x=540, y=480, size=90, color='yellow', at=W[73])])
# 4. NUMMER 2 — Kinderzuschlag
scene(W[75], W[93], 'living',
      actors=[dict(look=ANNA, x=820, y=1720, s=0.85, mood='neutral', moods=[dict(t=W[85], mood='sad', pose='shrug')]),
              dict(look=KID1, x=560, y=1720, s=0.85, at=W[80]),
              dict(look=KID2, x=340, y=1720, s=0.85, at=W[80] + 0.2)],
      items=title(W[75], 2, 'KINDERZUSCHLAG') + [
             dict(type='wallet', x=300, y=760, s=1.1, at=W[84]),
             dict(type='text', text='REICHT NICHT', x=540, y=560, size=96, color='red', at=W[85]),
             dict(type='plate', x=720, y=800, s=1.0, at=W[89])])
scene(W[93], W[105], 'living',
      actors=[dict(look=ANNA, x=820, y=1720, s=0.85, mood='happy', pose='both'),
              dict(look=KID1, x=560, y=1720, s=0.85, mood='happy')],
      items=[dict(type='text', text='+ ZUSÄTZLICH ZUM', x=540, y=330, size=74, color='white', at=W[93]),
             dict(type='text', text='KINDERGELD', x=540, y=440, size=100, color='yellow', at=W[95]),
             NOTE('297 €', 540, 840, W[98], w=1.0, wiggle=3),
             dict(type='text', text='BIS ZU', x=540, y=640, size=80, color='white', at=W[96]),
             dict(type='calendar', label='PRO KIND', value='MONAT', x=260, y=1160, w=240, at=W[101])])
scene(W[105], W[114], 'office',
      actors=[dict(look=ANNA, x=840, y=1720, s=0.85, mood='happy', pose='hold')],
      items=[dict(type='contract', label='ANTRAG', x=280, y=760, w=230, at=W[106]),
             dict(type='phone', x=560, y=980, s=1.5, at=W[109]),
             dict(type='ribbon', text='online', color='blue', x=540, y=560, at=W[109]),
             dict(type='building', x=300, y=1320, w=1.3, color='#3D7FD1', at=W[112]),
             dict(type='text', text='FAMILIENKASSE', x=540, y=400, size=96, color='yellow', at=W[112])])
# 5. NUMMER 3 — Kindergeld
scene(W[114], W[127], 'living',
      actors=[dict(look=ANNA, x=820, y=1720, s=0.85, mood='happy'),
              dict(look=KID1, x=560, y=1720, s=0.85, mood='happy', at=W[124])],
      items=title(W[114], 3, 'KINDERGELD') + [
             dict(type='text', text='2026', x=540, y=580, size=120, color='white', at=W[117]),
             NOTE('259 €', 540, 880, W[121], w=1.0, wiggle=3),
             dict(type='calendar', label='PRO KIND', value='MONAT', x=260, y=1180, w=240, at=W[124])])
scene(W[127], W[147], 'office',
      actors=[dict(look=ANNA, x=840, y=1720, s=0.85, mood='surprised', moods=[dict(t=W[136], mood='happy', pose='both')])],
      items=[dict(type='text', text='DAS INTERESSANTE', x=540, y=330, size=84, color='yellow', at=W[128]),
             dict(type='check', x=300, y=700, w=110, at=W[133]),
             dict(type='ribbon', text='Anspruch gehabt?', color='blue', x=540, y=480, at=W[133])] +
            [dict(type='calendar', label=m, value='€', x=170 + (i % 3) * 250, y=820 + (i // 3) * 270, w=200, at=W[143] + i * 0.12)
             for i, m in enumerate(['JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEZ'])] +
            [dict(type='text', text='6 MONATE', x=540, y=600, size=110, color='white', at=W[143]),
             dict(type='cyclearrow', x=540, y=1250, w=1.0, at=W[145])])
scene(W[147], W[156], 'living',
      actors=[dict(look=ANNA, x=820, y=1720, s=0.85, mood='happy', pose='both'),
              dict(look=KID1, x=580, y=1720, s=0.85, mood='happy', at=W[149])],
      items=[dict(type='text', text='1 KIND =', x=540, y=330, size=100, color='white', at=W[147]),
             dict(type='text', text='BIS ZU', x=540, y=480, size=80, color='white', at=W[152]),
             NOTE('1.554 €', 540, 780, W[154], w=1.05, wiggle=3),
             dict(type='piggy', x=300, y=1140, s=1.3, at=W[154] + 0.7)])
# 6. NUMMER 4 — Grundsicherungsgeld (früher Bürgergeld)
scene(W[156], W[176], 'street',
      actors=[dict(look=ANNA, x=820, y=1700, s=0.85, mood='neutral', moods=[dict(t=W[164], mood='sad', pose='shrug')])],
      items=title(W[156], 4, 'GRUNDSICHERUNGSGELD') + [
             dict(type='text', text='FRÜHER: BÜRGERGELD', x=540, y=540, size=66, color='white', at=W[159]),
             dict(type='wallet', x=720, y=1000, s=1.1, at=W[163]),
             dict(type='text', text='REICHT NICHT', x=540, y=680, size=90, color='red', at=W[165]),
             dict(type='fridgeopen', x=320, y=1200, s=0.8, at=W[168]),
             dict(type='ribbon', text='Lebensunterhalt', color='orange', x=540, y=1380, at=W[168]),
             dict(type='ribbon', text='unter Voraussetzungen', color='navy', x=540, y=1000, at=W[174])])
scene(W[176], W[197], 'office', setProps=dict(city=True),
      actors=[dict(look=ANNA, x=840, y=1720, s=0.85, mood='happy', moods=[dict(t=W[189], mood='surprised', pose='both')])],
      items=[dict(type='building', x=300, y=1000, w=1.2, color='#E8483B', at=W[176]),
             dict(type='text', text='JOBCENTER', x=540, y=330, size=120, color='yellow', at=W[178]),
             dict(type='contract', label='ANTRAG', x=660, y=930, w=220, at=W[183]),
             dict(type='calendar', label='DEZEMBER', value='1.', x=320, y=1200, w=280, at=W[194]),
             dict(type='text', text='IM DEZEMBER', x=540, y=470, size=90, color='white', at=W[186]),
             dict(type='text', text='AB 1. DEZEMBER', x=540, y=600, size=96, color='green', at=W[192]),
             dict(type='arrow', x=560, y=1200, w=90, rot=-90, at=W[194], bob=8),
             dict(type='check', x=760, y=1180, w=110, at=W[196])])
# 7. pas besoin d'être au chômage
scene(W[197], W[209], 'office',
      actors=[dict(look=ANNA, x=840, y=1720, s=0.85, mood='happy', pose='hold')],
      items=[dict(type='briefcase', x=300, y=820, s=1.4, at=W[197]),
             dict(type='text', text='NICHT ARBEITSLOS?', x=540, y=360, size=88, color='white', at=W[200]),
             dict(type='check', x=380, y=700, w=120, at=W[202]),
             dict(type='shield', x=320, y=1180, s=1.1, at=W[205]),
             dict(type='text', text='TROTZDEM HILFE', x=540, y=500, size=96, color='green', at=W[205])])
# 8. outro — prüfe & teile
scene(W[209], j.dur, 'pyramid',
      cam=[dict(t=W[209], level='all'), dict(t=W[217], level='all', s=1.06, d=0.6)],
      actors=[dict(look=ANNA, screen=True, x=820, y=1720, s=0.85, mood='happy', pose='wave')],
      items=[dict(type='text', text='PRÜFE DEINE', x=540, y=300, size=110, color='white', at=W[209]),
             dict(type='text', text='ANSPRÜCHE', x=540, y=420, size=130, color='yellow', at=W[211]),
             dict(type='calendar', label='VOR', value='2027', screen=True, x=260, y=760, w=260, at=W[215]),
             dict(type='phone', screen=True, x=560, y=860, s=1.4, at=W[217]),
             dict(type='arrow', screen=True, x=780, y=800, w=90, rot=90, at=W[218], bob=10),
             dict(type='text', text='SCHICK ES WEITER', x=540, y=1130, size=90, color='green', at=W[217]),
             dict(type='subscribe', label='FOLGEN', x=540, y=1300, at=W[222])])
j.save()
