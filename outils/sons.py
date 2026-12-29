# Studio sonore des Cendres : tous les bruitages sont calculés ici, sans enregistrement.
import numpy as np, json, subprocess, sys
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
SR=44100
R=np.random.default_rng(7)
def T(d): return np.arange(int(d*SR))/SR
def at(parts,tail=0):
    n=max(int(s*SR)+len(x) for s,x in parts)+int(tail*SR); o=np.zeros(n)
    for s,x in parts: i=int(s*SR); o[i:i+len(x)]+=x
    return o
def flt(x,kind,f,order=2): return sosfilt(butter(order,np.clip(np.array(f)/(SR/2),1e-4,.99),kind,output='sos'),x)
def lp(x,f,o=2): return flt(x,'low',f,o)
def hp(x,f,o=2): return flt(x,'high',f,o)
def bp(x,a,b,o=2): return flt(x,'band',[a,b],o)
def env(d,a=.003,k=5,c=1): t=T(d); return np.minimum(1,t/a)*np.exp(-k*(t/d)**c)*np.minimum(1,(d-t)/.01)
def noise(d): return R.standard_normal(int(d*SR))
def drive(x,g): return np.tanh(x*g)/np.tanh(g)
def sweepf(x,f0,f1,q=1.5,curve=1):   # bruit filtré dont la bande glisse
    n=len(x); o=np.zeros(n); B=1024; w=np.hanning(B*2); x=np.concatenate([x,np.zeros(B*2)]); o=np.zeros(len(x))
    fr=np.fft.rfftfreq(B*2,1/SR)
    for i in range(0,n,B):
        f=f0*(f1/f0)**((i/n)**curve); g=np.exp(-(np.log2((fr+1)/f)*q)**2)
        o[i:i+2*B]+=np.fft.irfft(np.fft.rfft(x[i:i+2*B]*w)*g)
    return o[:n]*1.6
def sub(f0,f1,d,k=4,g=2.5):          # grave saturé : reste audible sur un petit haut-parleur
    t=T(d); f=f1+(f0-f1)*np.exp(-t*9/d); return drive(np.sin(2*np.pi*np.cumsum(f)/SR)*env(d,.002,k),g)
def modal(freqs,d,k=6,jit=.01,bright=.7,strike=.002):
    t=T(d); o=np.zeros(len(t))
    for i,f in enumerate(freqs):
        f*=1+R.uniform(-jit,jit)
        if f<SR*.45:
            a=bright**i; o+=a*np.sin(2*np.pi*f*t+R.uniform(0,6.28))*np.exp(-t/d*(k+i*1.1))+a*.4*np.sin(2*np.pi*f*1.0035*t)*np.exp(-t/d*(k+i*1.1))
    return o*np.minimum(1,t/strike)*np.minimum(1,(d-t)/.02)/2.2
METAL=[1,1.47,2.09,2.56,3.39,4.08,5.2,6.1,7.4,8.9]; CLOCHE=[.5,1,1.2,1.5,2,2.52,3.01,4.05,5.4,6.8]; BOIS=[1,2.3,3.9,5.8]; OS=[1,2.76,5.4,7.1]; PIERRE=[1,1.73,2.4,3.3,4.6]
def grains(d,n,make,shape=1.6,amp=1): # pluie de débris
    p=[]
    for _ in range(n):
        s=d*R.random()**shape; p.append((s,make()*R.uniform(.25,1)*(1-s/d*.75)*amp))
    return at(p)
def os_(): return modal([R.uniform(500,1500)*f for f in OS],R.uniform(.04,.11),6)+0
def caillou(): return at([(0,modal([R.uniform(180,700)*f for f in PIERRE],R.uniform(.05,.14),7)),(0,lp(noise(.05),1800)*env(.05)*.6)])
def piece(): return modal([R.uniform(2300,4300)*f for f in [1,1.41,2.37,2.9]],R.uniform(.12,.4),6)
def braise(): return hp(noise(.012),1500)*env(.012,.0005,4)*2
def voix(d,f0,f1,form,rough=.3,breath=.25,vib=0,vr=0,bend=1,sh=None):   # glotte + formants
    t=T(d); u=t/d; f=f0*(f1/f0)**(u**bend)*(1+vib*np.sin(2*np.pi*vr*t))
    j=lp(noise(d),40)*14*rough*.05; f=f*(1+j); ph=np.cumsum(f)/SR
    s=(ph%1)**2*2-.7+.55*((ph*.5%1)-.5)*rough*2
    s=s+breath*noise(d)*(.4+.6*(ph%1))
    o=sum(g*bp(s,a*.86,a*1.16,1) for a,g in form)
    e=np.minimum(1,u*12)*np.minimum(1,(1-u)*4) if sh is None else np.interp(u,*sh)
    return o*e*2.2
def rever(x,d=1.6,wet=.3,dark=2600,pre=.012):
    n=int(d*SR); t=np.arange(n)/SR; ir=lp(R.standard_normal(n),dark,1)*np.exp(-6.2*t/d); ir[:int(.004*SR)]=0
    for _ in range(9): ir[int(R.uniform(.007,.07)*SR)]+=R.choice([-1,1])*R.uniform(2,6)
    ir/=np.sqrt((ir**2).sum()); w=fftconvolve(x,ir); w=np.concatenate([np.zeros(int(pre*SR)),w]); o=np.zeros(len(w)); o[:len(x)]+=x; return o+w*wet
