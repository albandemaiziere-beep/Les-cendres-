from run import *
seq=lambda a,n:[(a,i/(n-1)) for i in range(n)];MF=[(1,i/6) for i in range(6)]+seq(2,5)+seq(3,5)
J=[('spr-noye',11,140,156,1.75,114),('spr-harponneur',12,168,160,1.75,118),('spr-crabe',13,168,128,1.75,84),('spr-pleureuse',14,140,160,1.75,118),('spr-gardienne',15,240,230,1.4,168)]
def f(j): n,E,c,h,d,ay=j;render(n,E,0,c,h,d,c/2,ay,MF,8,q=82)
with ThreadPoolExecutor(2) as ex: list(ex.map(f,J))
