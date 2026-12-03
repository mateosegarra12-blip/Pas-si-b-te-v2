# Fiche de montage — Niveau 1 : l'extrême pauvreté
import json, re, sys, os
D = os.path.dirname(os.path.abspath(__file__))
words = json.load(open(f'{D}/words.json'))
W = [w['s'] - 0.01 for w in words]  # repère = début du mot n° i (suit la voix)
norm = lambda w: re.sub(r"[^\wàâéèêëîïôûùç'-]", '', w.lower())
def T(w, n=1, after=0.0):
    k = 0
    for x in words:
        if norm(x['w']) == norm(w) and x['s'] >= after:
            k += 1
            if k == n: return x['s']
    raise SystemExit(f'mot introuvable: {w} #{n} après {after}')
DUR = 72.41
floorY = lambda l: 1880 - (l - 0.5) * (1730 / 7)
HERO = {"shirt": "green", "skin": 1}
WIFE = {"shirt": "teal", "hair": "bun", "skin": 2}
KID = {"shirt": "yellow", "hair": "curly", "skin": 1, "kid": True}
RICH = {"shirt": "navy", "tie": True, "glasses": True, "skin": 3}
sc = []
def scene(t0, t1, set_, **kw): sc.append(dict(t0=round(t0, 3), t1=round(t1, 3), set=set_, **kw))

# 1. HOOK — PYRAMIDE dès la 1re image : zoom sur le sommet, dézoom, titre, puis chute jusqu'au niveau 1
t_comb = T('combien')
t_tout = T('tout')
for w in words:
    if w['s'] < t_comb - 0.01: w['cap'] = False   # le titre remplace les sous-titres
scene(0, t_comb, 'pyramid', captionY=1700,
      cam=[dict(t=0, level=6.6, s=2.4), dict(t=0.12, level='all', d=0.45), dict(t=t_tout, level=1, y=floorY(1) - 60, s=2.2, d=0.4)],
      items=[dict(type='text', text='ET SI TU', x=540, y=640, size=100, color='yellow', at=0.05, until=t_tout),
             dict(type='text', text='PERDAIS', x=540, y=760, size=100, color='yellow', at=T('perdais'), until=t_tout),
             dict(type='arrow', screen=True, x=900, y=1320, w=90, rot=180, at=0.3, bob=12, until=t_tout),
             dict(type='box', x=540, y=floorY(7), w=420, h=230, at=T('absolument'), until=t_tout),
             dict(type='text', text='TOUT', x=540, y=700, size=190, color='red', at=t_tout),
             dict(type='text', text='DEMAIN ?', x=540, y=840, size=110, color='yellow', at=T('demain'))])
# 2. combien de temps... sans argent, sans logement, sans personne
t_bien = T('bienvenue')
scene(t_comb, t_bien, 'hills', captionY=1720,
      actors=[dict(look=HERO, x=540, y=1640, s=0.9, mood='sad')],
      items=[dict(type='clock', x=540, y=640, w=1.4, at=t_comb),
             dict(type='ribbon', text='sans argent', color='red', x=540, y=760, at=T('argent')),
             dict(type='ribbon', text='sans logement', color='orange', x=540, y=840, at=T('logement')),
             dict(type='ribbon', text='sans personne pour t\'aider', color='navy', x=540, y=920, at=T('personne'))])
# 3. pyramide : bienvenue au niveau 1
t_a = T('à', after=W[33])
t_un = T('1')
scene(t_bien, t_a, 'pyramid', captionY=1700,
      cam=[dict(t=t_bien, level='all'), dict(t=t_un, level=1, y=floorY(1) - 130, s=2.3, d=0.45)],
      items=[dict(type='text', text='LA PYRAMIDE', x=540, y=520, size=84, color='yellow', at=T('pyramide'), until=t_un + 0.3),
             dict(type='text', text='DE LA RICHESSE', x=540, y=620, size=84, color='yellow', at=T('richesse'), until=t_un + 0.3),
             dict(type='text', text='NIVEAU 1', x=540, y=1010, size=64, color='white', at=t_un + 0.35),
             dict(type='text', text="L'EXTRÊME", x=540, y=1150, size=118, color='yellow', at=T("l'extrême")),
             dict(type='text', text='PAUVRETÉ', x=540, y=1290, size=118, color='red', at=T('pauvreté'))])