def fin(x,peak=.9,g=1.3,hpf=32):
    # les graves sont doublés par leurs harmoniques, seules audibles sur un téléphone
    x=hp(x,hpf); x=x/np.abs(x).max(); b=lp(x,170); x=x-b*.45+bp(np.tanh(b*7),190,900,1)*.42+hp(x,1100,1)*.8
    x=drive(x/np.abs(x).max(),g); l=lp(x,230); h=x-l; l*=min(1,np.sqrt(1.15*(h**2).sum()/((l**2).sum()+1e-9))); x=l+h; x/=np.abs(x).max(); e=np.abs(x); k=len(x)-np.argmax(e[::-1]>.009); x=x[:max(k,400)]; f=min(len(x)//4,1800); x[-f:]*=np.linspace(1,0,f); return x/np.abs(x).max()*peak
def corps(f=95,d=.22): return sub(f*1.7,f*.5,d,4,3)     # masse d'un coup
S={}; V={}
def son(name,n=1,**kw):
    def deco(fn): V[name]=n; S[name]=[fin(fn(),**kw) for _ in range(n)]; return fn
    return deco
# ---- pas, armes, impacts
@son('pasTerre',4)
def _(): return rever(at([(0,lp(noise(.13),R.uniform(300,520))*env(.13,.006,5)*2.5),(.01,sub(95,50,.09,5,2)*.6),(.03,bp(noise(.1),1500,4200)*env(.1,.02,5)*.25)]),.3,.1)
@son('pasPierre',4)
def _(): return rever(at([(0,modal([R.uniform(210,290)*f for f in PIERRE],.12,8)*.8),(0,lp(noise(.05),2400)*env(.05,.001,5)*1.2),(0,sub(120,60,.1,5,2)*.7),(.03,caillou()*.25)]),1.1,.4)
@son('elan',3)
def _(): d=R.uniform(.26,.34); return at([(0,sweepf(noise(d),240,1500,1.3)*np.sin(np.pi*np.linspace(0,1,int(d*SR)))**2),(0,sweepf(noise(d),1800,5200,2)*np.sin(np.pi*np.linspace(0,1,int(d*SR)))**4*.25)])
@son('elanLourd',3)
def _(): d=R.uniform(.38,.46); w=np.sin(np.pi*np.linspace(0,1,int(d*SR)))**2; return at([(0,sweepf(noise(d),110,620,1.2)*w*1.4),(0,np.sin(2*np.pi*np.cumsum(np.linspace(48,85,int(d*SR)))/SR)*w*.5)])
@son('impactOs',3)
def _(): return rever(at([(0,corps(100,.16)*.8),(0,lp(noise(.05),3500)*env(.05,.001,5)*1.3),(0,modal([R.uniform(420,560)*f for f in OS],.14,6)),(.02,grains(.22,9,os_,1.8,.55))]),.6,.16)
@son('impactLaine',3)
def _(): return rever(at([(0,corps(72,.28)*1.2),(0,lp(noise(.2),420)*env(.2,.004,5)*3),(.015,bp(noise(.09),700,1800)*env(.09,.01,5)*.5)]),.4,.12)
@son('impactFonte',3)
def _(): f=R.uniform(170,215); return rever(at([(0,corps(105,.2)),(0,modal([f*r for r in METAL],.9,6)*.9),(0,hp(noise(.03),1500)*env(.03,.001,4)),(.01,modal([f*2.7*r for r in METAL],.35,7)*.3)]),1.2,.25)
@son('impactRoche',3)
def _(): return rever(at([(0,corps(70,.32)*1.3),(0,lp(noise(.12),1400)*env(.12,.001,5)*2.2),(.015,grains(.4,16,caillou,1.7,.7))]),.9,.22)
@son('impactTissu',3)
def _(): return rever(at([(0,corps(88,.2)),(0,lp(noise(.14),900)*env(.14,.002,5)*2.2),(.01,bp(noise(.12),2200,5200)*env(.12,.02,5)*.4)]),.6,.15)
@son('critique',2)
def _(): return rever(at([(0,sub(190,34,.55,3.2,4)*1.4),(0,hp(noise(.05),900)*env(.05,.0008,4)*1.6),(.01,modal([132*r for r in METAL],.9,5)*.5),(.03,grains(.35,12,caillou,1.7,.4))]),1.5,.35)
@son('blesse',3)
def _(): f=R.uniform(108,128); return rever(at([(0,corps(90,.18)*.9),(.02,voix(.28,f*1.25,f*.8,[(560,1),(1050,.6),(2450,.2)],.5,.35)*1.2)]),.5,.13)
@son('mortHeros')
def _(): return rever(at([(0,voix(1.05,150,58,[(600,1),(1000,.7),(2400,.2)],.7,.45,.03,6)*1.3),(.75,sub(95,30,.6,3.5,4)*1.5),(.77,lp(noise(.35),500)*env(.35,.004,5)*2.2),(.85,modal([190*r for r in METAL],.8,6)*.35)]),2.6,.5)
# ---- créatures
@son('mortSquelette',3)
def _(): return rever(at([(0,corps(80,.2)*.8),(0,lp(noise(.08),2600)*env(.08,.001,5)*1.2),(0,grains(.95,42,os_,1.35,.9)),(.3,modal([240*f for f in BOIS],.2,6)*.5),(0,voix(.5,170,60,[(380,1),(850,.5)],.9,1.4)*.35)]),1.3,.3)
@son('cliquetis',3)
def _(): return rever(at([(0,grains(.7,15,os_,1,.8)),(0,voix(.7,64,52,[(330,1),(760,.5),(1900,.15)],1,1.6)*.55)]),1,.25)
def belle(d,f,a=1): return voix(d,f,f*.76,[(620,1),(1180,.8),(2500,.35)],.45,.3,.085,R.uniform(8,10.5),.8,([0,.05,.2,.7,1],[0,.9,1,.7,0]))*a+voix(d,f*.5,f*.37,[(330,1),(700,.6)],.8,.35,.08,9,.8,([0,.05,.2,.7,1],[0,.9,1,.7,0]))*.55*a
@son('belement',4)
def _(): return rever(belle(R.uniform(.7,1.05),R.uniform(205,262)),1.1,.2)
@son('mortCharognard',2)
def _(): return rever(at([(0,belle(1.05,250,.9)),(0,voix(1.1,120,44,[(300,1),(640,.7)],1,.8)*.9),(.8,corps(60,.4)*1.1),(.8,lp(noise(.3),380)*env(.3,.006,5)*2.4)]),1.4,.27)
@son('mortSouffleur',2)
def _(): return rever(at([(0,sweepf(noise(1.5),4200,500,1,.6)*env(1.5,.01,3.2)*1.3),(0,sub(130,38,.6,3.5,4)*1.3),(.03,modal([96*r for r in METAL],1.5,5)),(.45,modal([131*r for r in METAL],1,6)*.6),(.8,modal([111*r for r in METAL],1,6)*.4)]),1.7,.32)
@son('ronflement',3)
def _(): d=R.uniform(.9,1.2); t=T(d); w=np.sin(np.pi*t/d)**1.5; return rever((lp(noise(d),240)*3+bp(noise(d),500,1100)*.5+np.sin(2*np.pi*58*t+2*np.sin(2*np.pi*11*t))*.6)*w,.9,.2)
@son('mortGangue',2)
def _(): return rever(at([(0,sub(85,26,.9,3,4)*1.5),(0,lp(noise(.3),900)*env(.3,.002,5)*2.2),(.02,grains(1.5,60,caillou,1.3,1)),(.5,sub(70,30,.5,4,3)),(.9,sub(60,28,.4,4,3)*.7)]),2,.4)
@son('grondement',3)
def _(): d=1.3; t=T(d); return rever(at([(0,(lp(noise(d),130)*5+bp(noise(d),200,420)*.8)*np.sin(np.pi*t/d)**1.2*(1+.5*np.sin(2*np.pi*17*t))),(.1,grains(1,14,caillou,1,.3))]),1.4,.3)
@son('mortSonneuse')
def _(): return rever(at([(0,modal([196*r for r in CLOCHE],2.6,5)*.9),(.05,modal([185*r for r in CLOCHE],2.2,5)*.7),(0,voix(1.5,330,120,[(700,1),(1250,.6),(2700,.3)],.5,1.3,.03,6)*.8),(0,hp(noise(.03),1500)*env(.03,.001,4))]),2.8,.5)
@son('murmure',3)
def _(): return rever(at([(i*.16+R.uniform(0,.04),voix(R.uniform(.14,.26),R.uniform(170,220),R.uniform(140,190),[(R.uniform(350,750),1),(R.uniform(1000,1900),.7),(2900,.4)],.4,2.6)*.7) for i in range(6)]),2.2,.6)
@son('cloche',2)
def _(): f=R.uniform(176,186); return rever(at([(0,modal([f*r for r in CLOCHE],3.2,4.5)),(0,modal([f*.5*r for r in METAL],1.4,6)*.35),(0,hp(noise(.02),1200)*env(.02,.001,4)*.8)]),3,.5)
@son('crachat',2)
def _(): return rever(at([(0,sub(150,50,.28,4,3)),(0,sweepf(noise(.45),500,2400,1.2)*env(.45,.02,4)*1.3),(.05,grains(.4,18,braise,1.3,.4))]),.9,.22)
@son('menace',2)
def _(): d=.95; t=T(d); w=(t/d)**1.4*np.minimum(1,(d-t)/.05); return rever(drive((np.sin(2*np.pi*np.cumsum(np.linspace(34,72,len(t)))/SR)+lp(noise(d),200)*2.2+sweepf(noise(d),160,900,1.4)*.8)*w,2.5),1.3,.3)
@son('fracas',3)
def _(): return rever(at([(0,sub(150,24,.95,2.8,5)*1.7),(0,lp(noise(.45),1100)*env(.45,.001,5)*2.4),(0,hp(noise(.04),1200)*env(.04,.001,4)),(.03,grains(1.1,45,caillou,1.6,.75))]),2.3,.45)
def geant(d,f0,f1): return voix(d,f0,f1,[(270,1),(560,.9),(1150,.5),(2300,.18)],1,.55,.04,7)+voix(d,f0*.5,f1*.5,[(170,1),(400,.8)],1.2,.7)*.9+voix(d,f0*1.49,f1*1.4,[(420,1),(900,.6)],1,.8)*.35
@son('rugissement',2)
def _(): return rever(at([(0,geant(1.9,92,50)),(0,lp(noise(1.7),160)*env(1.7,.15,3)*2),(.1,modal([62*r for r in METAL],2,5)*.3)]),3,.5)
@son('fourOuvert')
def _(): return rever(at([(0,voix(.6,62,96,[(700,1),(1500,.8),(3100,.5)],1.4,.3)*.8),(.35,modal([82*r for r in METAL],2,5)),(.35,sub(110,32,.8,3,4)*1.2),(.4,(lp(noise(1.7),520)*2.6+bp(noise(1.7),900,2600)*.5)*env(1.7,.12,3.4)),(.45,grains(1.5,50,braise,1,.35))]),2.4,.4)
@son('mortFondeur')
def _(): return rever(at([(0,geant(2.6,98,30)*1.1),(1.7,sub(120,22,1.4,2.6,5)*1.8),(1.7,lp(noise(.7),800)*env(.7,.002,5)*2.4),(1.72,modal([58*r for r in METAL],3,4.5)),(1.8,grains(2,70,caillou,1.4,.6)),(2.2,modal([98*r for r in CLOCHE],4,4)*.7)]),4,.6)
# ---- compétences
@son('braise',2)
def _(): return rever(at([(0,sub(170,36,.6,3.2,4)*1.4),(0,sweepf(noise(.9),2600,260,.9,.6)*env(.9,.004,4)*1.8),(.05,grains(.9,45,braise,1.5,.45))]),1.4,.28)
@son('onde',2)
def _(): d=1.1; t=T(d); return rever(at([(0,sub(120,34,.8,3,4)),(0,sweepf(noise(d),170,800,1,.7)*env(d,.06,4)*2.2),(.03,grains(.9,30,caillou,1.2,.3))]),1.5,.3)
@son('cercle')
def _(): return rever(at([(0,sub(200,24,1.3,2.6,5)*1.9),(0,lp(noise(1.1),1500)*env(1.1,.002,5)*2),(.02,sweepf(noise(1.4),3000,200,.9,.5)*env(1.4,.01,4)*1.4),(.1,grains(1.4,80,braise,1.5,.45)),(0,modal([73*r for r in METAL],1.6,5)*.35)]),2.4,.42)
@son('souffle')
def _(): d=2.2; t=T(d); w=np.sin(np.pi*t/d)**1.3; o=sum(np.sin(2*np.pi*f*t*(1+dt_)+R.uniform(0,6))*a for f,a in [(110,1),(165,.8),(220,.6),(277.2,.45),(330,.3)] for dt_ in (-.002,.0025)); return rever(at([(0,o*w*.3),(0,sweepf(noise(d),260,1300,1.4)*w*.7)]),2.6,.5)
@son('ruee')
def _(): d=.6; return rever(at([(0,sweepf(noise(d),160,1900,1,.7)*env(d,.03,3)*2),(0,sub(70,130,.4,3,3)),(.02,voix(.35,125,150,[(560,1),(1100,.6)],.7,.4)*.7)]),1,.22)
@son('sansMana')
def _(): return rever(at([(0,modal([98*f for f in BOIS],.22,6)),(.13,modal([82*f for f in BOIS],.26,6))]),.5,.15)
# ---- butin et interface
@son('or',3)
def _(): return rever(at([(0,grains(.38,9,piece,1.2,.8)),(0,lp(noise(.06),700)*env(.06,.002,5)*.9)]),.6,.12)
@son('vendre')
def _(): return rever(at([(0,lp(noise(.1),500)*env(.1,.003,5)*1.5),(0,sub(110,60,.12,5,2)*.6),(.03,grains(.7,20,piece,1.1,.75))]),.6,.14)
@son('potionPrise')
def _(): return rever(at([(0,modal([1180*r for r in [1,2.32,4.25]],.4,6)),(0,lp(noise(.03),1500)*env(.03,.001,5)*.7)]),.6,.16)
@son('boire')
def _(): return rever(at([(i*.17,np.sin(2*np.pi*np.cumsum(np.linspace(130,330,int(.12*SR)))/SR)*env(.12,.015,3)+bp(noise(.12),300,900)*env(.12,.02,4)*.9) for i in range(3)]+[(.62,voix(.4,120,95,[(480,1),(900,.5)],.4,1.2)*.35)]),.5,.1)
@son('objet',2)
def _(): return rever(at([(0,lp(noise(.12),650)*env(.12,.006,5)*2),(.03,sub(120,65,.12,5,2)*.7),(.06,modal([310*r for r in METAL],.35,7)*.3)]),.5,.12)
@son('chuteObjet',2)
def _(): return rever(at([(0,corps(90,.14)*.8),(0,modal([260*r for r in METAL],.5,6)*.6),(.14,modal([282*r for r in METAL],.35,7)*.35),(.22,modal([275*r for r in METAL],.25,8)*.2)]),.8,.2)
def gong(f,d=3): return modal([f*r for r in CLOCHE],d,4.5)
@son('rare')
def _(): return rever(at([(0,sub(98,49,.8,3,2)*.7),(0,gong(196)),(.11,gong(294,2.6)*.8),(.24,gong(392,2.4)*.7)]),2.6,.5)
@son('unique')
def _():
    d=3.4; t=T(d); ch=sum(np.sin(2*np.pi*f*t*(1+e)+R.uniform(0,6)) for f in (110,164.8,220,261.6,329.6) for e in (-.003,0,.003)); w=np.minimum(1,t/.5)*np.exp(-t*.9)
    return rever(at([(0,sub(82,41,1.6,2.6,3)*1.3),(0,gong(110,4)),(.18,gong(220,3.4)*.7),(.36,gong(329.6,3.2)*.65),(.56,gong(440,3.2)*.6),(.1,ch*w*.09)]),4,.6)
@son('equiper',2)
def _(): return rever(at([(0,bp(noise(.16),350,1500)*env(.16,.03,4)*1.6),(.09,modal([175*r for r in METAL],.55,7)*.8),(.1,sub(110,55,.14,5,3)*.8)]),.6,.15)
@son('toucher',2,peak=.6)
def _(): return at([(0,modal([210*f for f in BOIS],.07,6)),(0,lp(noise(.07),900)*env(.07,.001,6)*.7)])
@son('coffre')
def _(): return rever(at([(0,voix(.85,46,88,[(620,1),(1350,.9),(2700,.5)],1.6,.25)*.9),(.8,modal([88*f for f in BOIS],.4,5)*1.2),(.8,sub(105,42,.4,4,3)),(.85,grains(.5,10,piece,1.3,.35))]),1.7,.32)
@son('breche')
def _(): d=2.3; t=T(d); w=np.clip(np.sin(np.pi*t/d),0,1)**.8; return rever(drive((sweepf(noise(d),110,1300,1.2)*1.6+np.sin(2*np.pi*np.cumsum(np.linspace(41,83,len(t)))/SR)*1.1+np.sin(2*np.pi*np.cumsum(np.linspace(62,124,len(t))*(1+.01*np.sin(t*30)))/SR)*.6)*w,2),2.6,.45)
@son('passage')
def _(): return rever(at([(0,sub(120,28,1,3,3)),(0,sweepf(noise(1.3),1100,120,1,.7)*env(1.3,.05,4)*1.6)]),2.8,.55)
@son('niveau')
def _(): return rever(at([(0,sub(98,49,1.2,2.6,3)*1.3)]+[(i*.15,gong(f,3)*.7) for i,f in enumerate((146.8,220,293.7,370,440))]+[(.6,sweepf(noise(1.4),600,3000,1.4)*env(1.4,.3,3)*.4)]),3.2,.5)
@son('page')
def _(): return rever(at([(0,bp(noise(.22),900,4500)*env(.22,.05,3)*1.2),(.16,bp(noise(.2),600,2600)*env(.2,.04,4)*.9)]),.4,.1)
@son('quete')
def _(): return rever(at([(0,sub(98,49,.7,3,2)*.8),(0,gong(146.8)),(.2,gong(220)*.7)]),2.8,.5)
@son('coulee')
def _(): return rever(at([(0,(lp(noise(1.6),420)*2.5+bp(noise(1.6),700,1900)*.7)*env(1.6,.25,3)),(.9,modal([123*r for r in METAL],2,5)),(.9,sub(140,38,.7,3,4)*1.2),(1.35,modal([123*r for r in METAL],1.6,5)*.7),(.9,grains(1,50,braise,1.4,.5)),(1.7,sweepf(noise(1.3),5200,2200,1.4)*env(1.3,.05,4)*.7)]),2,.35)
# ---- instruments
def pluck(f,d,b):
    n=int(SR/f); x=lp(R.standard_normal(n),2600*b+500,1); y=np.zeros(int(d*SR)); y[:n]=x; a=np.zeros(n+2); a[0]=1; a[n]=-.498; a[n+1]=-.498; return lfilter([1],a,y)
@son('corde')
def _(): x=pluck(110,3.6,.6); x2=pluck(110.35,3.6,.4); return rever(at([(0,x+x2*.7),(0,np.sin(2*np.pi*110*T(2))*np.exp(-T(2)*2)*.4)]),2.4,.3)
@son('archet')
def _():
    d=6.5; t=T(d); o=np.zeros(len(t))
    for e in (-.006,-.0025,0,.003,.007): f=110*(1+e)*(1+.004*np.sin(2*np.pi*R.uniform(4,5.5)*t+R.uniform(0,6))); o+=(np.cumsum(f)/SR+R.random())%1-.5
    return rever(lp(o+noise(d)*.15,720,2)*np.minimum(1,t/1.6)*np.minimum(1,(d-t)/2.2),3,.5)
@son('choeur')
def _():
    d=6.5; o=sum(voix(d,f*(1+e),f*(1+e),[(430,1),(820,.7),(2500,.12)],.12,.5,.008,5+e*90,1,([0,.3,.7,1],[0,1,1,0])) for f in (110,) for e in (-.007,-.002,.004,.009)); return rever(o,3.5,.7)
@son('tambour',2)
def _(): return rever(at([(0,sub(125,46,.9,3.4,3.5)*1.6),(0,lp(noise(.09),900)*env(.09,.001,5)*1.3)]),1.9,.32)
@son('cadre',2)
def _(): return rever(at([(0,modal([178*f for f in BOIS],.18,7)),(0,bp(noise(.1),900,3000)*env(.1,.001,5)*.9),(0,sub(150,80,.12,5,2)*.6)]),1.3,.3)
@son('enclume')
def _(): return rever(modal([220*r for r in METAL],2.8,5),3,.5)
@son('goutte',2)
def _(): f=R.uniform(700,1000); return rever(at([(0,np.sin(2*np.pi*np.cumsum(np.linspace(f,f*1.8,int(.07*SR)))/SR)*env(.07,.003,3)),(.3,np.zeros(10))]),2.6,.7)
# ---- la cote
@son('gargouillis',3)
def _(): d=1.1; t=T(d); return rever(at([(0,voix(d,74,58,[(300,1),(620,.8),(1500,.2)],1.1,.9,.05,13)*.9),(0,at([(R.uniform(0,.9),np.sin(2*np.pi*np.cumsum(np.linspace(f,f*2.1,int(.08*SR)))/SR)*env(.08,.01,3)*.35) for f in R.uniform(160,420,9)]))]),1.2,.28)
@son('mortNoye',2)
def _(): return rever(at([(0,voix(1.2,105,42,[(340,1),(700,.8)],1.1,1.1,.05,9)),(.55,corps(58,.45)*1.3),(.55,lp(noise(.5),900)*env(.5,.01,4)*2.2),(.6,grains(.9,22,lambda:bp(noise(.05),500,1800)*env(.05,.004,5),1.3,.7))]),1.5,.3)
@son('harpon',2)
def _(): return rever(at([(0,sweepf(noise(.4),500,3200,1.5,.6)*env(.4,.01,4)*1.8),(0,sub(120,60,.16,4,3)),(.03,modal([310*r for r in METAL],.5,6)*.35)]),1,.22)
@son('chaine',2)
def _(): return rever(at([(0,grains(.7,26,lambda:modal([R.uniform(380,760)*f for f in METAL[:6]],R.uniform(.08,.2),6),1,.9)),(0,sub(90,45,.4,3,3))]),1,.25)
@son('pinces',3)
def _(): return rever(at([(s,at([(0,modal([R.uniform(360,480)*f for f in BOIS],.09,7)),(0,lp(noise(.03),2600)*env(.03,.001,5))])*R.uniform(.5,1)) for s in np.cumsum(R.uniform(.06,.17,6))]),.8,.2)
@son('impactCoque',3)
def _(): return rever(at([(0,corps(82,.24)*1.1),(0,modal([R.uniform(150,190)*f for f in BOIS],.26,6)*1.1),(.01,grains(.3,9,lambda:modal([R.uniform(500,1100)*f for f in BOIS],.06,7),1.6,.5))]),.8,.2)
@son('mortCrabe',2)
def _(): return rever(at([(0,modal([130*f for f in BOIS],.4,5)*1.3),(0,sub(100,34,.6,3.4,4)),(.03,grains(1.1,38,lambda:modal([R.uniform(260,900)*f for f in BOIS],R.uniform(.05,.12),7),1.3,.9)),(.1,sweepf(noise(.9),2600,500,1.2)*env(.9,.05,4)*.7)]),1.5,.3)
@son('plainte',3)
def _(): f=R.uniform(215,250); return rever(at([(0,voix(2,f,f*.79,[(560,1),(1100,.6),(2700,.2)],.12,.7,.025,5.5,.7)),(.25,voix(1.7,f*1.5,f*1.12,[(700,1),(1300,.5)],.1,.8,.03,5.1,.7)*.45)]),3.2,.75)
@son('mortPleureuse')
def _(): return rever(at([(0,voix(1.7,390,105,[(760,1),(1350,.7),(2900,.4)],.35,1,.05,7)),(.2,sweepf(noise(1.6),2600,300,1.2)*env(1.6,.2,3)*1.1)]),3.4,.7)
@son('corne',2)
def _():
    d=2.6; t=T(d); o=sum(((np.cumsum(f*(1+.002*np.sin(t*9)))/SR if 0 else (f*t+.003*np.sin(t*7)*f/7))%1-.5) for f in (55,55.4,82.6,110.3)); w=np.minimum(1,t/.18)*np.minimum(1,(d-t)/.5); return rever(at([(0,drive(lp(o,620)*w,1.6)),(0,lp(noise(d),240)*w*1.2)]),4,.65)
@son('mortGardienne')
def _(): return rever(at([(0,geant(2.2,80,30)*.8),(0,sweepf(noise(1.2),4200,900,1.4)*env(1.2,.01,3)*.7),(.9,grains(1.2,60,lambda:modal([R.uniform(1500,4200)*f for f in (1,1.6,2.7)],R.uniform(.1,.35),6),1.3,.6)),(1.5,sub(110,22,1.4,2.6,5)*1.6),(1.7,modal([98*r for r in CLOCHE],5,3.6)*1.3)]),4.5,.6)
@son('vague',2)
def _(): d=2; return rever(at([(0,sweepf(noise(d),180,900,.9,.6)*env(d,.35,3.2)*2.4),(0,lp(noise(d),130)*env(d,.3,3)*3.5),(.4,hp(noise(1.5),2200)*env(1.5,.3,3.5)*.3)]),1.8,.3)
@son('fusion')
def _(): return rever(at([(0,(lp(noise(1.5),360)*2.6+sweepf(noise(1.5),200,1500,1.2)*1.2)*np.linspace(0,1,int(1.5*SR))**1.6),(1.45,sub(170,30,1.3,2.6,5)*1.7),(1.45,modal([123*r for r in METAL],2.6,4.5)),(1.5,gong(246.9,3)*.7),(1.62,gong(370,3)*.6),(1.45,grains(1.4,70,braise,1.5,.5))]),3,.45)
@son('fusionRate')
def _(): return rever(at([(0,(lp(noise(1),360)*2.6)*np.linspace(0,1,int(SR*1))**1.6),(.98,sub(120,30,.7,3.4,4)*1.3),(.98,modal([92*r for r in METAL],.8,7)*.8),(1,sweepf(noise(1.3),3600,900,1.3)*env(1.3,.03,4))]),1.6,.3)
# ---- pas de course sur la pierre : botte lourde, talon puis semelle, queue courte
@son('pasPierre',6)
def _(): f=R.uniform(.92,1.08); return rever(at([(0,sub(118*f,52,.15,4.5,2.2)*1.1),(0,lp(noise(.1),620*f)*env(.1,.004,5)*2.4),(.012,modal([168*f*r for r in PIERRE],.1,8)*.35),(.055,bp(noise(.13),420,1500)*env(.13,.03,4.5)*.55),(.06,sub(84*f,46,.09,5,2)*.45)]),.7,.16,1500)
# ---- boucles d'ambiance
def boucle(x,f=1.5): n=int(f*SR); k=np.sqrt(np.linspace(0,1,n)); y=x[:-n].copy(); y[:n]=y[:n]*k+x[-n:]*k[::-1]; y=hp(y,60); l=lp(y,230); h=y-l; l*=min(1,np.sqrt(1.6*(h**2).sum()/((l**2).sum()+1e-9))); y=l+h; return y/np.abs(y).max()
def lent(d,a,b,p): t=T(d); return a+b*(np.sin(2*np.pi*t/p[0]+1)+np.sin(2*np.pi*t/p[1]))/2
d=13.5
n_=int(d*SR)
S['feu']=[boucle(lp(noise(d),150)*3*lent(d,1,.4,(3.1,1.7))+bp(noise(d),250,700)*.35*lent(d,1,.6,(2.3,.9))+at([(0,grains(d-.3,150,braise,1,.8)),(0,grains(d-.4,16,lambda:at([(0,braise()*2),(0,modal([310*f for f in BOIS],.09,6)*.5)]),1,.9)),(d,np.zeros(10))])[:n_])*.7]
S['vent']=[boucle(bp(noise(d),150,420)*1.6*lent(d,1,.7,(6,3.7))+bp(noise(d),520,640)*.7*np.clip(lent(d,.3,1,(6,4.5)),0,2)+lp(noise(d),90)*2.5)*.65]
S['fonderie']=[boucle(rever(lp(noise(d),95)*4*lent(d,1,.3,(6,4.5))+np.sin(2*np.pi*41*T(d))*.5+np.sin(2*np.pi*61.7*T(d)+np.sin(T(d)*.9))*.35+at([(s,modal([f*r for r in METAL],2.6,5)*.22) for s,f in ((2,71),(6.4,93),(9.7,64))]+[(d,np.zeros(10))])[:int(d*SR)],3,.4)[:int(d*SR)])*.7]
S['mer']=[boucle(lp(noise(d),170)*2.6*lent(d,.5,1.2,(6,4))+sweepf(noise(d),420,520,.9)*1.3*np.clip(lent(d,-.2,1.3,(6,4)),0,2)+hp(noise(d),2500)*.16*np.clip(lent(d,-.35,1.2,(6,4)),0,2)+at([(3.1,modal([196*r for r in CLOCHE],3,5)*.12),(9.4,modal([196*r for r in CLOCHE],3,5)*.09),(d,np.zeros(10))])[:n_])*.65]
S['cale']=[boucle(rever(lp(noise(d),120)*3.2*lent(d,1,.4,(6,4.5))+at([(s_,voix(1.1,R.uniform(42,58),R.uniform(60,86),[(520,1),(1150,.8),(2300,.4)],1.5,.2)*.4) for s_ in (1.2,4.9,7.7,10.6)]+[(s_,np.sin(2*np.pi*np.cumsum(np.linspace(800,1500,int(.07*SR)))/SR)*env(.07,.003,3)*.3) for s_ in (2.6,6.1,9.3,11.8)]+[(d,np.zeros(10))])[:n_],2.4,.4)[:n_])*.7]
# ---- la Souffleuse de verre : souffle, verre qui chante, verre qui casse (ajoutés à la fin : les autres sons ne changent pas)
VERRE=[1,2.32,4.25,6.63]
def verre(f,d,k=5,b=.5): return modal([f*r for r in VERRE],d,k,.006,b)
def eclat_(): return verre(R.uniform(900,2600),R.uniform(.06,.24),6,.6)
def frotte(f,d,sh): # verre frotté au doigt : un ton pur qui enfle et tremble
    t=T(d); v=1+.18*np.sin(2*np.pi*5.2*t); e=np.interp(t/d,*sh)
    return sum(a*np.sin(2*np.pi*f*m*t+.4*np.sin(2*np.pi*5.2*t)) for m,a in ((.5,.45),(1,1),(2.01,.22),(3.02,.07)))*e*v
@son('perle',4)
def _(): d=R.uniform(.17,.22); return rever(at([(0,sweepf(noise(d),420,1500,1.5)*np.sin(np.pi*np.linspace(0,1,int(d*SR)))**1.4*1.5),(0,sub(170,85,.12,5,2)*.5),(d*.6,verre(R.uniform(620,760),.22,6)*.5)]),.5,.14)
@son('goutteVerre',3)
def _(): return rever(at([(0,sweepf(noise(.3),300,1100,1.2)*env(.3,.05,3)*1.4),(.05,np.sin(2*np.pi*np.cumsum(np.linspace(150,340,int(.16*SR)))/SR)*env(.16,.01,3.5)*1.1),(.12,verre(R.uniform(480,540),.5,5)*.7),(.1,grains(.35,10,braise,1.4,.35))]),.8,.2)
@son('eventail',3)
def _(): return rever(at([(0,sweepf(noise(.34),700,3000,1.3)*env(.34,.03,4)*1.2),(0,sub(150,70,.18,4,2.5)*.8),(.03,grains(.42,20,eclat_,1.3,.55))]),.8,.2)
@son('eclat',4)
def _(): return rever(at([(0,corps(96,.2)*1.1),(0,hp(noise(.05),1100)*env(.05,.0006,4)*1.5),(0,verre(R.uniform(560,700),.4,6)*.7),(.01,grains(.75,34,eclat_,1.9,.8))]),1.1,.26,3600)
@son('vitrifie',3)
def _(): f=R.uniform(700,820); return rever(at([(0,grains(.34,14,lambda:verre(R.uniform(1300,2700),.07,6,.5),.7,.4)),(.1,frotte(f,.6,([0,.3,1],[0,1,0]))*.55)]),1.2,.32,4200)
@son('felure',2)
def _(): return rever(at([(0,frotte(587,.62,([0,.75,.96,1],[0,.8,1,0]))*.9),(.1,frotte(880,.52,([0,.9,1],[0,1,0]))*.5),(.58,sub(150,38,.7,3,4)*1.4),(.58,hp(noise(.06),900)*env(.06,.0006,4)*1.6),(.59,grains(1.1,60,eclat_,1.8,.9)),(.6,verre(440,1.1,4)*.6)]),2.1,.36,3800)
@son('bulle',2)
def _(): d=.62; t=T(d); return rever(at([(0,lp(noise(d),700)*np.sin(np.pi*t/d)**1.5*1.6),(.12,np.sin(2*np.pi*np.cumsum(210+190*(t/d)+22*np.sin(2*np.pi*9*t))/SR)*np.sin(np.pi*t/d)*.9),(.5,frotte(660,.5,([0,.2,1],[0,1,0]))*.35)]),1,.25)
@son('reflet',2)
def _(): x=at([(0,verre(392,1,4)),(.09,verre(587,.9,4)*.7),(.05,grains(.6,14,eclat_,1,.35))])[::-1]; return rever(at([(0,x*np.linspace(.2,1,len(x))),(len(x)/SR-.02,verre(392,.9,4)*.8)]),1.8,.4,4200)
@son('larme',5)
def _(): return rever(at([(0,verre(R.uniform(1150,1700),R.uniform(.12,.22),6,.45)),(0,lp(noise(.02),1800)*env(.02,.001,5)*.4)]),.7,.22,4200)
@son('colere')
def _(): return rever(at([(0,voix(1.25,250,430,[(720,1),(1350,.7),(2900,.35)],.35,.5,.05,6.5,1.3,([0,.15,.75,1],[0,.55,1,0]))*1.1),(.1,frotte(440,1.2,([0,.9,1],[0,1,0]))*.4),(.95,sub(150,34,1.1,2.8,4.5)*1.6),(.95,sweepf(noise(1.2),2600,300,.9,.6)*env(1.2,.01,3.5)*1.7),(.97,grains(1.1,50,eclat_,1.6,.7))]),2.4,.36,3600)
@son('apaisement')
def _(): return rever(at([(0,frotte(587,1.1,([0,.15,1],[0,1,0]))*.7),(.4,frotte(440,1.4,([0,.2,1],[0,1,0]))*.7),(.5,lp(noise(1.1),500)*env(1.1,.3,3)*.9),(1.2,verre(1400,.3)*.25)]),2.4,.45)
@son('vapeur',2)
def _(): d=1.75; t=T(d); w=np.minimum(1,t/.12)*np.minimum(1,(d-t)/.4); return rever(at([(0,(sweepf(noise(d),520,900,.9)*1.8+hp(noise(d),2600)*.35+lp(noise(d),180)*2)*w),(.1,grains(1.5,70,lambda:verre(R.uniform(1500,3000),.05,6,.5),1,.3)),(0,sub(90,55,.6,3,3)*.8)]),1.2,.25,4000)
@son('blesseIsaure',3)
def _(): f=R.uniform(265,300); return rever(at([(0,corps(95,.15)*.7),(.02,voix(.26,f*1.2,f*.82,[(700,1),(1300,.6),(2850,.25)],.3,.4)*1.2),(.02,grains(.25,6,eclat_,1.6,.3))]),.5,.14)
@son('mortIsaure')
def _(): return rever(at([(0,voix(1.2,340,170,[(680,1),(1200,.7),(2800,.25)],.25,.6,.03,5.5)*1.1),(.9,grains(1.2,48,eclat_,1.5,.8)),(.9,corps(70,.35)),(1.3,frotte(392,1.5,([0,.2,1],[0,1,0]))*.45)]),2.6,.45,3600)
# ---- l'Île du Phare noir (ajoutés à la fin eux aussi)
@son('impactPlume',3)
def _(): return rever(at([(0,corps(110,.14)*.8),(0,bp(noise(.13),1400,5200)*env(.13,.004,5)*1.4),(.03,grains(.3,12,lambda:bp(noise(.03),1800,4200)*env(.03,.002,4),1.2,.6))]),.6,.16)
@son('impactVase',3)
def _(): return rever(at([(0,corps(70,.24)*1.1),(0,lp(noise(.22),700)*env(.22,.004,4)*2.4),(.05,np.sin(2*np.pi*np.cumsum(np.linspace(R.uniform(260,340),110,int(.13*SR)))/SR)*env(.13,.01,3)*.9),(.13,np.sin(2*np.pi*np.cumsum(np.linspace(180,420,int(.07*SR)))/SR)*env(.07,.01,3)*.5)]),.7,.18)
@son('mortNaufrageur',2)
def _(): return rever(at([(0,voix(.8,170,78,[(620,1),(1080,.7),(2450,.2)],.7,.5,.03,6)*1.2),(.45,corps(78,.26)*1.2),(.47,modal([310*r for r in METAL],.6,6)*.5),(.5,grains(.4,12,eclat_,1.4,.6))]),1.1,.24)
@son('mortCormoran',2)
def _(): return rever(at([(0,voix(.55,620,240,[(1200,1),(2300,.8),(3400,.4)],1.1,.5,.06,17)*1.1),(.3,corps(95,.18)),(.32,grains(.55,20,lambda:bp(noise(.05),1500,4500)*env(.05,.004,4),1.2,.6))]),1,.22)
@son('mortMaree',2)
def _(): return rever(at([(0,voix(1.1,95,40,[(320,1),(680,.8),(1500,.2)],1.1,1,.06,8)*1.1),(.2,lp(noise(.9),520)*env(.9,.05,3)*2.6),(0,at([(R.uniform(.1,1),np.sin(2*np.pi*np.cumsum(np.linspace(R.uniform(140,260),R.uniform(300,520),int(.08*SR)))/SR)*env(.08,.012,3)*.7) for _ in range(11)]))]),1.4,.3)
@son('mortEteigneur')
def _(): return rever(at([(0,geant(2.3,104,44)*.7),(0,sweepf(noise(2.4),2400,180,1.1,.7)*env(2.4,.05,2.6)*1.8),(1.2,modal([118*r for r in METAL],2,5)),(1.22,grains(1.1,24,lambda:modal([R.uniform(420,900)*f for f in METAL[:6]],.16,6),1.3,.6)),(1.7,sub(98,49,1.2,2.8,3)*1.2),(2,frotte(294,1.4,([0,.3,1],[0,1,0]))*.4)]),3.2,.5)
@son('sifflet',3)
def _(): f=R.uniform(620,760); d=.55; t=T(d); return rever(at([(0,(np.sin(2*np.pi*np.cumsum(f*(1+.12*np.sin(np.pi*t/d*2)))/SR)+bp(noise(d),f*.8,f*1.3)*.5)*np.sin(np.pi*t/d)**.7*.7),(.6,voix(.25,140,112,[(600,1),(1100,.6)],.8,.5)*.6)]),1.4,.35)
@son('cri',4)
def _(): f=R.uniform(480,580); return rever(at([(0,voix(R.uniform(.28,.38),f,f*.62,[(1100,1),(2100,.9),(3300,.4)],1.2,.4,.05,21)*1.1),(.33,voix(.2,f*.9,f*.55,[(1000,1),(2000,.8)],1.2,.4,.05,23)*.7)]),1.3,.28)
@son('bouillon',3)
def _(): return rever(at([(0,lp(noise(.9),260)*env(.9,.2,3)*2.2)]+[(R.uniform(0,.8),np.sin(2*np.pi*np.cumsum(np.linspace(R.uniform(90,190),R.uniform(200,380),int(.1*SR)))/SR)*env(.1,.02,3)*.9) for _ in range(6)]),.9,.22)
@son('souffleNoir',2)
def _(): d=1.25; t=T(d); return rever(at([(0,(sweepf(noise(d),900,220,1.2,.7)*2+lp(noise(d),160)*3)*np.minimum(1,t/.18)*(1-t/d)**1.2),(.75,sub(120,32,.8,3,4)*1.2),(.8,grains(.5,16,braise,1.4,.4))]),2.2,.45)
@son('lance',2)
def _(): d=.32; return rever(at([(0,sweepf(noise(d),380,1500,1.4)*np.sin(np.pi*np.linspace(0,1,int(d*SR)))**2*1.6),(.02,voix(.16,150,190,[(560,1),(1000,.5)],.7,.6)*.6)]),.5,.12)
@son('huile',3)
def _(): return rever(at([(0,grains(.3,14,eclat_,1.7,.6)),(.02,sub(160,42,.45,3.4,4)*1.3),(.02,sweepf(noise(.9),2200,320,.9,.6)*env(.9,.006,3.4)*1.7),(.1,grains(.8,34,braise,1,.45))]),1.1,.24)
if __name__=='__main__':
    out=[np.zeros(int(.5*SR))]; out[0][int(.2*SR):int(.2*SR)+12]=np.tile([.95,-.95],6); pos=.5; man={}   # clic repère à 0,2 s
    for n,l in S.items():
        man[n]=[]
        for x in l: man[n].append([round(pos,4),round(len(x)/SR,4)]); g=np.zeros(int(.08*SR)); out+=[x,g]; pos+=(len(x)+len(g))/SR
    y=np.concatenate(out); from scipy.io import wavfile; wavfile.write('sons.wav',SR,(y*32000).astype('int16'))
    json.dump(man,open('sons.json','w'),separators=(',',':')); print(len(S),'sons',sum(map(len,S.values())),'variantes',round(pos,1),'s')
    for n in S:
        x=S[n][0]; F=np.abs(np.fft.rfft(x))**2; f=np.fft.rfftfreq(len(x),1/SR); print(n,round(len(x)/SR,2),'grave<250: %d%%'%(100*F[f<250].sum()/F.sum()),'150-800: %d%%'%(100*F[(f>150)&(f<800)].sum()/F.sum()),end=' | ')
