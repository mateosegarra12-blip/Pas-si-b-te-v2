"""Habille le logo : python logo_fond.py <tete.png> <police.ttf> <sortie sans extension>"""
import sys,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
g=Image.open(sys.argv[1]).convert('RGBA'); N=1080; K=2; n=N*K
V=(185,245,58); f=lambda s:ImageFont.truetype(sys.argv[2],s)
def fond():      # vert de la série, rayons discrets
    im=Image.new('RGB',(n,n),V); d=ImageDraw.Draw(im); c=(n/2,n*.56)
    for i in range(20):
        a=math.radians(i*18-4); b=a+math.radians(9); d.polygon([c,(c[0]+2*n*math.cos(a),c[1]+2*n*math.sin(a)),(c[0]+2*n*math.cos(b),c[1]+2*n*math.sin(b))],fill=(160,222,34))
    return im.convert('RGBA')
def colle(im,g,ep):
    a=g.split()[3]; m=a.resize((n//4,n//4)).filter(ImageFilter.MaxFilter(2*(ep//4)+1)).filter(ImageFilter.GaussianBlur(1.5)).resize((n,n),Image.LANCZOS).point(lambda v:max(0,min(255,(v-100)*5)))
    im.paste((8,9,10,255),(0,0),m); im.alpha_composite(g)
def cercle(im,ep):
    d=ImageDraw.Draw(im); d.ellipse((ep/2-n*.0,ep/2,n-ep/2,n-ep/2),outline=(8,9,10,255),width=ep)
G=g.resize((n,n),Image.LANCZOS)
im=fond(); colle(im,G,30); im.resize((N,N),Image.LANCZOS).convert('RGB').save(sys.argv[3]+'.png')
im=fond(); z=int(n*.86); P=Image.new('RGBA',(n,n)); P.alpha_composite(g.resize((z,z),Image.LANCZOS),((n-z)//2,0)); 
bas=ImageDraw.Draw(im); colle(im,P,28); d=ImageDraw.Draw(im); d.rectangle((0,int(n*.745),n,n),fill=(8,9,10,255))
d.text((n/2,n*.815),'RUSE',font=f(int(n*.135)),fill=V,anchor='mm'); d.text((n/2,n*.925),'DE GUERRE',font=f(int(n*.098)),fill=(255,255,255),anchor='mm')
im.resize((N,N),Image.LANCZOS).convert('RGB').save(sys.argv[3]+'-texte.png')
