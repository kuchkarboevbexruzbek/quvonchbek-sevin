# Ovozni kadrlarga joylaydi: ../ovoz/v1_xom.mp3 -> out/voice.wav va src/voice.json (subtitr so'z vaqtlari)
import json,subprocess,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SR=44100;TL=json.load(open('timeline.json'));N=int((TL['frames']/30+.4)*SR)
raw=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','../ovoz/v1_xom.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
# har kadr: so'zlarning xom fayldagi boshlanishi, oxirgisi — keyingi gapgacha chegara
L={'01a':[.08,.44,.96,1.36,1.68,2.5],'01b':[2.55,2.88,3.4,3.6,4.68,4.88,5.49,6.43],'02a':[6.45,6.68,7,7.2,7.52,7.96,8.91],'03a':[10.75,11.36,11.76,12.04,12.91],
'03b':[12.93,13.87],'03c':[13.89,14.77],'03d':[14.79,15.71],'03e':[15.73,17.02],'03f':[17.04,17.84,18.48,18.76,18.96,19.95],'04':[19.97,20.16,20.44,20.8,21.28,21.76,22.16,22.48,22.84,23.57],
'05a':[23.59,24.08,24.64,24.92,25.68,26.08,26.83],'05b':[27.42,27.68,28.51,28.92,29.78],'06a':[29.8,30.28,30.92,31.36,31.96,33.08],'06b':[33.1,33.36,34.38,34.64,34.88,35.88],
'07a':[37.62,37.96,38.76,39.04,39.6,40.0,40.67],'07b':[40.69,41.07,41.79,43.01,43.72],'08a':[43.74,44.24,44.68,45.24,45.6,46.0,46.52,47.27],'08b':[47.29,47.6,48.08,48.74,49.04,49.43,50.25],
'09a':[50.27,50.76,51.29,51.52,51.8,52.41,52.8,53.57,53.84,54.08,55.0],'09p':[55.02,55.48,55.84,56.16,56.84],'10a':[58.58,58.96,59.12,59.44,59.84,60.04,60.52,61.21],'10b':[61.23,61.68,62.12,62.32,62.72,63.45],
'11a':[63.47,63.92,64.24,64.72,65.32],'11b':[65.34,65.84,66.6,67.52,68.3],'12a':[68.32,68.68,69.04,69.68,70.0,70.72],'12p':[70.74,71.36,72.03],'12c':[72.96,73.48,74.2,74.7,75.12,75.78],
'13a':[75.8,76.24,76.84,77.28,77.68,78.29],'13b':[78.31,78.76,79.48,79.92,80.4,80.76,81.28,81.8],'14a':[83.35,83.72,84.08,84.69,85.32,85.82],'14b':[85.84,86.52,86.9,87.11,87.84,88.52]}
HUS={'02p':[(8.93,9.6),(9.73,10.6)],'06p':[(35.9,36.6),(36.71,37.5)],'09p':[(56.86,57.5),(57.67,58.4)],'12p':[(72.05,72.9)],'13p':[(81.82,82.5),(82.54,83.3)]}
OPT=json.load(open('out/capopt.json'))  # eski subtitr rejasi (ta,tb) — voqealarga mos joylash uchun
SOFT={'03f','07b','12a','14a'}
x=sosfilt(butter(2,85/(SR/2),'high',output='sos'),raw);x=x+.22*sosfilt(butter(2,3200/(SR/2),'high',output='sos'),x)
w=int(.012*SR);E=np.sqrt(np.convolve(x*x,np.ones(w)/w,'same'));TH=10**(-40/20)
def cut(a,b):
    i,j=int(a*SR),min(len(x),int(b*SR));on=np.where(E[i:j]>TH)[0]
    s=max(i,i+on[0]-int(.02*SR));e=min(j,i+on[-1]+int(.05*SR));y=x[s:e].copy();n=int(.006*SR);y[:n]*=np.linspace(0,1,n);m=int(.03*SR);y[-m:]*=np.linspace(1,0,m);return y,s/SR,e/SR
def level(y,db):
    e=np.sqrt(np.convolve(y*y,np.ones(w)/w,'same'));r=np.sqrt((y[e>e.max()*.12]**2).mean());return y*10**(db/20)/r
def comp(y):
    e=np.sqrt(np.convolve(y*y,np.ones(1500)/1500,'same'))+1e-6;t=10**(-17/20);g=np.where(e>t,(e/t)**-.45,1);return y*g
out=np.zeros(N);VO={};rep=[]
def put(y,t):
    s=int(t*SR);n=min(len(y),N-s);out[s:s+n]+=y[:n]
for sh in TL['shots']:
    i=sh['id'];D=sh['dur'];T0=sh['start'];hs=[t for t,n,v in sh['sfx'] if n.startswith('hus')]
    for (a,b),t in zip(HUS.get(i,[]),hs):
        y,_,_=cut(a,b);y=level(y,-14.5);put(y,T0+t);rep.append((i,'HUS',round(t,2),round(t+len(y)/SR,2),round(D,2)))
        if i=='13p': # hamma birga
            for r,g,o in((1.16,.4,.02),(.88,.45,.03),(1.3,.28,.04)):k=np.interp(np.arange(0,len(y)-1,r),np.arange(len(y)),y);put(k*g,T0+t+o)
    if i not in L:continue
    W=L[i];words=sh['text'].replace('*','').split(' ');assert len(words)==len(W)-1,(i,words)
    # ichki jimliklar bo'yicha bo'laklarga ajratamiz
    P=[[0]]
    for k in range(1,len(words)):
        seg=E[int((W[k]-.16)*SR):int((W[k]-.02)*SR)]
        (P.append([k]) if (seg<TH).mean()>.75 else P[-1].append(k))
    plan=OPT[i];lim=(hs[0] if hs and i in('09p','12p') else D)-.03;C=[]
    for p in P:y,s,e=cut(W[p[0]]-.04 if p[0] else W[0],W[p[-1]+1]-(.05 if p[-1]+1<len(words) else 0));C.append([p,y,s,e])
    dur=[len(c[1])/SR for c in C];st=[];prev=-.08
    for c,d in zip(C,dur):t=max(prev+.08,plan[c[0][0]]);st.append(t);prev=t+d
    nxt=lim
    for k in range(len(C)-1,-1,-1):st[k]=min(st[k],nxt-dur[k]);nxt=st[k]-.07
    ok=st[0]>=-.001
    if not ok:st=[max(0,st[0])]+st[1:]
    ts=[0]*len(words)
    for (p,y,s,e),t in zip(C,st):
        put(level(y,-20 if i in SOFT else -17.5),T0+max(0,t))
        for k in p:ts[k]=round(max(0,t+max(0,W[k]-s)-.04),3)
    VO[i]=ts;rep.append((i,len(C),round(st[0],2),round(st[-1]+dur[-1],2),round(D,2),'' if ok else '!! SIGMADI'))
y=comp(out);y/=np.abs(y).max();wavfile.write('out/voice.wav',SR,(y*.95*32767).astype(np.int16));json.dump(VO,open('src/voice.json','w'))
for r in rep:print(*r)
