from heros import HF
from run import *
J=[('spr-isaure%d'%i,i,1) for i in range(3)]+[('spr-canne%d'%i,i,2) for i in (1,2,3)]+[('spr-voile%d'%(k+1),10+k,2) for k in range(6)]
import sys
with ThreadPoolExecutor(3) as ex: list(ex.map(lambda j:render(j[0],16,j[1],188,184,1.75,94,136,HF,8,j[2],0,q=82),J))
print('FINI')
