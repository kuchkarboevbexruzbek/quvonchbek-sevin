# Musiqa + barcha SFX noldan sintez qilinadi (mualliflik huquqi toza)
import json,numpy as np,sys
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d as U1
SR=44100;TL=json.load(open('timeline.json'));N=int((TL['frames']/30+.4)*SR);rs=np.random.RandomState(4)
def T(d):return np.arange(int(d*SR))/SR
def filt(x,f,kind='low',o=2):return sosfilt(butter(o,np.clip(np.array(f)/(SR/2),1e-4,.99),kind,output='sos'),x)
def nz(d):return rs.randn(int(d*SR))
def env(t,a,d):return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d)
def saw(f,t):
    ph=np.cumsum(f*np.ones_like(t))/SR;return 2*(ph%1)-1
def sweep(f0,f1,t,p=1):return f0*(f1/f0)**((t/t[-1])**p)
def sinf(f):return np.sin(2*np.pi*np.cumsum(f)/SR)
def norm(x):return x/(np.abs(x).max()+1e-9)
def fade(x,a=.005,b=.03):
    n=int(a*SR);m=int(b*SR);x=x.copy();x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
def rev(x,d=1.2,w=.3):
    ir=nz(d)*np.exp(-T(d)/(d/5));ir=filt(ir,4500);ir/=np.sqrt((ir**2).sum());y=np.concatenate([x,np.zeros(len(ir))]);return y+w*fftconvolve(y,ir)[:len(y)]
# --- SFX ---
def whoosh(d=.5):t=T(d);return fade(filt(nz(d),[400,5000],'band')*np.sin(np.pi*t/d)**2)
def boom(d=1.4):t=T(d);return norm(np.sin(2*np.pi*(38*t+ 22*(1-np.exp(-t*14))/ (2*np.pi)*4))*np.exp(-t*3)+.35*filt(nz(d),300)*np.exp(-t*9)*3)
def thud():t=T(.35);return norm(sinf(sweep(150,45,t,.5))*np.exp(-t*13)+.4*filt(nz(.35),900)*np.exp(-t*40))
def crash():d=1.5;t=T(d);x=filt(nz(d),6000)*np.exp(-t*4.5);b=np.zeros_like(t)
def _crash():
    d=1.5;t=T(d);x=filt(nz(d),5000)*np.exp(-t*6)*.8
    for i in range(16):
        s=int(rs.rand()*.8*SR);q=T(.09);h=filt(nz(.09),[300,2500],'band')*np.exp(-q*50)*(1-s/SR);x[s:s+len(h)]+=h*1.3
    return norm(x+boom(d)*1.0)
def growl(f0,f1,d,form=(500,1100),rough=28):
    t=T(d);f=sweep(f0,f1,t)*(1+.06*np.sin(2*np.pi*rough*t)+.03*filt(nz(d),30)*8);x=saw(f,t)+.6*saw(f*.503,t)+.5*nz(d);y=sum(filt(x,[c*.7,c*1.4],'band') for c in form)+.5*filt(x,250);return norm(np.tanh(3*y*(1+.5*np.sin(2*np.pi*rough*t)))*np.sin(np.pi*(t/d)**.55)**.8)
