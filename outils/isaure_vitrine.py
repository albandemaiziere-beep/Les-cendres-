from run import *
import os
from PIL import ImageDraw,ImageFont
def two(n,A,W,den,cw,ch,ay,fr_,dirs,rage=0):
    os.environ.pop('RAGE',None)
    if rage: os.environ['RAGE']='1'
    b=render('i'+n,16,A,cw,ch,den,cw/2,ay,fr_,dirs,save=False);w=render('w'+n,16,W,cw,ch,den,cw/2,ay,fr_,dirs,2,A,save=False);b.alpha_composite(w);return b
g=Image.open('/home/claude/les-cendres-/spr-dalles.webp').convert('RGB') if False else None
W=Image.new('RGB',(1500,1130),(44,42,42));f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',22)
import numpy as np
yy,xx=np.mgrid[0:1130,0:1500];k=np.exp(-(((xx-750)/900)**2+((yy-420)/520)**2));W=Image.fromarray((np.stack([34+40*k,33+36*k,36+34*k],-1)).astype('uint8'))
d=ImageDraw.Draw(W)
a=two('a',0,1,7,500,680,590,[(0,.2)],2);fa=a.crop((0,680,500,1360));W.paste(fa,(-40,20),fa);tq=a.crop((0,0,500,680));W.paste(tq,(300,20),tq)
b=two('b',2,3,7,700,680,590,[(2,.55)],1,1);W.paste(b,(790,20),b)
for x,t in((210,'Chagrin'),(550,'De profil'),(1140,'Colère')): d.text((x,715),t,font=f,fill=(222,196,150),anchor='mm')
x=30
P=[(0,.25),(1,.1),(1,.4),(2,.55),(3,1)]
for A,w,rg in((0,1,0),(1,2,0),(2,3,1)):
    c=two('c%d'%A,A,w,1.75,160,184,136,P,1,rg);c=c.crop((0,0,160*5,184));
    for i in ([0,1,3] if A<2 else [0,3,4]):
        z=c.crop((i*160,0,i*160+160,184));W.paste(z,(x,780),z);x+=160
hero=render('h',0,0,160,184,1.75,80,136,[(0,.2)],1,save=False)
z=hero;W.paste(z,(30,940),z);c=two('e',0,1,1.75,160,184,136,[(0,.2)],1);W.paste(c,(150,940),c);bk=two('k',2,3,1.75,160,184,136,[(0,.2),(1,.3)],8)
for i in range(7):
    z=bk.crop((160,i*184,320,(i+1)*184));W.paste(z,(330+i*160,940),z)
d.text((750,765),'Taille du jeu : trois tenues',font=f,fill=(222,196,150),anchor='mm');d.text((190,1105),'À côté du Barbare',font=f,fill=(222,196,150),anchor='mm');d.text((890,1105),'Marche, sous sept angles',font=f,fill=(222,196,150),anchor='mm')
W.save('out/Isaure.png')