# 4. travailler pour survivre
t_ton = T('ton')
scene(t_a, t_ton, 'hills', captionY=1740,
      actors=[dict(look=HERO, x=470, y=1660, s=0.9, pose='both', mood='sad')],
      items=[dict(type='sun', x=860, y=330, at=t_a),
             dict(type='sack', x=470, y=1160, s=1.1, at=t_a, bob=6),
             dict(type='ribbon', text='travailler', color='navy', x=540, y=640, at=T('travailles'))])
t_ton2 = T('ton', after=t_ton + 0.5)
scene(t_ton, t_ton2, 'tinroom', captionY=1760,
      actors=[dict(look=HERO, x=700, y=1700, s=0.85, mood='neutral')],
      items=[dict(type='sofa', x=330, y=1520, w=420, at=t_ton, crossAt=T('confort'), crossW=260, crossY=-80),
             dict(type='ribbon', text='pas pour le confort', color='red', x=540, y=700, at=T('confort')),
             dict(type='ribbon', text='juste pour rester en vie', color='green', x=540, y=790, at=T('rester'))])
# 5. logement : petite pièce, toit en tôle, meubles récupérés
t_un2 = T('un', after=W[58])
scene(t_ton2, t_un2, 'hills', captionY=1740,
      actors=[dict(look=HERO, x=760, y=1660, s=0.8)],
      items=[dict(type='shack', x=380, y=1600, s=2.2, at=t_ton2),
             dict(type='ribbon', text='une petite pièce', color='orange', x=540, y=700, at=T('petite'))])
t_tu = T('tu', after=W[67])
scene(t_un2, t_tu, 'tinroom', captionY=1760,
      actors=[dict(look=HERO, x=540, y=1720, s=0.85)],
      items=[dict(type='ribbon', text='un toit en tôle', color='navy', x=540, y=330, at=t_un2),
             dict(type='crate', x=200, y=1560, s=1.2, at=T('meubles')),
             dict(type='oldchair', x=860, y=1580, s=1.2, at=T('récupérés')),
             dict(type='ribbon', text='meubles récupérés', color='orange', x=540, y=420, at=T('meubles'))])
# 6. eau, électricité, toilettes
t_lors = T('lorsque')
scene(t_tu, t_lors, 'hills', captionY=1740,
      actors=[dict(look=HERO, x=540, y=1660, s=0.85, mood='sad')],
      items=[dict(type='faucet', x=200, y=780, s=1.45, at=T("l'eau"), crossAt=T('potable'), crossW=220, crossY=-70),
             dict(type='bulb', x=540, y=780, s=1.45, at=T("l'électricité"), crossAt=T("l'électricité") + 0.35, crossW=220, crossY=-90),
             dict(type='toilet', x=880, y=800, s=1.35, at=T('toilettes') - 0.15, crossAt=T('toilettes') + 0.2, crossW=220, crossY=-110),
             dict(type='ribbon', text="pas d'eau potable", color='blue', x=540, y=430, at=T("l'eau"))])
# 7. un peu d'argent -> nourriture
t_tu2 = T('tu', after=W[97])
t_dis = T('disparaît')
scene(t_lors, t_tu2, 'street', captionY=1740,
      actors=[dict(look=HERO, x=380, y=1700, s=0.85, pose='hold', moods=[dict(t=t_dis, mood='sad')])],
      items=[dict(type='coin', x=470, y=1180, w=80, at=T('gagner'), move=[t_dis, t_dis + 0.7, 790, 1330], outAt=t_dis + 0.75),
             dict(type='coin', x=530, y=1130, w=80, at=T('gagner') + 0.12, move=[t_dis + 0.1, t_dis + 0.8, 790, 1330], outAt=t_dis + 0.85),
             dict(type='coin', x=590, y=1180, w=80, at=T('gagner') + 0.24, move=[t_dis + 0.2, t_dis + 0.9, 790, 1330], outAt=t_dis + 0.95),
             dict(type='bowl', x=790, y=1400, s=1.3, at=T('dans', after=W[92])),
             dict(type='ribbon', text='presque tout part dans la nourriture', color='orange', x=540, y=600, size=30, at=T('nourriture'))])