def roar():return rev(growl(150,62,1.5),1.0,.35)
def monster():return rev(growl(70,30,2.4,(260,620,1400),17),2,.5)
def howl(d=1.2):t=T(d);f=np.interp(t,[0,.25,.8,d],[330,620,600,420])*(1+.012*np.sin(2*np.pi*6*t));return rev(sum(np.sin(2*np.pi*np.cumsum(f*k)/SR)/k**1.6 for k in(1,2,3,4))*np.sin(np.pi*t/d)**.7,1.4,.5)
def screech():t=T(.6);f=sweep(2300,1500,t)*(1+.03*np.sin(2*np.pi*38*t));return rev(np.tanh(2*saw(f,t)*.5+.3*nz(.6))*env(t,.03,.25),.8,.3)
def snort():t=T(.5);return norm(filt(nz(.5),[150,900],'band')*np.sin(np.pi*t/.5)**.5*(1+.6*np.sin(2*np.pi*31*t)))
def _hus(f0=235,f1=175,k=1.0,punch=.7):# "HUS!" - nafasli h + u + s (bitta anjimaniya)
    d=.62;t=T(d);x=np.zeros_like(t)
    h=T(.085);a=filt(nz(.085),[420,1000],'band')*1.5+.55*filt(nz(.085),[1500,3200],'band');a=norm(a)*np.sin(np.pi*h/.085)**.7;x[:len(a)]+=a*.6
    v=T(.17);f=sweep(f0,f1,v)*(1+.012*np.sin(2*np.pi*27*v));g=saw(f,v)+.22*nz(.17);u=filt(g,[300*k,470*k],'band')*2.7+filt(g,[720*k,1020*k],'band')*1.5+.22*filt(g,[2300*k,2900*k],'band')+.12*filt(g,[3300*k,3900*k],'band');u=norm(np.tanh(1.8*u))*np.minimum(1,v/.018)*np.clip((.17-v)/.05,0,1)**.6;q=int(.06*SR);x[q:q+len(u)]+=u*.95
    z=T(.27);c=filt(nz(.27),[4800,9800],'band',3)+.25*filt(nz(.27),[3400,4800],'band');c=norm(c)*np.minimum(1,z/.03)*np.exp(-np.maximum(0,z-.09)*13);q=int(.205*SR);x[q:q+len(c)]+=c*.5
    b=sinf(sweep(112,46,t,.3))*np.exp(-t*9);return norm(np.tanh(1.3*(x+punch*b)))
def hus():return _hus()
def hus2():return _hus(262,168,1.0,.95)
def husall():# hamma birga: 6 ta ovoz sal siljib
    x=np.zeros(int(.85*SR))
    for f0,k,o,a in((235,1,0,1),(300,1.14,.012,.7),(185,.92,.02,.8),(330,1.2,.03,.55),(145,.84,.026,.8),(262,1.06,.04,.6)):h=_hus(f0,f0*.72,k,.5);q=int(o*SR);x[q:q+len(h)]+=h*a
    return rev(norm(x),.7,.25)
def touch():t=T(.7);return rev(sum(np.sin(2*np.pi*f*t)*np.exp(-t*(5+i)) for i,f in enumerate((880,1320,1760,2640)))*.5+thud_pad(t),1,.4)
def thud_pad(t):return .8*np.sin(2*np.pi*70*t)*np.exp(-t*12)
def arp(fs,dt,dec=6,kind=1):
    x=np.zeros(int((dt*len(fs)+1)*SR))
    for i,f in enumerate(fs):t=T(.9);n=(np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*2*f*t)+.15*np.sin(2*np.pi*3.01*f*t))*np.exp(-t*dec);s=int(i*dt*SR);x[s:s+len(n)]+=n
    return norm(x)
def magic():return rev(arp([1047,1319,1568,2093,2637,3136],.055,7),1.2,.45)
def morph():t=T(.8);r=filt(nz(.8),[500,6000],'band')*(t/.8)**2*np.exp(-np.maximum(0,t-.5)*12);x=np.zeros(int(2.2*SR));x[:len(r)]+=norm(r)*.25;m=arp([523,659,784,1047,1319],.045,5);x[int(.1*SR):int(.1*SR)+len(m)][:]+=m*.7;b=boom(1);x[:len(b)]+=b*.7;return rev(x,1,.3)
def ding():return rev(arp([1568,2349],.07,6),.8,.3)
def pop():t=T(.12);return sinf(sweep(320,1100,t))*np.exp(-t*22)
def blink():return arp([1800,2300],.06,20)
def tick():t=T(.05);return filt(nz(.05),3000,'high')*np.exp(-t*120)
def chirp():
    x=np.zeros(int(.5*SR))
    for i,(a,b) in enumerate(((900,1900),(1300,2500))):t=T(.13);c=sinf(sweep(a,b,t))*np.sin(np.pi*t/.13);s=int(i*.17*SR);x[s:s+len(c)]+=c
    return rev(x,.5,.2)
