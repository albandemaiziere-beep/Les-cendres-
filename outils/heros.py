from run import *
idle=[(0,i/4) for i in range(4)];seq=lambda a,n:[(a,i/(n-1)) for i in range(n)]
HF=idle+[(1,i/8) for i in range(8)]+seq(2,6)+seq(3,6)
J=[('spr-heros%d'%i,i,1) for i in range(3)]+[('spr-arme%d'%i,i,2) for i in (1,2,3)]+[('spr-casque%d'%(k+1),10+k,2) for k in range(6)]
import sys
if __name__!="__main__": pass
elif len(sys.argv)>1:
    b=render('c',0,2,160,184,1.75,80,136,[(1,i/8) for i in range(8)],2,save=False);w=render('d',0,1,160,184,1.75,80,136,[(1,i/8) for i in range(8)],2,2,0,save=False);b.alpha_composite(w);W=Image.new('RGB',b.size,(60,56,52));W.paste(b,(0,0),b);W.save('out/t.png')
else:
    with ThreadPoolExecutor(2) as ex: list(ex.map(lambda j:render(j[0],0,j[1],160,184,1.75,80,136,HF,8,j[2],0,q=82),J))
    print('FINI')