# 8. ni économies, ni assurance, ni sécurité
t_le = T('le', after=W[106])
scene(t_tu2, t_le, 'tinroom', captionY=1760,
      actors=[dict(look=HERO, x=540, y=1720, s=0.8, mood='sad')],
      items=[dict(type='piggy', x=210, y=1000, s=1.05, at=T('économies'), crossAt=T('économies') + 0.35, crossW=160, crossY=-80),
             dict(type='shield', x=540, y=1020, s=1.05, at=T('assurance'), crossAt=T('assurance') + 0.3, crossW=160, crossY=-80),
             dict(type='safe', x=870, y=1020, s=1.1, at=T('sécurité'), crossAt=T('financière'), crossW=160, crossY=-80),
             dict(type='ribbon', text='aucune sécurité financière', color='red', x=540, y=560, at=T('sécurité'))])
# 9. le moindre imprévu -> cauchemar (sombre seulement ici, loin du début)
t_quot = T('quotidien')
t_si = T('si', after=W[116])
scene(t_le, t_quot, 'hills', captionY=1740,
      actors=[dict(look=HERO, x=760, y=1660, s=0.8, mood='surprised')],
      items=[dict(type='storm', x=420, y=620, s=1.3, at=T('imprévu')),
             dict(type='ribbon', text='le moindre imprévu', color='navy', x=540, y=330, at=T('moindre'))])
scene(t_quot, t_si, 'hills', setProps=dict(night=True), captionY=1740,
      actors=[dict(look=HERO, x=540, y=1660, s=0.8, mood='sad')],
      items=[dict(type='rain', x=0, y=0, at=t_quot, noPop=True),
             dict(type='text', text='CAUCHEMAR', x=540, y=640, size=120, color='red', at=T('cauchemar'))])
# 10. enfant malade : médicaments OU nourriture
t_ch = T('choisir')
t_tes = T('tes')
scene(t_si, t_ch, 'tinroom', captionY=1760,
      actors=[dict(look=WIFE, x=820, y=1720, s=0.8, mood='sad')],
      items=[dict(type='sickbed', x=420, y=1600, s=1.2, at=t_si),
             dict(type='ribbon', text='ton enfant tombe malade', color='red', x=540, y=560, at=T('malade'))])
scene(t_ch, t_tes, 'tinroom', captionY=1760,
      actors=[dict(look=HERO, x=540, y=1720, s=0.75, mood='sad'),
              dict(look=WIFE, x=380, y=1720, s=0.72, at=T('famille') - 0.3),
              dict(look=KID, x=700, y=1720, s=0.72, at=T('famille') - 0.3)],
      items=[dict(type='ribbon', text='choisir', color='navy', x=540, y=440, at=t_ch),
             dict(type='medbox', x=250, y=900, s=1.3, at=T('médicaments')),
             dict(type='text', text='OU', x=540, y=870, size=90, color='white', at=T('médicaments') + 0.4),
             dict(type='plate', x=830, y=860, s=1.3, at=T('nourrir'))])
# 11. vêtements usés
t_et = T('et', after=W[146])
scene(t_tes, t_et, 'tinroom', captionY=1760,
      items=[dict(type='tshirt', x=540, y=1350, s=2.2, at=t_tes, holes=0, until=T('portés')),
             dict(type='tshirt', x=540, y=1350, s=2.2, at=T('portés'), holes=1, noPop=True, until=T("qu'ils")),
             dict(type='tshirt', x=540, y=1350, s=2.2, at=T("qu'ils"), holes=2, noPop=True, wiggle=1, until=T('inutilisables')),
             dict(type='tshirt', x=540, y=1350, s=2.2, at=T('inutilisables'), holes=3, noPop=True, wiggle=2),
             dict(type='ribbon', text="porté jusqu'à l'usure", color='orange', x=540, y=480, at=T('portés'))])
# 12. téléphone = plusieurs semaines de revenus
t_mais = T('mais', after=W[156])
scene(t_et, t_mais, 'street', captionY=1740,
      actors=[dict(look=HERO, x=800, y=1700, s=0.8, mood='surprised')],
      items=[dict(type='phone', x=300, y=1200, s=1.4, at=T('téléphone'), bob=6),
             dict(type='text', text='=', x=540, y=900, size=110, color='white', at=T('représenter')),
             dict(type='calendar', label='SEMAINE', value='1', x=330, y=620, w=200, at=T('plusieurs')),
             dict(type='calendar', label='SEMAINE', value='2', x=540, y=620, w=200, at=T('plusieurs') + 0.2),
             dict(type='calendar', label='SEMAINE', value='3', x=750, y=620, w=200, at=T('semaines')),
             dict(type='ribbon', text='de revenus', color='green', x=540, y=430, at=T('revenus'))])
