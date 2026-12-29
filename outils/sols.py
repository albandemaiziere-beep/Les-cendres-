# Sols : relief fin, matières mélangées, puis taches qui cassent la répétition.
import re
src=open('ground.py').read(); src=src[:src.index("import sys\nif len")]
exec(src)
def ridged(f,s,o=4): return sum((1-np.abs(2*noise(f*2**k,s+k)-1))**2*.5**k for k in range(o))/sum(.5**k for k in range(o))
def relight(h,col,spec=0,rough=None):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*N/U/2;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*N/U/2;n=1/np.sqrt(gx**2+gy**2+1);l=np.clip((.62*gx-.18*gy+.80)*n,0,1.3)
    def blur(x,k):
        F=np.fft.fft2(x);fx=np.fft.fftfreq(N)[None];fy=np.fft.fftfreq(N)[:,None];return np.real(np.fft.ifft2(F*np.exp(-2*(np.pi*k)**2*(fx**2+fy**2))))
    cav=np.clip(1+(h-blur(h,7))*.17,.45,1.25)   # creux assombris
    o=col*(np.array([.30,.32,.38])+l[...,None]**1.25*np.array([.98,.92,.82]))*cav[...,None]
    if not np.isscalar(spec): o=o+(np.clip((.38*gx-.05*gy+.93)*n,0,1)**60*spec)[...,None]*np.array([170,178,190])
    return o
def strands(n,l0,l1,seed,wid=.55):  # brins d'herbe couchés
    r=np.random.default_rng(seed);h=np.zeros((N,N));c=np.zeros((N,N))
    for _ in range(n):
        x,y=r.random(2)*U;a=r.random()*6.28;L=r.uniform(l0,l1);b=r.uniform(-.028,.028);t=np.linspace(0,1,int(L*N/U*1.3));an=a+b*t*L;X=x+np.cumsum(np.cos(an))*U/N*.8;Y=y+np.cumsum(np.sin(an))*U/N*.8
        k=r.random();
        for ox in (0,1):
            ix=((X*N/U).astype(int)+ox)%N;iy=(Y*N/U).astype(int)%N;v=(np.sin(np.pi*np.clip(t*.9+.08,0,1)))*1.5;m=v>h[iy,ix];h[iy[m],ix[m]]=v[m];c[iy[m],ix[m]]=k
    return h,c
def heath():
    f=fbm(8,1);g=fbm(5,20,4);w=fbm(4,33,4);p,i=pebbles(620,.8,3.6,3);d=fbm(70,9,3);cr=ridged(16,44,3)
    dry=np.clip((w-.46)*6,0,1);c=mix((40,36,27),(74,62,44),np.clip((f-.3)*2.3,0,1));c=c*(.72+.55*d)[...,None]
    crack=np.clip((cr-.80)*9,0,1)*dry;t=np.clip((g-.48)*6,0,1);gh,gc=strands(15000,5,13,5);gm=(gh>.15)*(t>.25)
    moss=mix((38,46,22),(72,76,38),d);c=c*(1-t[...,None]*.75)+moss*t[...,None]*.75
    c=np.where(gm[...,None]>0,mix((58,58,26),(142,126,72),gc)*(.55+.32*gh)[...,None],c);ash=np.clip((fbm(6,40,4)-.58)*7,0,1);c=c*(1-ash[...,None]*.55)+np.array((92,88,82))*(.7+.5*d)[...,None]*ash[...,None]*.55
    m=(p>.2)&(gm==0);c[m]=(np.array((94,88,76))*(.6+.6*i[...,None])*(.7+.6*d[...,None]))[m];c=c*(1-.6*crack)[...,None]
    return relight(f*10+d*2.6+p*1.1*(gm==0)+gh*gm*1.2-crack*2.6,c)
