from run import *
idle=[(0,i/4) for i in range(4)];seq=lambda a,n:[(a,i/(n-1)) for i in range(n)]
HF=idle+[(1,i/8) for i in range(8)]+seq(2,6)+seq(3,6)
with ThreadPoolExecutor(2) as ex: list(ex.map(lambda k:render('spr-casque%d'%(k+1),0,10+k,160,184,1.75,80,136,HF,8,2,0,q=82),range(6)))