# 13. la pauvreté t'empêche d'en sortir — pyramide
t_pour = T('pour', after=W[173])
scene(t_mais, t_pour, 'pyramid', captionY=1700,
      cam=[dict(t=t_mais, level=1.5, y=floorY(1.5) - 60, s=2.0), dict(t=T('pauvreté', after=W[165]), level=1.5, y=floorY(1.5) - 60, s=2.25, d=0.5)],
      items=[dict(type='text', text='LE PLUS TERRIBLE…', x=540, y=520, size=70, color='white', at=T('terrible')),
             dict(type='box', x=540, y=floorY(1), w=760, h=230, at=T('niveau', after=W[160])),
             dict(type='text', text='LA PAUVRETÉ', x=540, y=640, size=96, color='red', at=T('pauvreté', after=W[165])),
             dict(type='text', text='T\'EMPÊCHE D\'EN SORTIR', x=540, y=740, size=64, color='yellow', at=T("t'empêcher")),
             dict(type='arrow', x=540, y=floorY(2) + 120, w=120, at=T('elle-même'), bob=6),
             dict(type='cross', x=540, y=floorY(2) + 40, w=220, at=T('sortir', after=W[169]))])
# 14. cercle vicieux
t_pour2 = T('pour', after=W[183])
t_et2 = T('et', after=W[192])
scene(t_pour, t_pour2, 'office', captionY=1740,
      actors=[dict(look=HERO, x=540, y=1700, s=0.8)],
      items=[dict(type='briefcase', x=290, y=900, s=1.4, at=T('travail')),
             dict(type='cyclearrow', x=480, y=860, w=0.7, at=T('besoin')),
             dict(type='gradcap', x=780, y=900, s=1.4, at=T('formation')),
             dict(type='ribbon', text='meilleur travail', color='navy', x=290, y=600, size=28, at=T('meilleur')),
             dict(type='ribbon', text='formation', color='green', x=780, y=600, size=28, at=T('formation'))])
scene(t_pour2, t_et2, 'office', captionY=1740,
      actors=[dict(look=HERO, x=540, y=1700, s=0.8)],
      items=[dict(type='gradcap', x=290, y=900, s=1.4, at=t_pour2),
             dict(type='cyclearrow', x=480, y=860, w=0.7, at=T('besoin', after=W[184])),
             dict(type='clock', x=780, y=990, w=1.2, at=T('temps', after=W[189])),
             dict(type='ribbon', text='du temps', color='blue', x=780, y=600, size=28, at=T('temps', after=W[189]))])
t_un3 = T('un', after=W[206])
cx, cy, r = 540, 900, 290
scene(t_et2, t_un3, 'office', captionY=1740,
      items=[dict(type='clock', x=cx - r, y=cy + 260, w=1.0, at=t_et2),
             dict(type='briefcase', x=cx + r, y=cy + 200, s=1.1, at=T('travailler', after=W[203]), crossAt=T('travailler', after=W[203]) + 0.3, crossW=200, crossY=-60),
             dict(type='gradcap', x=cx, y=cy - 220, s=1.1, at=t_et2),
             dict(type='cyclearrow', x=cx - 200, y=cy - 60, w=0.6, rot=-55, at=t_et2 + 0.2),
             dict(type='cyclearrow', x=cx + 120, y=cy - 150, w=0.6, rot=55, at=t_et2 + 0.3),
             dict(type='cyclearrow', x=cx + 90, y=cy + 230, w=0.6, rot=180, at=T('pouvoir')),
             dict(type='ribbon', text='le cercle vicieux', color='red', x=540, y=420, at=t_et2 + 0.2),
             dict(type='ribbon', text='sans travailler ?', color='navy', x=540, y=1420, at=T('permettre'))])
# 15. un luxe
t_pend = T('pendant')
scene(t_un3, t_pend, 'tinroom', captionY=1760,
      actors=[dict(look=HERO, x=540, y=1720, s=0.85, mood='sad', pose='shrug')],
      items=[dict(type='gem', x=540, y=900, s=1.4, at=T('luxe'), spin=0, wiggle=4, crossAt=T('possèdes'), crossW=260, crossY=-90),
             dict(type='ribbon', text='un luxe', color='purple', x=540, y=560, at=T('luxe'))])