def camp():
    f=fbm(7,60);d=fbm(60,70,3);w=fbm(5,81,4);p,i=pebbles(420,.7,2.4,8);sh,sc=strands(5200,5,14,77);st=(sh>.2)*(fbm(6,90,3)>.52);mud=np.clip((w-.55)*8,0,1)
    c=mix((62,46,30),(104,80,53),np.clip((f-.3)*2.3,0,1))*(.7+.6*d)[...,None];c=c*(1-mud[...,None]*.45);c=np.where(st[...,None]>0,mix((120,96,52),(186,156,96),sc)*(.5+.33*sh)[...,None],c)
    foot=np.clip((ridged(10,120,3)-.72)*4,0,1);m=(p>.2)&(st==0);c[m]=(np.array((116,102,84))*(.6+.6*i[...,None]))[m];return relight(f*8+d*2.3+p+sh*st-foot*2.2-mud*1.5,c,mud*.35)
def stone():
    f=fbm(16,90);d=fbm(64,95,3);S=32;r=np.random.default_rng(12).random((16,16));t=np.random.default_rng(13).random((16,16))*2-1
    X=(xx+S/2)%U;Y=(yy+S/2)%U;ii=(X/S).astype(int);u=X%S;row=(Y/S).astype(int);v=Y%S;wob=(fbm(24,99,3)-.5)*4.2
    e=np.minimum(np.minimum(u,S-u),np.minimum(v,S-v))+wob;h=np.clip(e-.9,0,2.6)*1.0+t[row,ii]*(u-16)*.03+r[ii,row]*(v-16)*.03
    ck=np.clip((ridged(5,130,5)-.86)*16,0,1)*(r[row,ii]>.35);pit=np.clip((fbm(44,141,2)-.66)*9,0,1);wet=np.clip((fbm(5,150,4)-.53)*8,0,1);moss=np.clip((fbm(9,160,4)-.5)*7,0,1)*np.clip(1.5-e*.5,0,1)
    c=mix((50,47,52),(94,88,90),np.clip((f-.25)*1.8,0,1))*(.68+.5*r[row,ii]+.35*(d-.5))[...,None];c=c*(1-pit*.35)[...,None];c=np.where((e<1.0)[...,None],np.array((15,13,15)),c);c=c*(1-ck*.7)[...,None];c=c*(1-moss[...,None]*.6)+np.array((44,52,30))*moss[...,None]*.6;c=c*(1-wet*.34)[...,None]
    return relight(h+f*3.4+d*1.7-ck*2.2-pit*1.3+moss*1.2,c,wet*.55)
def strand():
    f=fbm(6,200);w=fbm(5,220,4);d=fbm(90,240,3);rip=np.sin(2*np.pi*(14*xx+22*yy)/U+fbm(7,260,4)*17);wet=np.clip((w-.52)*8,0,1);damp=np.clip((w-.40)*6,0,1);p,i=pebbles(330,.7,2.8,31);wh,wc=strands(1500,8,20,210);wm=(wh>.2)*(fbm(5,230,3)>.56)*(wet<.6)
    c=mix((92,82,62),(134,120,92),np.clip((f-.3)*2.2,0,1))*(.75+.5*d)[...,None];c=c*(1-damp*.45)[...,None];pool=mix((18,30,33),(36,52,54),d);c=c*(1-wet[...,None])+pool*wet[...,None];foam=np.clip(1-np.abs(wet-.32)*7,0,1)*np.clip(fbm(60,300,2)*2-.5,0,1);c=c+foam[...,None]*62
    m=(p>.2)&(wet<.3);c[m]=(np.array((160,150,134))*(.5+.7*i[...,None]))[m];c=np.where(wm[...,None]>0,mix((24,34,16),(58,62,30),wc)*(.6+.3*wh)[...,None],c)
    return relight((f*8+rip*1.15+d*1.8)*(1-wet)+p*1.1*(wet<.3)+wh*wm*1.4+wet*rip*.16,c,wet*.8+damp*(1-wet)*.22)
