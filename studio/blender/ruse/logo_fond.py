"""Habille le logo : python logo_fond.py <tete.png> <police.ttf> <sortie sans extension> [fond.jpg]"""
import sys,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
g=Image.open(sys.argv[1]).convert('RGBA'); N=1080; K=2; n=N*K
V=(185,245,58); f=lambda s:ImageFont.truetype(sys.argv[2],s)
def champ(f):      # champ de bataille : ciel réchauffé, flou de profondeur, braises
    import numpy as np, random
    a=np.asarray(Image.open(f).convert('RGB').resize((N,N),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)/255
    y,x=np.mgrid[0:N,0:N]/N; bas=np.array((1.15,.78,.50)); haut=np.array((.80,.62,.60)); k=np.clip(y/.62,0,1)[...,None]; a=a*(haut*(1-k)+bas*k); a=np.clip(a*1.22,0,1); a=a*a*(3-2*a)*.6+a*.4
    r=np.hypot(x-.5,y-.45)[...,None]; a=a+np.exp(-(r/.34)**2)*np.array((.50,.27,.07))*.55; a=a*(1-.38*np.clip(r*1.5-.42,0,1)); im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8')); g=Image.new('RGB',(N,N)); d=ImageDraw.Draw(g); q=random.Random(5)
    for i in range(110): u,v,s=q.random()*N,q.random()*N*.85,q.uniform(1.2,4.6); d.ellipse((u-s,v-s*1.5,u+s,v+s*1.5),fill=(255,q.randint(130,200),50))
    d=ImageDraw.Draw(im); NO=(16,11,9)      # barbelés en ombre chinoise, au premier plan
    P=[(.055,.50,.03,.86),(.205,.55,.225,.90),(.80,.55,.775,.90),(.945,.49,.965,.86)]
    for x0,y0,x1,y1 in P: d.line((x0*N,y0*N,x1*N,y1*N),fill=NO,width=17)
    for h in (.06,.15,.24):
        L=[(-.02,.53)]+[(x0+(x1-x0)*h/.35,y0+h) for x0,y0,x1,y1 in P]+[(1.02,.52)]; L[0]=(-.02,L[1][1]+.01); L[-1]=(1.02,L[-2][1]+.01)
        for (xa,ya),(xb,yb) in zip(L,L[1:]):
            m=max(2,int((xb-xa)*46)); Z=[((xa+(xb-xa)*i/m)*N,(ya+(yb-ya)*i/m+.022*math.sin(math.pi*i/m))*N) for i in range(m+1)]; d.line(Z,fill=NO,width=5,joint='curve')
            for i in range(1,m,2): u,v=Z[i]; r=q.uniform(.6,1.1); [d.line((u-13*math.cos(t+r),v-13*math.sin(t+r),u+13*math.cos(t+r),v+13*math.sin(t+r)),fill=NO,width=4) for t in (0,1.4)]
    from PIL import ImageChops
    im=ImageChops.screen(ImageChops.screen(im,g),g.filter(ImageFilter.GaussianBlur(7))); return im.resize((n,n),Image.LANCZOS).convert('RGBA')
def fond():      # vert de la série, rayons discrets
    if len(sys.argv)>4: return champ(sys.argv[4])
    im=Image.new('RGB',(n,n),V); d=ImageDraw.Draw(im); c=(n/2,n*.56)
    for i in range(20):
        a=math.radians(i*18-4); b=a+math.radians(9); d.polygon([c,(c[0]+2*n*math.cos(a),c[1]+2*n*math.sin(a)),(c[0]+2*n*math.cos(b),c[1]+2*n*math.sin(b))],fill=(160,222,34))
    return im.convert('RGBA')
def colle(im,g,ep):
    a=g.split()[3]; m=a.resize((n//4,n//4)).filter(ImageFilter.MaxFilter(2*(ep//4)+1)).filter(ImageFilter.GaussianBlur(1.5)).resize((n,n),Image.LANCZOS).point(lambda v:max(0,min(255,(v-100)*5)))
    if len(sys.argv)>4:      # liseré vert : la tête se détache du décor
        e=a.resize((n//4,n//4)).filter(ImageFilter.MaxFilter(2*(ep*2//4)+1)).filter(ImageFilter.GaussianBlur(1.5)).resize((n,n),Image.LANCZOS).point(lambda v:max(0,min(255,(v-100)*5))); im.paste(V+(255,),(0,0),e)
    im.paste((8,9,10,255),(0,0),m); im.alpha_composite(g)
def cercle(im,ep):
    d=ImageDraw.Draw(im); d.ellipse((ep/2-n*.0,ep/2,n-ep/2,n-ep/2),outline=(8,9,10,255),width=ep)
G=g.resize((n,n),Image.LANCZOS)
im=fond(); colle(im,G,30); im.resize((N,N),Image.LANCZOS).convert('RGB').save(sys.argv[3]+'.png')
im=fond(); z=int(n*.86); P=Image.new('RGBA',(n,n)); P.alpha_composite(g.resize((z,z),Image.LANCZOS),((n-z)//2,0)); 
bas=ImageDraw.Draw(im); colle(im,P,28); d=ImageDraw.Draw(im); d.rectangle((0,int(n*.745),n,n),fill=(8,9,10,255))
d.text((n/2,n*.815),'RUSE',font=f(int(n*.135)),fill=V,anchor='mm'); d.text((n/2,n*.925),'DE GUERRE',font=f(int(n*.098)),fill=(255,255,255),anchor='mm')
im.resize((N,N),Image.LANCZOS).convert('RGB').save(sys.argv[3]+'-texte.png')