def wind(d=2.4):t=T(d);m=.6+.4*np.sin(2*np.pi*.5*t);return norm(filt(nz(d),[200,900],'band')*m*np.sin(np.pi*t/d))
def steps(d=1.5,r=.21):
    x=np.zeros(int((d+.2)*SR))
    for i in range(int(d/r)):t=T(.08);h=filt(nz(.08),1100)*np.exp(-t*45)+.6*np.sin(2*np.pi*95*t)*np.exp(-t*40);s=int(i*r*SR);x[s:s+len(h)]+=h
    return norm(x)
def gallop():
    x=np.zeros(int(1.0*SR))
    for i in range(12):t=T(.1);h=np.sin(2*np.pi*(80+10*(i%3))*t)*np.exp(-t*35)+.5*filt(nz(.1),700)*np.exp(-t*40);s=int((i*.078)*SR);x[s:s+len(h)]+=h*(.4+.6*i/12)
    return norm(x)
def step1():return norm(thud()+.5*np.pad(filt(nz(.2),1500)*np.exp(-T(.2)*25),(0,len(T(.35))-len(T(.2)))))
def trip():t=T(.6);w=sinf(sweep(900,220,t,.8)*(1+.05*np.sin(2*np.pi*11*t)))*np.sin(np.pi*t/.6)**.5*.5;k=thud();w[:len(k)]+=k;return norm(w)
def sad():
    x=np.zeros(int(1.7*SR))
    for i,f in enumerate((392,370,349,311)):d=.55 if i==3 else .24;t=T(d);g=saw(f*(1+.012*np.sin(2*np.pi*6*t)*(i==3)),t);n=filt(g,1400)*env(t,.02,.35);s=int(i*.24*SR);x[s:s+len(n)]+=n
    return rev(norm(x),.6,.2)
def bow():t=T(.9);return norm(.8*sinf(sweep(240,60,t,.6))*np.exp(-t*4)+.4*filt(nz(.9),500)*np.sin(np.pi*t/.9))
def crowd():
    d=1.8;t=T(d);x=filt(nz(d),[500,2200],'band')*np.sin(np.pi*t/d)*.6
    for i in range(14):f=220+rs.rand()*260;x+=filt(saw(f*(1+.03*np.sin(2*np.pi*(4+rs.rand()*3)*t+i)),t),[600,1400],'band')*np.sin(np.pi*np.clip(t/d+rs.rand()*.2-.1,0,1))*.13
    return norm(x)
def laugh():
    x=np.zeros(int(1.5*SR))
    for v in range(4):
        f0=190+v*62;s0=v*.05
        for i in range(6):t=T(.11);f=f0*(1.25-.05*i);g=saw(f*np.ones_like(t),t)+.5*nz(.11);h=(filt(g,[600,1000],'band')+.7*filt(g,[1200,1700],'band'))*np.sin(np.pi*t/.11);s=int((s0+i*.17)*SR);x[s:s+len(h)]+=h*(1-i*.09)
    return rev(norm(x),.4,.15)
def sting():t=T(1.3);return rev(sum(filt(saw(f*np.ones_like(t),t),2200) for f in(147,208,294,415))*env(t,.01,.5),1.2,.4)
def coins():
    x=np.zeros(int(1.3*SR))
    for i in range(20):t=T(.18);f=2600+rs.rand()*2600;h=(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.47*t))*np.exp(-t*30);s=int(rs.rand()*1.0*SR);x[s:s+len(h)]+=h*(.4+rs.rand()*.6)
    return norm(x)
