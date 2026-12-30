"""Fabrique les écrans d'ordinateur (textures) de la série AKTE 3D : python ecrans.py <police.ttf>"""
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
TT = sys.argv[1]; G = (120, 255, 170); R = (255, 70, 60); ICI = os.path.dirname(os.path.abspath(__file__))
def ecran(nom, lignes, sil=False, klasse=False):
    im = Image.new('RGB', (640, 480), (6, 22, 14)); d = ImageDraw.Draw(im)
    for y in range(0, 480, 4): d.line([(0, y), (640, y)], fill=(3, 14, 9))
    if sil: d.rectangle((210, 40, 430, 300), outline=G, width=4); d.ellipse((275, 75, 365, 175), fill=G); d.rounded_rectangle((235, 175, 405, 300), 40, fill=G)
    if klasse:
        for r in range(2):
            for c in range(5): x = 70 + c * 112; y = 60 + r * 150; d.ellipse((x, y, x + 50, y + 55), fill=G); d.rounded_rectangle((x - 15, y + 55, x + 65, y + 125), 18, fill=G)
        d.ellipse((70 + 2 * 112 - 28, 60 + 150 - 20, 70 + 2 * 112 + 78, 60 + 150 + 140), outline=R, width=7)
    y = 320 if (sil or klasse) else 70
    for t, c, s in lignes: f = ImageFont.truetype(TT, s); d.text((320, y), t, font=f, fill=c, anchor='ma'); y += s + 22
    g = im.filter(ImageFilter.GaussianBlur(5)); im = Image.blend(im, Image.composite(g, im, Image.new('L', im.size, 90)), .4); im.save(os.path.join(ICI, nom + '.png'))
ecran('ecran_protokoll', [('PROTOKOLL', G, 62), ('NACHNAME:  ?', G, 52), ('ORT:  ?', G, 52), ('PAPIERE:  KEINE', R, 48)])
ecran('ecran_vorname', [('VORNAME:  RAY', G, 62), ('GEBURTSTAG:  JA', G, 52), ('SONST:  NICHTS', R, 52)])
ecran('ecran_treffer', [('VERMISSTE KINDER', G, 50), ('SUCHE ...', G, 46), ('0 TREFFER', R, 96)])
ecran('ecran_gesucht', [('POLIZEI SUCHT', R, 60), ('WER KENNT IHN?', G, 46)], sil=True)
ecran('ecran_klasse', [('KLASSENFOTO', G, 52), ('ER IST ES', R, 60)], klasse=True)
