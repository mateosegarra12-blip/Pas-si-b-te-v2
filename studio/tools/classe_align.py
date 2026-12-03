# Calage texte -> voix SANS reconnaissance vocale.
# La voix est montée « sans blancs » : débit quasi constant. On répartit les syllabes
# sur le temps parlé, et on accroche fins de phrases / virgules aux micro-pauses détectées.
# Usage : python3 -I tools/classe_align.py voix.mp3 texte.txt words.json
import sys, re, json, subprocess
audio, txt, out = sys.argv[1:4]
dur = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",audio],capture_output=True,text=True).stdout)
log = subprocess.run(["ffmpeg","-i",audio,"-af","silencedetect=noise=-35dB:d=0.05","-f","null","-"],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",log)]; en=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",log)]
gaps=[(a,b) for a,b in zip(st,en) if b-a>0.05]
lead = gaps[0][1] if gaps and gaps[0][0]<0.05 else 0.0
gaps=[g for g in gaps if g[0]>0.05]
NUM={'1':'un','2':'deux','3':'trois'}
def syl(w):
    w=NUM.get(w,w).lower()
    w=re.sub(r"e(s|nt)?$","",w) if len(w)>3 else w   # e muet final
    n=len(re.findall(r"[aeiouyàâéèêëîïôûùœ]+",w))
    return max(1,n)
# voiced timeline
def to_voiced(t):
    v=t-lead
    for a,b in gaps:
        if b<=t: v-=(b-a)
        elif a<t: v-=(t-a)
    return v
def from_voiced(v):
    t=lead; rem=v
    for a,b in gaps:
        seg=a-t
        if rem<=seg: return t+rem
        rem-=seg; t=b
    return t+rem
V=to_voiced(dur)
# tokens with break strength after: 2 = sentence end, 1 = comma
toks=[]
for line in open(txt,encoding='utf8'):
    line=line.strip()
    if not line: continue
    parts=re.findall(r"[^\s,.:;?!]+[,.:;?!]*|[:?!]",line)
    for p in parts:
        word=re.sub(r"[,.:;?!]+$","",p)
        punct=p[len(word):]
        if not word:
            if toks: toks[-1]['b']=max(toks[-1]['b'],2 if punct in '?!' else 1); continue
        b=2 if re.search(r"[.?!]",punct) else (1 if punct else 0)
        toks.append({'w':word,'n':syl(word),'b':b})
    toks[-1]['b']=2
tot=sum(t['n'] for t in toks)
# expected voiced position of each break, then snap to gaps by DP (monotone)
cum=0; brks=[]
for i,t in enumerate(toks):
    cum+=t['n']
    if t['b']==2 and i<len(toks)-1: brks.append((i,cum/tot*V,t['b']))
G=[(to_voiced(a),b-a,a,b) for a,b in gaps]
INF=1e18
nb,ng=len(brks),len(G)
# dp over breaks; each break picks a gap or "none" (strength-1 breaks may stay unsnapped)
best=[[INF]*(ng+1) for _ in range(nb+1)]; prv=[[None]*(ng+1) for _ in range(nb+1)]
best[0][0]=0  # state j = number of gaps consumed so far (next gap index allowed >= j)
for k,(i,e,s) in enumerate(brks):
    for j in range(ng+1):
        c=best[k][j]
        if c>=INF: continue
        # option skip
        pen=(6.0 if s==2 else 1.0)
        if c+pen<best[k+1][j]: best[k+1][j]=c+pen; prv[k+1][j]=(j,None)
        for g in range(j,ng):
            p,d,_,_=G[g]
            if p-e>1.3: break
            if e-p>1.3: continue
            cc=c+((p-e)/0.45)**2 - (4 if s==2 else 2)*min(d,0.4)/0.4
            if cc<best[k+1][g+1]: best[k+1][g+1]=cc; prv[k+1][g+1]=(j,g)
j=min(range(ng+1),key=lambda x:best[nb][x]); snap={}
for k in range(nb,0,-1):
    pj,g=prv[k][j]
    if g is not None: snap[brks[k-1][0]]=G[g]
    j=pj
# assign times: anchors at snapped gaps, linear by syllables between anchors (voiced time)
anch=[(-1,0.0)]+[(i,snap[i][0]) for i,_,_ in brks if i in snap]+[(len(toks)-1,V)]
words=[]
for (i0,v0),(i1,v1) in zip(anch,anch[1:]):
    seg=toks[i0+1:i1+1]; n=sum(t['n'] for t in seg); v=v0
    for t in seg:
        s=from_voiced(v+1e-4); v+=(v1-v0)*t['n']/n; e=from_voiced(v)
        words.append({'w':t['w'],'s':round(s,3),'e':round(e,3)})
json.dump(words,open(out,'w'),ensure_ascii=False)
print(f"{len(words)} mots, {len(snap)}/{len(brks)} pauses accrochées, durée {dur:.1f}s")
for w in words:
    pass