def sea():
    a=np.sin(2*np.pi*(5*xx+9*yy)/U+fbm(5,300,4)*12);b=fbm(12,320,5);e=ridged(9,333,4);h=a*2.6+b*9+e*3.5;c=mix((9,20,26),(24,46,52),np.clip(b*1.3-.1+a*.12,0,1));cr=np.clip((a*.45+e*1.1-.92)*5,0,1)*np.clip(fbm(50,340,2)*2.2-.5,0,1);return relight(h,c+cr[...,None]*105,np.full((N,N),.75))
def planks():
    W=64/3;r=np.random.default_rng(41).random((24,8));Y=(yy+32)%U;row=(Y/W).astype(int);v=Y%W;off=r[row,0]*128;X=(xx+off)%U;col=(X/128).astype(int);u=X%128;g=fbm(4,340,3);gr=np.sin(yy*2.6+noise(6,350)*10+noise(24,352)*2.5)*.5;fib=noise(180,351)*.5+noise(90,354)*.5
    e=np.minimum(np.minimum(v,W-v),np.minimum(u,128-u)*1.4)+(noise(60,356)-.5)*1.1;split=np.clip((ridged(8,358,3)-.86)*14,0,1);tone=r[row,1+col%7];h=np.clip(e,0,1.7)*1.7+gr*.55+fib*1.1-split*2+(tone-.5)*1.2
    c=mix((44,30,19),(96,68,43),np.clip(g*.6+gr*.3+fib*.35-.05,0,1))*(.6+.62*tone)[...,None];wt=np.clip((fbm(6,360,4)-.55)*8,0,1);alg=np.clip((fbm(7,370,4)-.6)*8,0,1);c=c*(1-wt*.42)[...,None];c=c*(1-alg[...,None]*.45)+np.array((36,48,30))*alg[...,None]*.45;c=np.where((e<.8)[...,None],np.array((8,6,5)),c*(1-split*.6)[...,None])
    nail=(np.hypot((u-5),(v-5))<1.2)|(np.hypot((u-5),(v-W+5))<1.2);c[nail]=(26,24,24);return relight(h,c,wt*.5)
for f,n,k in ((heath,'landes',1.75),(camp,'camp',1.45),(stone,'dalles',1.6),(strand,'greve',1.35),(sea,'mer',1.25),(planks,'planches',1.45)):
    x=np.clip(f(),0,None)*k; cells(x/(1+(x/255)**3*.35),n); print(n)
# taches : boue, mousse, suie, humidité, sable clair, sang séché de la terre
S=256;yy2,xx2=np.mgrid[0:S,0:S]/S*2-1;T=Image.new('RGBA',(S*6,S//2))
def blob(seed):
    r=np.random.default_rng(seed);g=np.zeros((S,S))
    for k,a in ((4,1),(8,.5),(16,.28),(32,.16)):
        z=r.random((k+2,k+2));u=(xx2+1)/2*k;v=(yy2+1)/2*k;i=np.clip(u.astype(int),0,k);j=np.clip(v.astype(int),0,k);fa=u-i;fb=v-j;fa=fa*fa*(3-2*fa);fb=fb*fb*(3-2*fb);g+=a*((z[j,i]*(1-fa)+z[j,i+1]*fa)*(1-fb)+(z[j+1,i]*(1-fa)+z[j+1,i+1]*fa)*fb)
    g/=1.94;d=np.hypot(xx2,yy2);return np.clip((g*1.15-.12-d**1.5*.62)*4,0,1)*np.clip((1-d)*3.2,0,1)
for k,(col,al,sd) in enumerate((((22,17,12),.62,1),((44,54,24),.5,2),((10,9,9),.72,3),((16,22,26),.55,4),((150,136,108),.34,5),((70,34,20),.45,6))):
    b=blob(sd);im=Image.fromarray(np.dstack([np.full((S,S),c) for c in col]+[b*al*255]).astype('uint8'),'RGBA').resize((S,S//2),Image.LANCZOS);T.paste(im,(k*S,0))
T.save('out/spr-taches.webp',quality=80,method=6)
