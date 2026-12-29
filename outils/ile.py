from runi import *
import json
seq=lambda a,n:[(a,i/(n-1)) for i in range(n)];MF=[(1,i/6) for i in range(6)]+seq(2,5)+seq(3,5)
J=[('spr-naufrageur',17,152,176,1.75,132),('spr-cormoran',18,176,150,1.75,106),('spr-maree',19,150,130,1.75,92),('spr-eteigneur',20,250,250,1.4,186)]
D=[('plaque',50,60,56,40),('brasero_froid',51,52,60,46),('autel',52,60,70,50),('bouteille',53,40,34,22),('eclat',54,60,60,42),('larme',55,40,44,32),('phare',56,156,222,176),('barque',57,96,66,44),('captif',58,52,54,40),('cloche',59,96,104,80),('lentille',60,70,100,80),('menhir',61,68,82,60),('bruyere',62,44,40,30)]
def dec(x):
    n,A,w,h,ay=x;return render(n,9,A,w*2,h*2,2,w,ay*2,[(0,0)],1,save=False)
def f(j): n,E,c,h,d,ay=j;render(n,E,0,c,h,d,c/2,ay,MF,8,q=82);print(n,flush=True)
with ThreadPoolExecutor(2) as ex: I=list(ex.map(dec,D))
W=1024;at=Image.new('RGBA',(W,1600));x=y=rh=0;man={}
for s,im in sorted(zip(D,I),key=lambda q:-q[1].height):
    if x+im.width>W:x=0;y+=rh+2;rh=0
    at.paste(im,(x,y));man[s[0]]=[x,y,im.width,im.height,s[4]*2];x+=im.width+2;rh=max(rh,im.height)
at.crop((0,0,W,y+rh)).save('out/spr-decor2.webp',quality=88,method=6);json.dump(man,open('out/decor2.json','w'));print(man,flush=True)
with ThreadPoolExecutor(2) as ex: list(ex.map(f,J))