def metal(d=1.4):t=T(d);return sum(np.sin(2*np.pi*f*t+i)*np.exp(-t*(3+i*.8)) for i,f in enumerate((183,297,431,618,922,1377,2101)))
def cage():return rev(norm(metal()+1.6*np.pad(thud(),(0,len(T(1.4))-len(thud())))*2),1,.3)
def cagebreak():x=_crash();m=norm(metal(1.5));return norm(x+.8*m+.4*np.roll(norm(metal(1.5)),9000))
def cricket():t=T(2.4);return filt(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*28*t)>0)*((t%.62)<.3),6000)*.5
def hit():return norm(thud()+.9*np.pad(filt(nz(.12),[800,5000],'band')*np.exp(-T(.12)*40),(0,len(T(.35))-len(T(.12)))))
def wingbeat():
    x=np.zeros(int(1.2*SR))
    for i in range(3):t=T(.4);h=filt(nz(.4),500)*np.sin(np.pi*t/.4)**2;s=int(i*.33*SR);x[s:s+len(h)]+=h
    return norm(x)
def fire(d=1.1):t=T(d);return norm(filt(nz(d),[90,1800],'band')*np.minimum(1,t/.1)*np.exp(-np.maximum(0,t-.7)*6)*(1+.5*filt(nz(d),18)*12))
def charge(d=1.1):t=T(d);return fade(norm(filt(nz(d),[90,1500],'band')*(t/d)+.4*sinf(sweep(70,260,t))*(t/d)),.01,.1)
def heart():
    x=np.zeros(int(.6*SR))
    for s0,a in((0,1),(.2,.7)):t=T(.2);h=sinf(sweep(75,42,t))*np.exp(-t*16)*a;s=int(s0*SR);x[s:s+len(h)]+=h
    return norm(x)
def riser(d=.92):t=T(d);return fade(norm(filt(nz(d),2500,'high')*.5*(t/d)**2+sinf(sweep(180,1100,t))*(t/d)**2*.6),.01,.01)
def fizzle():t=T(.8);return norm(filt(nz(.8),3000,'high')*np.exp(-t*4))
def choirfx():t=T(2.4);x=sum(filt(saw(f*(1+.006*np.sin(2*np.pi*5*t+i)),t),[500,1100],'band')+.4*filt(saw(f*1.004*np.ones_like(t),t),700) for i,f in enumerate((220,261.6,329.6,440,523.3)));return rev(norm(x)*np.sin(np.pi*t/2.4)**.6,1.6,.4)
def rumble(d=2.6):t=T(d);return norm(filt(nz(d),110)*np.sin(np.pi*t/d)**.6*(1+.4*np.sin(2*np.pi*9*t)))
def eyes():return rev(norm(.7*boom(1.2)+.6*np.pad(arp([196,277,392,554],.03,3)[:len(T(1.2))],(0,max(0,len(T(1.2))-len(arp([196,277,392,554],.03,3)))))),1.4,.5)
def drone(d=2.8):t=T(d);return norm(filt(saw(55*np.ones_like(t),t)+saw(55.4*np.ones_like(t),t)+.5*saw(82.6*np.ones_like(t),t),260)*np.sin(np.pi*t/d)**.6)
FX=dict(crash=_crash,choir=choirfx)
VOL=dict(hus=.32,hus2=.36,husall=.4,boom=.8,roar=.75,monster=.95,crash=.8,cagebreak=.8,wind=.35,crowd=.3,laugh=.45,steps=.4,gallop=.6,cricket=.12,drone=.4,choir=.45,rumble=.8,coins=.28,howl=.4,screech=.28,whoosh=.45,tick=.3,magic=.35,touch=.55,morph=.6,ding=.45,pop=.6,chirp=.5,sad=.4,blink=.25,fire=.6,charge=.6,heart=.95,riser=.5,fizzle=.35,snort=.6,sting=.5,trip=.55)
mus=np.zeros(N);sfx=np.zeros(N)
def add(buf,x,t,v=1):
    s=int(t*SR);
    if s>=N or s<0:return
    x=x[:N-s];buf[s:s+len(x)]+=x*v
for sh in TL['shots']:
    for t,n,v in sh['sfx']:
        f=FX.get(n) or globals()[n];add(sfx,norm(f()),sh['start']+t,VOL.get(n,.55)*v)
