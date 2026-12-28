import numpy as np
from PIL import Image
N=1024;U=512.0;rng=np.random.default_rng(4)
yy,xx=np.mgrid[0:N,0:N]*U/N
def noise(f,seed):
    g=np.random.default_rng(seed).random((f,f));u=xx/U*f;v=yy/U*f;i=u.astype(int);j=v.astype(int);a=u-i;b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);G=lambda x,y:g[y%f,x%f]
    return (G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b
def fbm(f,s,o=5): return sum(noise(f*2**k,s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
def pebbles(n,r0,r1,seed):
    r=np.random.default_rng(seed);h=np.zeros((N,N));idx=np.zeros((N,N))
    for k in range(n):
        x,y=r.random(2)*U;s=r.uniform(r0,r1);q=r.uniform(.6,1);c=int(s*N/U)+2;cx=int(x*N/U);cy=int(y*N/U);I=np.arange(cx-c,cx+c+1);J=np.arange(cy-c,cy+c+1)
        dx=(I*U/N-x)[None];dy=(J*U/N-y)[:,None];d=1-(dx/s)**2-(dy/(s*q))**2;z=np.sqrt(np.clip(d,0,1))*s*.6;ix=np.ix_(J%N,I%N);m=z>h[ix];h[ix]=np.where(m,z,h[ix]);idx[ix]=np.where(m,r.random(),idx[ix])
    return h,idx
def shade(h,col,k=1):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*N/U/2*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*N/U/2*k
    n=1/np.sqrt(gx**2+gy**2+1);l=(.62*gx-.18*gy+.80)*n
    return col*(.35+.95*np.clip(l,0,1.2))[...,None]
def mix(a,b,t): return np.array(a)*(1-t[...,None])+np.array(b)*t[...,None]
def heath():
    f=fbm(8,1);g=fbm(5,20,3);p,i=pebbles(420,1,4,3);d=fbm(64,9,3)
    c=mix((58,56,44),(80,74,56),np.clip((f-.3)*2.2,0,1));t=np.clip((g-.5)*6,0,1);c=c*(1-t[...,None])+mix((60,64,42),(92,92,58),np.clip((d-.3)*2,0,1))*t[...,None]
    a=np.clip((fbm(6,40,4)-.6)*8,0,1);c=c*(1-a[...,None]*.6)+np.array((104,100,94))*a[...,None]*.6
    m=p>.2;c[m]=(np.array((92,88,78))*(.75+.5*i[...,None]))[m];return shade(f*9+d*2.2*(1+t)+p,c)
def camp():
    f=fbm(7,60);d=fbm(50,70,3);p,i=pebbles(230,.8,2.6,8);c=mix((92,72,50),(122,96,66),np.clip((f-.3)*2.2,0,1));s=np.clip((fbm(90,80,2)-.66)*7,0,1);c=c*(1-s[...,None]*.5)+np.array((160,136,88))*s[...,None]*.5
    m=p>.2;c[m]=(np.array((118,106,90))*(.75+.5*i[...,None]))[m];return shade(f*7+d*1.6+p,c)
def stone():
    f=fbm(16,90);d=fbm(60,95,3);S=32;r=np.random.default_rng(12).random((16,16));t=np.random.default_rng(13).random((16,16))*2-1
    X=(xx+S/2)%U;Y=(yy+S/2)%U;ii=(X/S).astype(int);u=X%S;row=(Y/S).astype(int);w=Y%S;wob=(fbm(30,99,2)-.5)*2.2
    e=np.minimum(np.minimum(u,S-u),np.minimum(w,S-w))+wob;h=np.clip(e-.7,0,2.2)*.9+t[row,ii]*(u-16)*.018+r[ii,row]*(w-16)*.02
    crack=np.abs(fbm(7,130,4)-.5)<.006;h=h-crack*1.2;c=mix((70,66,72),(98,92,96),np.clip((f-.3)*2,0,1))*(.8+.36*r[row,ii])[...,None];c=np.where((e<.9)[...,None],np.array((26,23,26)),c);c=np.where(crack[...,None],c*.45,c)
    return shade(h+f*3+d*1.1,c)
def cells(tex,name,den=2):
    w,h=100*den,52*den;out=Image.new('RGBA',(w*8,h*8));py,px=np.mgrid[0:h,0:w];sx=(px+.5-w/2)/den;sy=(py+.5-h/2)/den;a=sx/.72;b=sy/.36;x=(a+b)/2;y=(b-a)/2
    al=np.clip((33.1-np.maximum(abs(x),abs(y)))*2,0,1)
    for j in range(8):
        for i in range(8):
            U1=((x+i*64)%U)*N/U;V1=((y+j*64)%U)*N/U;c=np.zeros((h,w,3))
            i0=np.floor(U1).astype(int);j0=np.floor(V1).astype(int);fa=(U1-i0)[...,None];fb=(V1-j0)[...,None]
            c=(tex[j0%N,i0%N]*(1-fa)+tex[j0%N,(i0+1)%N]*fa)*(1-fb)+(tex[(j0+1)%N,i0%N]*(1-fa)+tex[(j0+1)%N,(i0+1)%N]*fa)*fb
            out.paste(Image.fromarray(np.dstack([np.clip(c,0,255),al*255]).astype('uint8'),'RGBA'),(i*w,j*h))
    out.save(f'out/spr-{name}.webp',quality=80,method=5)

def strand():
    f=fbm(6,200);w=fbm(5,220,4);d=fbm(80,240,3);rip=np.sin(2*np.pi*(14*xx+22*yy)/U+fbm(7,260,3)*16);wet=np.clip((w-.52)*9,0,1);p,i=pebbles(170,.9,3,31)
    c=mix((104,96,78),(136,125,100),np.clip((f-.3)*2.2,0,1));pool=mix((44,58,60),(58,74,74),d);c=c*(1-wet[...,None])+pool*wet[...,None];foam=np.clip(1-np.abs(wet-.35)*6,0,1);c=c+foam[...,None]*22
    m=(p>.2)&(wet<.3);c[m]=(np.array((168,160,146))*(.6+.6*i[...,None]))[m];return shade((f*7+rip*.85+d*1.3)*(1-wet)+p*(wet<.3)+wet*rip*.12,c)
def sea():
    a=np.sin(2*np.pi*(5*xx+9*yy)/U+fbm(5,300,3)*11);b=fbm(12,320,4);h=a*2.2+b*7;c=mix((22,38,46),(44,70,76),np.clip(b*1.3-.1+a*.12,0,1));cr=np.clip((a*.5+b*1.1-.95)*5,0,1);return shade(h,c+cr[...,None]*70,.8)
def planks():
    W=64/3;r=np.random.default_rng(41).random((24,8));Y=(yy+32)%U;row=(Y/W).astype(int);v=Y%W;off=r[row,0]*128;X=(xx+off)%U;col=(X/128).astype(int);u=X%128;g=fbm(4,340,2);gr=np.sin(yy*2.6+noise(6,350)*9+noise(40,352)*2)*.5+noise(100,351)*.6
    e=np.minimum(np.minimum(v,W-v),np.minimum(u,128-u)*1.4);h=np.clip(e,0,1.6)*1.5+gr*.4;c=mix((74,52,34),(112,80,52),np.clip(g*.7+gr*.25+.1,0,1))*(.72+.5*r[row,1+col%7])[...,None];wt=np.clip((fbm(6,360,3)-.58)*8,0,1);c=c*(1-wt[...,None]*.5);c=np.where((e<.8)[...,None],np.array((16,12,10)),c)
    nail=(np.hypot((u-5),(v-5))<1.2)|(np.hypot((u-5),(v-W+5))<1.2);c[nail]=(40,38,38);return shade(h,c)
import sys
if len(sys.argv)<2: cells(heath(),'landes');cells(camp(),'camp');cells(stone(),'dalles')
cells(strand(),'greve');cells(sea(),'mer');cells(planks(),'planches')
