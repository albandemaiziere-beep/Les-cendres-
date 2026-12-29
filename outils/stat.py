import json
from run import *
# nom, variante, largeur, hauteur, ancre y (px css)
S=[('rock0',0,56,48,34),('rock1',1,56,58,44),('tree0',2,72,84,70),('tree1',3,72,84,70),('tent',4,104,92,64),('crates',5,60,58,42),('stake',6,34,50,38),('pillar',7,52,92,76),('crucible',8,60,58,42),('chest',9,52,46,32),('chestopen',10,52,56,38),('merchant',11,60,72,58),('gate',12,120,122,88),('fire',13,68,44,26)]+[('wall%d'%i,14+i,98,(86 if i<3 else 42)+24,(86 if i<3 else 42)) for i in range(6)]+[('ilse',20,60,72,58),('tibalt',21,64,72,58),('registre',22,48,44,32),('creuset',23,64,56,40)]+[('epave',24,112,92,64),('etrave',25,92,88,64),('rochemer',26,64,60,42),('pieux',27,60,62,46),('bouee',28,60,76,58),('cale',29,120,96,66),('cloison0',30,98,110,86),('cloison1',31,106,110,86),('cloison2',32,98,66,42),('cloison3',33,98,66,42),('tonneaux',34,52,46,32),('herbe0',35,34,30,22),('herbe1',36,34,30,22),('os',37,42,28,16),('gravats',38,42,28,18),('bougies',39,30,32,24),('brasero',40,42,56,44),('coquilles',41,38,24,14),('racines',42,52,30,17),('champignons',43,28,24,16)]
def one(x):
    n,A,w,h,ay=x;d=2
    return render(n,9,A,w*d,h*d,d,w*d/2,ay*d,[(0,0)],1,save=False)
def go():
    with ThreadPoolExecutor(2) as ex: ims=list(ex.map(one,S))
    W=1024;at=Image.new('RGBA',(W,2400));x=y=rh=0;man={}
    for s,im in sorted(zip(S,ims),key=lambda q:-q[1].height):
        if x+im.width>W:x=0;y+=rh+2;rh=0
        at.paste(im,(x,y));man[s[0]]=[x,y,im.width,im.height,s[4]*2];x+=im.width+2;rh=max(rh,im.height)
    at=at.crop((0,0,W,y+rh));at.save('out/spr-decor.webp',quality=88,method=6);json.dump(man,open('out/decor.json','w'));return at
if __name__=='__main__':
    at=go();P=[(0,.25),(1,.12),(2,0),(2,.4),(2,.6),(3,.4),(3,1)]
    b=render('b',6,0,220,200,1.5,110,150,P,2,save=False)
    W=Image.new('RGB',(1560,at.height+950),(70,64,56));W.paste(at,(0,0),at);W.paste(b,(0,at.height),b)
    for i in range(3):
        for a in range(1):
            h=render('h',0,i,160,160,1.75,80,112,P[:5],2,save=False);w=render('w',0,i+1,160,160,1.75,80,112,P[:5],2,2,i,save=False);h.alpha_composite(w);W.paste(h.crop((0,0,800,320)),((i%2)*780,at.height+400+(i//2)*0+ (0 if i<2 else 0)),h.crop((0,0,800,320))) if i<2 else W.paste(h.crop((0,0,480,320)),(1050,0),h.crop((0,0,480,320)))
    W.save('out/t.png')