# --- MUSIQA: 128.6 BPM, 8-lik nota = 7 kadr ---
E8=7/30;ch=[[45,57,60,64],[41,53,57,60],[48,55,60,64],[43,55,59,62]];mf=lambda m:440*2**((m-69)/12)
def kick():t=T(.3);return sinf(sweep(140,44,t,.4))*np.exp(-t*13)
def snare():t=T(.22);return .7*filt(nz(.22),1200,'high')*np.exp(-t*20)+.5*np.sin(2*np.pi*190*t)*np.exp(-t*28)
def hat():t=T(.06);return filt(nz(.06),7000,'high')*np.exp(-t*70)
def taiko():t=T(.6);return sinf(sweep(110,58,t,.4))*np.exp(-t*7)+.3*filt(nz(.6),800)*np.exp(-t*30)
def clap():t=T(.18);return filt(nz(.18),[900,3500],'band')*np.exp(-t*26)
K,SN,HH,TK,CL=[norm(f()) for f in(kick,snare,hat,taiko,clap)]
C={}
def note(kind,m,d):
    k=(kind,m,round(d,2))
    if k in C:return C[k]
    t=T(d);f=mf(m)
    if kind=='pluck':x=sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*(5+3.2*h))/h for h in range(1,8))
    if kind=='bell':x=np.sin(2*np.pi*f*t)*np.exp(-t*4)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*8)+.25*np.sin(2*np.pi*f*4*t)*np.exp(-t*10)
    if kind=='bass':x=np.tanh(1.6*(np.sin(2*np.pi*f*t)+.45*filt(saw(f*np.ones_like(t),t),500)))*np.exp(-t*3)
    if kind=='pad':x=filt(sum(saw(f*q*np.ones_like(t),t) for q in(.996,1,1.005)),1100)*np.minimum(1,t/.25)*np.minimum(1,(d-t)/.3)
    if kind=='brass':x=filt(sum(saw(f*q*np.ones_like(t),t) for q in(.997,1.003)),1900)*env(t,.03,d*.6)
    if kind=='str':x=filt(sum(saw(f*q*np.ones_like(t),t) for q in(.996,1.004)),2600)*env(t,.012,.09)
    C[k]=fade(norm(x),.003,.03);return C[k]
def moodat(t):
    for s in TL['shots']:
        if s['start']-1e-6<=t<s['start']+s['dur']-1e-6:return s['mood'],t-s['start']
    return 'end',9
