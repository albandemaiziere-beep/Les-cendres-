from run import *
import importlib.util,sys
sp=importlib.util.spec_from_file_location('st','/home/claude/sculpt/stat.py');st=importlib.util.module_from_spec(sp);sp.loader.exec_module(st)
idle=[(0,i/4) for i in range(4)];walk=lambda n:[(1,i/n) for i in range(n)];seq=lambda a,n:[(a,i/(n-1)) for i in range(n)]
HF=idle+walk(8)+seq(2,6)+seq(3,6);MF=walk(6)+seq(2,5)+seq(3,5)
J=[('spr-heros%d'%i,0,i,160,184,1.75,80,136,HF,8) for i in range(3)]+[('spr-arme%d'%i,0,i,160,184,1.75,80,136,HF,8,2,0) for i in (1,2,3)]
J+=[('spr-'+n,E,0,c,h,1.75,c/2,ay,MF,8) for n,E,c,h,ay in [('squelette',1,136,150,110),('charognard',2,136,112,78),('souffleur',3,128,136,102),('gangue',4,144,152,110),('sonneuse',5,136,168,128)]]+[('spr-fondeur',6,0,220,220,1.5,110,162,MF,8)]
st.go()
def f(j): render(*j,q=82)
with ThreadPoolExecutor(2) as ex: list(ex.map(f,J))
