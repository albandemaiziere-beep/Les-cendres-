import runi,json
runi_src=open('runi.py').read().replace("'./s2'","'./s3'")
exec(runi_src.split("if __name__")[0])
seq=lambda a,n:[(a,i/(n-1)) for i in range(n)]
R='/home/claude/les-cendres-/'
render('spr-perrin',21,0,104,120,1.75,52,92,[(1,i/6) for i in range(6)]+[(2,.0)],8,q=84)
# icônes 62 et 63
at=Image.open(R+'spr-icones.webp').convert('RGBA')
for i,d in ((62,3.0),(63,3.0)): at.paste(render('i%d'%i,10,i,96,96,d,48,54 if i==62 else 48,[(0,0)],1,save=False),(i%8*96,i//8*96))
at.save('out/spr-icones.webp',quality=90,method=6)
# portraits : sonneuse, mousse, fondeur
P=Image.new('RGBA',(1920,240));P.paste(Image.open(R+'spr-portraits.webp').convert('RGBA'),(0,0))
for n,E,z,d in ((5,5,40,8.2),(6,21,33,9.5),(7,6,62,5.0)):
    im=render('p%d'%n,E,0,240,240,d,120-(9*d*.6 if E==6 else 4*d*.6),118+z*.866*d*1.018,[(0,.25)],2,save=False);P.paste(im.crop((0,240,240,480)),(n*240,0))
P.save('out/spr-portraits.webp',quality=90,method=6)
# murs du phare : les murs de pierre passés à la chaux, salis
import numpy as np
src=Image.open(R+'spr-decor.webp').convert('RGBA');W={"wall0":[242,0,196,220,172],"wall1":[440,0,196,220,172],"wall2":[638,0,196,220,172],"wall3":[252,654,196,132,84],"wall4":[450,654,196,132,84],"wall5":[648,654,196,132,84]}
man=json.load(open('out/decor2.json'));d2=Image.open('out/spr-decor2.webp').convert('RGBA');man={k:v for k,v in man.items() if not k.startswith('mur')};d2=d2.crop((0,0,1024,580))
at=Image.new('RGBA',(1024,580+222+134));at.paste(d2,(0,0))
for i,(n,(x,y,w,h,ay)) in enumerate(W.items()):
    a=np.asarray(src.crop((x,y,x+w,y+h))).astype(float);g=a[...,:3].mean(-1,keepdims=True);warm=np.clip((a[...,:1]-a[...,2:3]-60)/60,0,1);c=(g*1.55+14)*np.array([1.02,1.0,.93]);yy=np.arange(h)[:,None,None]/h;c=c*(1.05-.4*np.clip((yy-.45)*2,0,1))
    c=c*(1-warm)+a[...,:3]*warm;a[...,:3]=np.clip(c,0,235);im=Image.fromarray(a.astype('uint8'),'RGBA');px,py=((i%3)*198,580 if i<3 else 802);at.paste(im,(px,py));man['mur%d'%i]=[px,py,w,h,ay]
at.save('out/spr-decor2.webp',quality=88,method=6);json.dump(man,open('out/decor2.json','w'))
W=Image.new('RGB',(1920,1500),(80,74,68));W.paste(P,(0,0),P);W.paste(at,(0,250),at);im=Image.open('out/spr-perrin.webp').convert('RGBA').crop((0,0,728,360));W.paste(im,(1050,260),im);ic=Image.open('out/spr-icones.webp').convert('RGBA').crop((576,672,768,768));W.paste(ic,(1050,650),ic);W.save('out/tl.png')