steps8=int(TL['frames']/7);mel=[12,7,12,14,16,14,12,7]
for k in range(steps8):
    t=k*E8;m,_=moodat(t);c=ch[(k//8)%4];b=k%8;P=lambda i,o=0:c[1+i%3]+12*o;A=lambda kind,n,v,d=.5,dt=0:add(mus,note(kind,n,d),t+dt,v)
    full=m in('hook','run','battle','grand','triumph','joy')
    if full:
        if b in(0,3,4):add(mus,K,t,.5)
        if b in(2,6):add(mus,SN,t,.3);add(mus,CL,t,.18)
        add(mus,HH,t,.1);add(mus,HH,t+E8/2,.06);A('bass',c[0]-(12 if c[0]>44 else 0)+(12 if b==7 else 0),.34,.3)
        for j in(0,1):A('str',P(b*2+j,0 if m=='battle' else 1),.13,.22,j*E8/2)
        if b in(0,3,6) and m!='run':
            for i in range(3):A('brass',P(i)-(12 if m=='battle' else 0),.11,.42)
        if m in('triumph','grand','joy') :A('bell',P(0,1)+[0,0,7,0,12,0,7,0][b]*(b%2==0),.12 if b%2==0 else 0,.8)
        if b==0 and m in('grand','triumph'):
            for i in range(3):A('pad',P(i),.12,E8*8)
        if m=='run':A('pluck',P(b,1),.16)
    if m=='fun':
        if b%2==0:add(mus,K,t,.36)
        else:add(mus,CL,t,.18)
        A('pluck',P(b*2,1),.26);A('bass',c[0],.24,.25)
    if m=='kings':
        if b%2==0:add(mus,TK,t,.6)
        if b==7:add(mus,TK,t+E8/2,.35)
        if b==0:
            for i in range(3):A('brass',P(i)-12,.15,.9)
        A('str',P(b),.12,.22)
    if m in('mystery','silence','twist'):
        if b==0:
            for i in range(2):A('pad',P(i)-(0 if m=='mystery' else 12),.13,E8*8)
        if m=='mystery' and b in(0,3,5):A('bell',P(b,2),.12,1.2)
        if m=='twist' and b%4==0:
            add(mus,TK,t,.6);
            for i in range(3):A('brass',P(i)-24,.16,1.1)
    if m=='cute':
        A('bell',P([0,1,2,1,0,2,1,2][b],1+(b==4)),.2,1)
        if b%4==0:A('pluck',c[0]+12,.24)
        if b%4==2:
            for i in range(3):A('pluck',P(i),.1)
    if m=='sad':
        if b%4==0:
            for i in range(3):A('pluck',P(i),.16,1.6);A('bell',P(i,0),.07,1.6)
        if b==0:
            for i in range(3):A('pad',P(i),.09,E8*8)
    if m in('dark','tense'):
        if b in(0,3,6):A('bass',c[0]-(12 if c[0]>44 else 0),.36,.32);add(mus,K,t,.38)
        if b==4:add(mus,SN,t,.2)
        A('str',P(b)-(0 if b%2 else 12),.12,.22)
        if m=='tense':add(mus,HH,t,.09);add(mus,HH,t+E8/2,.07)
    if m=='fall' and b%2==0:A('pluck',P(b)-b,.18)
    if m=='end' and _<.1:
        for i in range(3):A('pad',P(i)-12,.2,3.2);A('bell',P(i,1),.15,2.5)
wet=rev(mus,1.1,.13)[:N];mus=norm(wet)
# SFX kuchli joylarda musiqa pasayadi; HUS kadrlarida deyarli o'chadi
e=np.abs(sfx);w=int(.03*SR);e=np.convolve(e,np.ones(w)/w,'same');e=filt(np.maximum(e,0),5);duck=1/(1+2.6*np.clip(e,0,1))
g=np.ones(N)
for s in TL['shots']:
    if 'push' in s['mood']:
        a=int(s['start']*SR);b=int((s['start']+s['dur'])*SR);g[a:b]=.35
g=np.convolve(g,np.ones(2000)/2000,'same')
import os
if os.path.exists('out/voice.wav'):
    vo=wavfile.read('out/voice.wav')[1]/32767.;vo=np.pad(vo,(0,max(0,N-len(vo))))[:N];q=np.convolve(np.abs(vo),np.ones(int(.05*SR))/int(.05*SR),'same');q=np.maximum(filt(q,4),0);vd=1/(1+9*np.clip(q,0,.4));sd=1/(1+4.5*np.clip(q,0,.4))
else:vo=np.zeros(N);vd=sd=1
bg=mus*.36*duck*g*vd+sfx*.5*sd;vx=vo*.95
if np.abs(vo).max()>0:# gapirayotganda fon ovozdan kamida ~10 dB past
    r=lambda z,ms:np.sqrt(np.maximum(U1(z*z,int(ms*SR/1000)),1e-10))
    ve=r(vx,260);be=r(bg,90);act=np.clip((ve-.012)/.03,0,1);gain=np.minimum(1,ve*.31/be);gain=1-act*(1-gain)
    n=int(.05*SR);gain=U1(U1(gain,n),n);bg=bg*gain
np.save('out/bg.npy',bg.astype(np.float32));np.save('out/vx.npy',vx.astype(np.float32))
for nm,out in(('mix',bg+vx),('musiqa',mus*.6*g)):
    y=np.tanh(1.25*out);y=y/np.abs(y).max()*.93;n=int(.5*SR);y[-n:]*=np.linspace(1,0,n)
    d=int(.011*SR);hi=filt(y,2500,'high');L=y+.10*np.roll(hi,d);Rr=y-.10*np.roll(hi,d);st=np.stack([L,Rr],1);st=st/np.abs(st).max()*.93
    wavfile.write(f'out/{nm}.wav',SR,(st*32767).astype(np.int16))
print('audio',N/SR,'peak ok; rms',np.sqrt((y**2).mean()))