# 16. certains pensent aux vacances / toi au repas de demain
t_toi = T('toi')
t_au = T('au', after=W[233])
scene(t_pend, t_toi, 'office', setProps=dict(city=True), captionY=1720,
      actors=[dict(look=RICH, x=380, y=1650, s=0.85, mood='happy')],
      items=[dict(type='bubble', inner='beach', inner_s=0.9, x=700, y=820, w=420, at=T('réfléchissent')),
             dict(type='ribbon', text='prochaines vacances', color='blue', x=540, y=430, at=T('destination'))])
scene(t_toi, t_au, 'hills', captionY=1740,
      actors=[dict(look=HERO, x=380, y=1660, s=0.85, mood='sad')],
      items=[dict(type='bubble', inner='emptybowl', inner_s=1.3, x=700, y=900, w=420, at=T('demandes')),
             dict(type='question', x=870, y=760, w=0.8, at=T('manger'), bob=8),
             dict(type='ribbon', text='manger demain ?', color='red', x=540, y=430, at=T('manger'))])
# 17. niveau 2
t_mais3 = T('mais', after=W[248])
scene(t_au, t_mais3, 'pyramid', captionY=1700,
      cam=[dict(t=t_au, level=1, y=floorY(1) - 100, s=2.2), dict(t=T('2'), level=2, y=floorY(2) - 60, s=2.2, d=0.5)],
      items=[dict(type='arrow', screen=True, x=1000, y=1420, w=100, at=T('2'), bob=8),
             dict(type='text', text='NIVEAU 2', x=540, y=820, size=96, color='yellow', at=T('2') + 0.3),
             dict(type='ribbon', text='besoins essentiels couverts', color='green', x=540, y=940, at=T('besoins')),
             dict(type='coin', screen=True, x=380, y=1080, w=90, at=T('gagner', after=W[239])),
             dict(type='coin', screen=True, x=480, y=1080, w=90, at=T('suffisamment')),
             dict(type='coin', screen=True, x=580, y=1080, w=90, at=T("d'argent", after=W[239])),
             dict(type='coin', screen=True, x=680, y=1080, w=90, at=T('couvrir'))])
# 18. gagner de l'argent != sortir de la pauvreté
t_abo = T('abonne-toi')
scene(t_mais3, t_abo, 'favela', captionY=1740,
      actors=[dict(look=HERO, x=540, y=1660, s=0.85, mood='happy', moods=[dict(t=T('signifie'), mood='surprised')])],
      items=[dict(type='coin', x=260, y=820, w=110, at=T('gagner', after=W[253]), bob=6),
             dict(type='notequal', x=540, y=820, at=T('signifie')),
             dict(type='ribbon', text='sortir de la pauvreté', color='navy', x=800, y=820, size=26, at=T('sortir', after=W[260]))])
# 19. outro
scene(t_abo, DUR, 'pyramid', captionY=1720,
      cam=[dict(t=t_abo, level='all'), dict(t=T('quel'), level='all', s=1.06, d=0.6)],
      items=[dict(type='text', text='À QUEL NIVEAU', x=540, y=560, size=88, color='white', at=T('quel')),
             dict(type='text', text='ES-TU ?', x=540, y=670, size=110, color='yellow', at=T('richesse', after=W[269])),
             dict(type='subscribe', x=540, y=1260, at=t_abo),
             dict(type='text', text='DÉCOUVRE TON NIVEAU', x=540, y=430, size=60, color='white', at=T('découvrir', after=W[266])),
             dict(type='arrow', screen=True, x=930, y=1500, w=90, at=T('appartiens'), bob=10),
             dict(type='box', screen=True, x=540, y=1260, w=470, h=170, at=T('réellement'))])

spec = dict(audio='classe/n1_voice.mp3', duration=DUR, words=words, scenes=sc)
json.dump(spec, open(f'{D}/spec.json', 'w'), ensure_ascii=False, indent=1)
lens = [s['t1'] - s['t0'] for s in sc]
print(f'{len(sc)} plans, moyenne {sum(lens)/len(lens):.1f}s, min {min(lens):.1f}s, max {max(lens):.1f}s')
