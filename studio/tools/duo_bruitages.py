# Petits bruitages mignons fabriqués par calcul (100 % à nous) pour Pépin & Plouf.
import numpy as np, scipy.signal as s, scipy.io.wavfile as w, sys
R=44100; d=sys.argv[1]
def T(x): return np.arange(int(R*x))/R
def osc(f): return np.sin(2*np.pi*np.cumsum(f)/R)
def out(n,x): x=x/np.abs(x).max()*.7; k=300; x[-k:]*=np.linspace(1,0,k); w.write(f'{d}/{n}.wav',R,(x*32767).astype('int16'))
rng=np.random.default_rng(1)
t=T(.5); out('boing',(osc(230+150*np.exp(-t*3)*np.sin(2*np.pi*13*t)+120*t)+.35*osc(460+300*np.exp(-t*3)*np.sin(2*np.pi*13*t)))*np.exp(-t*7))
t=T(.07); out('tic',osc(1500*np.exp(-t*25)+500)*np.exp(-t*70))
t=T(.13); out('pop',osc(380+1500*(t/.13)**1.6)*np.exp(-t*22)*np.minimum(1,t*600))
t=T(.24); f=900+800*np.sin(np.pi*t/.24)**2; out('couic',(osc(f)+.4*osc(2*f)+.2*osc(3*f))*np.sin(np.pi*t/.24)**.6)
t=T(1.0); out('ding',sum(a*osc(np.full_like(t,q))*np.exp(-t*c)*(t>dl) for q,a,c,dl in[(1318,.6,5,0),(1976,.8,4.5,.09),(3952,.2,9,.09)]))
t=T(.32); n=rng.standard_normal(len(t)); sos=[s.sosfilt(s.butter(2,[c*.7,c*1.4],'band',fs=R,output='sos'),n) for c in(500,1100,2200)]; x=t/.32; out('glisse',(sos[0]*(1-x)+sos[1]*np.sin(np.pi*x)+sos[2]*x)*np.sin(np.pi*x)**1.5)
t=T(.55); f=210+60*(t/.55)+9*np.sin(2*np.pi*24*t); v=s.sawtooth(2*np.pi*np.cumsum(f)/R); v=s.sosfilt(s.butter(2,[350,1500],'band',fs=R,output='sos'),v); out('effort',v*np.sin(np.pi*t/.55)**.5)
t=T(.42); f=520+260*t/.42+40*np.sign(np.sin(2*np.pi*31*t)); v=osc(f)+.6*osc(f*2.01)+.4*osc(f*3.02); out('grince',v*np.sin(np.pi*t/.42)**.7*(.6+.4*np.sin(2*np.pi*31*t)))
t=T(.34); n=rng.standard_normal(len(t)); e=sum(np.exp(-np.maximum(0,t-a)*q)*(t>=a)*v for a,q,v in[(0,90,1),(.05,120,.7),(.09,70,.9),(.16,90,.5),(.21,80,.35)]); out('croque',s.sosfilt(s.butter(2,[900,5200],'band',fs=R,output='sos'),n)*e)
t=T(1.0); n=rng.standard_normal(len(t)); out('vapeur',s.sosfilt(s.butter(2,[2600,9000],'band',fs=R,output='sos'),n)*np.minimum(1,t*25)*np.exp(-t*2.2)+.25*osc(1900+500*t)*np.minimum(1,t*12)*np.exp(-t*3))
t=T(2.3); n=rng.standard_normal(len(t)); souffle=s.sosfilt(s.butter(2,[90,1100],'band',fs=R,output='sos'),n)*(1+.35*np.sin(2*np.pi*13*t)*np.sin(2*np.pi*3.1*t)); crep=s.sosfilt(s.butter(2,[1500,6000],'band',fs=R,output='sos'),n*(rng.random(len(t))>.9965)*9); out('feu',(souffle+crep)*np.minimum(1,t*14)*np.minimum(1,(2.3-t)*2.2))
