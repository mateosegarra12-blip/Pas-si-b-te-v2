# détecte les images isolées anormales (bandes, damier) : très différentes de leurs deux voisines
import sys, subprocess, numpy as np
f=sys.argv[1]; w,h=54,96
raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-vf",f"scale={w}:{h}","-f","rawvideo","-pix_fmt","gray","-"],capture_output=True).stdout
a=np.frombuffer(raw,np.uint8).reshape(-1,h,w).astype(np.float32)
bad=[]
for i in range(1,len(a)-1):
    # tolère les mouvements de caméra (secousse, glissement) : meilleure correspondance à ±4 px
    def d(x,y):
        best=1e9
        for sx in range(-4,5,2):
            for sy in range(-4,5,2):
                xs=np.roll(np.roll(x,sx,1),sy,0)[5:-5,5:-5]; best=min(best,np.abs(xs-y[5:-5,5:-5]).mean())
        return best
    dp=np.abs(a[i]-a[i-1]).mean(); dn=np.abs(a[i]-a[i+1]).mean(); pn=np.abs(a[i-1]-a[i+1]).mean()
    if min(dp,dn)>12 and pn<min(dp,dn)*0.6:
        dp=d(a[i],a[i-1]); dn=d(a[i],a[i+1])
    if min(dp,dn)>12 and pn<min(dp,dn)*0.6: bad.append((i,round(dp,1),round(dn,1),round(pn,1)))
import json
if len(sys.argv)>2 and sys.argv[2]=="--json": print(json.dumps([b[0] for b in bad]))
else: print(len(a),"images; suspectes:",bad)
